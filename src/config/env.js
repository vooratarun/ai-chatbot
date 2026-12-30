import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const schema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  DATABASE_URL: z.string().min(1),
  CLIENT_URL: z.string().default("http://localhost:4200"),
  MAX_HISTORY_MESSAGES: z.coerce.number().int().positive().default(20),
  MAX_MESSAGE_LENGTH: z.coerce.number().int().positive().default(10000)
});

export const env = schema.parse(process.env);
