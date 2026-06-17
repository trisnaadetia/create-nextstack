import type { Installer } from "./index.js";

/** SWR with a global SWRConfig provider. */
export const swrInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ swr: "^2.2.5" });

  await ctx.copyExtra(
    "data/swr/swr-provider.tsx",
    "src/components/providers/swr-provider.tsx",
  );

  ctx.addProvider({
    componentName: "SWRProvider",
    importPath: "../components/providers/swr-provider",
  });
};
