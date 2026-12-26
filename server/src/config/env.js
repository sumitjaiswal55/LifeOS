import "dotenv/config";
import { z } from "zod";
const schema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(5000),
    MONGODB_URI: z.string().min(1), CLIENT_URL: z.string().url(),
    JWT_ACCESS_SECRET: z.string().min(32), JWT_REFRESH_SECRET: z.string().min(32),
    JWT_ACCESS_EXPIRES_IN: z.string().default("15m"), JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),
    GOOGLE_CLIENT_ID: z.string().optional().default(""),
    COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
    COOKIE_SECURE: z.enum(["true", "false"]).default("false")
});
const result = schema
    .superRefine((value, context) => {
        if (value.NODE_ENV === "production" && !value.COOKIE_SECURE) {
            context.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["COOKIE_SECURE"],
                message: "COOKIE_SECURE=true is required in production.",
            });
        }
        if (value.COOKIE_SAME_SITE === "none" && !value.COOKIE_SECURE) {
            context.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["COOKIE_SECURE"],
                message: "COOKIE_SECURE=true is required when COOKIE_SAME_SITE=none.",
            });
        }
    })
    .safeParse(process.env);
if (!result.success) { console.error("Invalid .env:", result.error.flatten().fieldErrors); process.exit(1); }
export const env = { ...result.data, COOKIE_SECURE: result.data.COOKIE_SECURE === "true" };
