import type { Installer } from "./index.js";

const DRIVERS = {
  postgres: { deps: { postgres: "^3.4.5" }, dev: {} },
  mysql: { deps: { mysql2: "^3.11.4" }, dev: {} },
  sqlite: {
    deps: { "better-sqlite3": "^11.5.0" },
    dev: { "@types/better-sqlite3": "^7.6.11" },
  },
} as const;

const URLS = {
  postgres: "postgresql://postgres:postgres@localhost:5432/mydb",
  mysql: "mysql://root:root@localhost:3306/mydb",
  sqlite: "file:./dev.db",
} as const;

/** Drizzle ORM. Driver, config dialect and schema follow the chosen engine. */
export const drizzleInstaller: Installer = async (ctx) => {
  const db = ctx.stack.db;

  ctx.addDependencies({ "drizzle-orm": "^0.36.4" });
  ctx.addDependencies({ "drizzle-kit": "^0.28.1" }, true);

  const driver = DRIVERS[db];
  ctx.addDependencies(driver.deps);
  if (Object.keys(driver.dev).length > 0) ctx.addDependencies(driver.dev, true);

  ctx.addScripts({
    "db:push": "drizzle-kit push",
    "db:generate": "drizzle-kit generate",
    "db:studio": "drizzle-kit studio",
  });

  await ctx.copyExtra(`orm/drizzle/drizzle.config.${db}.ts`, "drizzle.config.ts");
  await ctx.copyExtra(`orm/drizzle/db.${db}.ts`, "src/lib/db/index.ts");
  await ctx.copyExtra(`orm/drizzle/schema.${db}.ts`, "src/lib/db/schema.ts");

  ctx.addEnvVar({
    key: "DATABASE_URL",
    value: `"${URLS[db]}"`,
    comment: "Drizzle connection string",
  });
};
