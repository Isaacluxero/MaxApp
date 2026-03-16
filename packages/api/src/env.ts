function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export const env = {
  PORT: parseInt(process.env["PORT"] ?? "3000", 10),
  DATABASE_URL: process.env["DATABASE_URL"] ?? "postgres://maxapp:maxapp@localhost:5432/maxapp",
  JWT_SECRET: process.env["JWT_SECRET"] ?? "dev-secret-change-in-production",
  JWT_EXPIRES_IN: process.env["JWT_EXPIRES_IN"] ?? "15m",
  REFRESH_EXPIRES_IN_DAYS: parseInt(process.env["REFRESH_EXPIRES_IN_DAYS"] ?? "30", 10),
  NODE_ENV: process.env["NODE_ENV"] ?? "development",
} as const;
