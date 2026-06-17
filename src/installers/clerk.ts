import type { Installer } from "./index.js";

/**
 * Clerk authentication. Adds the middleware and wraps the app in ClerkProvider.
 * Requires real keys at runtime/build — see the generated `.env`.
 */
export const clerkInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ "@clerk/nextjs": "^6.5.0" });

  await ctx.copyExtra("auth/clerk/middleware.ts", "src/middleware.ts");
  await ctx.copyExtra(
    "auth/clerk/clerk-provider.tsx",
    "src/components/providers/clerk-provider.tsx",
  );

  ctx.addProvider({
    componentName: "ClerkAppProvider",
    importPath: "../components/providers/clerk-provider",
  });

  ctx.addEnvVar({
    key: "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    value: '""',
    comment: "Clerk keys from https://dashboard.clerk.com",
  });
  ctx.addEnvVar({ key: "CLERK_SECRET_KEY", value: '""' });
};
