import type { Installer } from "./index.js";

/** React Hook Form + Zod resolver, with a sample form component. */
export const reactHookFormInstaller: Installer = async (ctx) => {
  ctx.addDependencies({
    "react-hook-form": "^7.53.2",
    "@hookform/resolvers": "^3.9.1",
    zod: "^3.23.8",
  });

  await ctx.copyExtra(
    "forms/react-hook-form/example-form.tsx",
    "src/components/example-form.tsx",
  );
};
