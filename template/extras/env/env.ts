import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /** Server-side environment variables (never exposed to the client). */
  server: {
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  },
  /** Client-side variables. Must be prefixed with NEXT_PUBLIC_. */
  client: {},
  /** Bind runtime values (required for Next.js edge/client splitting). */
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
  },
  emptyStringAsUndefined: true,
});
