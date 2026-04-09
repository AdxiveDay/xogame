type RequiredEnvKey = "MONGODB_URI" | "JWT_SECRET";

export function getRequiredEnv(key: RequiredEnvKey): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
}

export function getAuthCookieName(): string {
  return process.env.AUTH_COOKIE_NAME || "xogame_session";
}

