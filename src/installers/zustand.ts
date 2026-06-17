import type { Installer } from "./index.js";

/** Zustand store. No provider required. */
export const zustandInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ zustand: "^5.0.0" });
  await ctx.copyExtra("state/zustand/counter-store.ts", "src/store/counter-store.ts");
};
