import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { createDb } from "@maxapp/db";
import { env } from "./env.js";
import { authRoutes } from "./routes/auth.js";
import { userRoutes } from "./routes/user.js";
import { predictionRoutes } from "./routes/predictions.js";

const db = createDb(env.DATABASE_URL);

const app = new Hono();

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: ["http://localhost:8081", "exp://localhost:8081"],
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  }),
);

app.get("/health", (c) => c.json({ ok: true, env: env.NODE_ENV }));

app.route("/auth", authRoutes(db));
app.route("/", userRoutes(db));
app.route("/predictions", predictionRoutes(db));

app.notFound((c) => c.json({ ok: false, error: "Not found" }, 404));
app.onError((err, c) => {
  console.error(err);
  return c.json({ ok: false, error: "Internal server error" }, 500);
});

serve({ fetch: app.fetch, port: env.PORT }, () => {
  console.log(`MaxApp API running on http://localhost:${env.PORT}`);
});

export { app };
