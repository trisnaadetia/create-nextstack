import type { Installer } from "./index.js";

const URLS = {
  postgres: "postgresql://postgres:postgres@localhost:5432/mydb?schema=public",
  mysql: "mysql://root:root@localhost:3306/mydb",
  sqlite: "file:./dev.db",
} as const;

/** Prisma ORM. Schema provider + connection string follow the chosen engine. */
export const prismaInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ "@prisma/client": "^6.1.0" });
  ctx.addDependencies({ prisma: "^6.1.0" }, true);

  ctx.addScripts({
    postinstall: "prisma generate",
    "db:push": "prisma db push",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio",
  });

  await ctx.copyExtra(
    `orm/prisma/schema.${ctx.stack.db}.prisma`,
    "prisma/schema.prisma",
  );
  await ctx.copyExtra("orm/prisma/db.ts", "src/lib/db.ts");

  ctx.addEnvVar({
    key: "DATABASE_URL",
    value: `"${URLS[ctx.stack.db]}"`,
    comment: "Prisma connection string",
  });
};
