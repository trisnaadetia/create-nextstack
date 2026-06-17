import type { Installer } from "./index.js";

/**
 * Lucia (v3) auth scaffold. Ships a self-contained SQLite-backed adapter so the
 * project type-checks out of the box; swap the adapter to match your database.
 */
export const luciaInstaller: Installer = async (ctx) => {
  ctx.addDependencies({
    lucia: "^3.2.0",
    "@lucia-auth/adapter-sqlite": "^3.0.2",
    "better-sqlite3": "^11.5.0",
  });
  ctx.addDependencies({ "@types/better-sqlite3": "^7.6.11" }, true);

  await ctx.copyExtra("auth/lucia/lucia.ts", "src/lib/auth/lucia.ts");

  ctx.addEnvVar({
    key: "AUTH_SECRET",
    value: '""',
    comment: "Secret for signing Lucia sessions",
  });
};
