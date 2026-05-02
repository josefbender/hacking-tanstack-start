import { createServerOnlyFn } from "@tanstack/react-start";
import { z } from "zod";

const serverEnvSchema = z.object({
  POSTGRES_USER: z.string(),
  POSTGRES_PASSWORD: z.string(),
  POSTGRES_DB: z.string(),
  POSTGRES_HOST: z.string(),
  POSTGRES_PORT: z.coerce.number(),
  POSTGRES_SSL: z.string().transform((val) => {
    if (val === "true") return true;
    if (val === "false") return false;
    return undefined;
  }),
  SESSION_SECRET: z.string(),
});

export const getServerEnv = createServerOnlyFn(() =>
  serverEnvSchema.parse(process.env),
);
