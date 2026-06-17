import type { Installer } from "./index.js";

/** TanStack Query with a client-side QueryClientProvider. */
export const tanstackQueryInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ "@tanstack/react-query": "^5.59.0" });

  await ctx.copyExtra(
    "data/tanstack-query/query-provider.tsx",
    "src/components/providers/query-provider.tsx",
  );

  ctx.addProvider({
    componentName: "QueryProvider",
    importPath: "../components/providers/query-provider",
  });
};
