import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { users, refreshTokens } from "@maxapp/db";
import type { Database } from "@maxapp/db";
import { RegisterSchema, LoginSchema, ok, err } from "@maxapp/shared";
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "../auth.js";
import { env } from "../env.js";

export function authRoutes(db: Database): Hono {
  const app = new Hono();

  app.post("/register", async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(err("Validation error", parsed.error.flatten()), 400);
    }

    const { email, password } = parsed.data;

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return c.json(err("Email already registered"), 409);
    }

    const passwordHash = await hashPassword(password);

    const [user] = await db
      .insert(users)
      .values({ email, passwordHash })
      .returning({ id: users.id, email: users.email });

    if (!user) return c.json(err("Failed to create user"), 500);

    const accessToken = await signAccessToken(user.id);
    const refreshToken = generateRefreshToken();
    const expiresAt = new Date(
      Date.now() + env.REFRESH_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
    );

    await db.insert(refreshTokens).values({
      userId: user.id,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt,
    });

    return c.json(ok({ accessToken, refreshToken, user }), 201);
  });

  app.post("/login", async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(err("Validation error", parsed.error.flatten()), 400);
    }

    const { email, password } = parsed.data;

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return c.json(err("Invalid credentials"), 401);
    }

    const accessToken = await signAccessToken(user.id);
    const refreshToken = generateRefreshToken();
    const expiresAt = new Date(
      Date.now() + env.REFRESH_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
    );

    await db.insert(refreshTokens).values({
      userId: user.id,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt,
    });

    return c.json(
      ok({ accessToken, refreshToken, user: { id: user.id, email: user.email } }),
    );
  });

  app.post("/refresh", async (c) => {
    const body = await c.req.json().catch(() => null);
    const token = body?.refreshToken as string | undefined;
    if (!token) return c.json(err("Missing refresh token"), 400);

    const tokenHash = hashRefreshToken(token);

    const [stored] = await db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);

    if (!stored || stored.expiresAt < new Date()) {
      return c.json(err("Invalid or expired refresh token"), 401);
    }

    // Rotate: delete old, issue new
    await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.id, stored.id));

    const accessToken = await signAccessToken(stored.userId);
    const newRefreshToken = generateRefreshToken();
    const expiresAt = new Date(
      Date.now() + env.REFRESH_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
    );

    await db.insert(refreshTokens).values({
      userId: stored.userId,
      tokenHash: hashRefreshToken(newRefreshToken),
      expiresAt,
    });

    return c.json(ok({ accessToken, refreshToken: newRefreshToken }));
  });

  return app;
}
