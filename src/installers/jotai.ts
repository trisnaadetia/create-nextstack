import type { Installer } from "./index.js";

/** Jotai atoms. Works without a Provider for module-level atoms. */
export const jotaiInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ jotai: "^2.10.0" });
  await ctx.copyExtra("state/jotai/atoms.ts", "src/store/atoms.ts");
};
