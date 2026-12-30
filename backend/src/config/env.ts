import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

    PORT: z.coerce.number().int().min(1).max(65535).default(8000),

    MONGODB_URI: z.string().min(1),

    FRONTEND_URL: z.url(),

    JWT_ACCESS_SECRET: z.string().min(64),

    JWT_REFRESH_SECRET: z.string().min(64),

    JWT_ACCESS_EXPIRES_IN: z.literal("15m").default("15m"),

    JWT_REFRESH_EXPIRES_IN: z.literal("7d").default("7d"),
}).refine(
    (data) => data.JWT_ACCESS_SECRET !== data.JWT_REFRESH_SECRET,
    {
        message: "Access and refresh secrets must be different",
        path: ["JWT_REFRESH_SECRET"],
    }
);

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error(
        "Invalid environment configuration:",
        result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
        }))
    );

    throw new Error("Environment validation failed");
}

export const env = result.data;