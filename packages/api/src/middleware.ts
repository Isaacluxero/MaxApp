import type { Context, Next } from "hono";
import { verifyAccessToken } from "./auth.js";

export async function requireAuth(c: Context, next: Next): Promise<Response | void> {
  const authHeader = c.req.header("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return c.json({ ok: false, error: "Unauthorized" }, 401);
  }

  const token = authHeader.slice(7);
  const userId = await verifyAccessToken(token);

  if (!userId) {
    return c.json({ ok: false, error: "Invalid or expired token" }, 401);
  }

  c.set("userId", userId);
  await next();
}
