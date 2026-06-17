import type { Installer } from "./index.js";

/** Redux Toolkit store + a typed Provider wrapping the app. */
export const reduxToolkitInstaller: Installer = async (ctx) => {
  ctx.addDependencies({
    "@reduxjs/toolkit": "^2.3.0",
    "react-redux": "^9.1.2",
  });

  await ctx.copyExtra("state/redux/store.ts", "src/store/index.ts");
  await ctx.copyExtra("state/redux/counter-slice.ts", "src/store/counter-slice.ts");
  await ctx.copyExtra(
    "state/redux/redux-provider.tsx",
    "src/components/providers/redux-provider.tsx",
  );

  ctx.addProvider({
    componentName: "ReduxProvider",
    importPath: "../components/providers/redux-provider",
  });
};
