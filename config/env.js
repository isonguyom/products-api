const { z } = require("zod");

// Treat empty strings in .env as undefined for optional variables.
const emptyToUndefined = (value) => (value === "" ? undefined : value);

const optionalString = z.preprocess(
  emptyToUndefined,
  z.string().trim().min(1).optional(),
);

const envSchema = z.object({
  // Application
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  PORT: z.coerce.number().int().min(1).max(65535).default(8080),

  ENABLE_BACKGROUND_PROCESSING: z.enum(["true", "false"]).default("true"),

  // PostgreSQL
  DB_NAME: z.string().trim().min(1),
  DB_USER: z.string().trim().min(1),
  DB_PASSWORD: z.string().trim().min(1),
  DB_HOST: z.string().trim().min(1).default("localhost"),

  DB_PORT: z.coerce.number().int().min(1).max(65535).default(5432),

  TEST_DB_NAME: optionalString,

  // MongoDB
  MONGODB_URI: z.string().url(),

  // Authentication
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("15m"),

  // Email / SMTP
  SMTP_HOST: optionalString,
  SMTP_PORT: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(65535).optional(),
  ),
  SMTP_SECURE: z.enum(["true", "false"]).default("false"),
  SMTP_USER: optionalString,
  SMTP_PASSWORD: optionalString,

  // Frontend
  FRONTEND_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),

  // Redis
  REDIS_HOST: z.string().default("127.0.0.1"),
  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),

  // Cloudflare R2
  R2_ACCOUNT_ID: optionalString,
  R2_ACCESS_KEY_ID: optionalString,
  R2_SECRET_ACCESS_KEY: optionalString,
  R2_BUCKET_NAME: optionalString,

  // External integrations
  EXTERNAL_API_KEY: optionalString,
  WEBHOOK_SECRET: optionalString,
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("\nInvalid environment configuration:");

  for (const issue of result.error.issues) {
    console.error(`- ${issue.path.join(".")}: ${issue.message}`);
  }

  process.exit(1);
}

module.exports = result.data;
