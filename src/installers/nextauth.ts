import type { Installer } from "./index.js";

/**
 * Auth.js (NextAuth v5). Uses the `@/` alias for the route handler, so the
 * project's absolute-import alias is ensured by `createProject`.
 */
export const nextauthInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ "next-auth": "^5.0.0-beta.25" });

  await ctx.copyExtra("auth/nextauth/auth.ts", "src/auth.ts");
  await ctx.copyExtra(
    "auth/nextauth/route.ts",
    "src/app/api/auth/[...nextauth]/route.ts",
  );

  ctx.addEnvVar({
    key: "AUTH_SECRET",
    value: '""',
    comment: "Generate with: npx auth secret",
  });
  ctx.addEnvVar({
    key: "AUTH_GITHUB_ID",
    value: '""',
    comment: "GitHub OAuth app credentials (optional example provider)",
  });
  ctx.addEnvVar({ key: "AUTH_GITHUB_SECRET", value: '""' });
};
