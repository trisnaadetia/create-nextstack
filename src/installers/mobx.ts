import type { Installer } from "./index.js";

/** MobX observable store. Use with `observer()` from mobx-react-lite. */
export const mobxInstaller: Installer = async (ctx) => {
  ctx.addDependencies({
    mobx: "^6.13.5",
    "mobx-react-lite": "^4.0.7",
  });
  await ctx.copyExtra("state/mobx/counter-store.ts", "src/store/counter-store.ts");
};
