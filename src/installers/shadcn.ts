import type { Installer } from "./index.js";

/**
 * shadcn/ui setup. Assumes the tailwind installer ran first (the styling
 * resolver pushes "tailwind" before "shadcn"). Adds the `cn` helper, a sample
 * Button, a theme-aware globals.css and `components.json` so users can run the
 * shadcn CLI to add more components later.
 */
export const shadcnInstaller: Installer = async (ctx) => {
  ctx.addDependencies({
    "class-variance-authority": "^0.7.0",
    clsx: "^2.1.1",
    "tailwind-merge": "^2.5.0",
    "lucide-react": "^0.456.0",
  });

  await ctx.copyExtra("styling/shadcn/components.json", "components.json");
  await ctx.copyExtra("styling/shadcn/utils.ts", "src/lib/utils.ts");
  await ctx.copyExtra("styling/shadcn/button.tsx", "src/components/ui/button.tsx");
  await ctx.copyExtra("styling/shadcn/globals.css", "src/app/globals.css");
  await ctx.copyExtra("styling/shadcn/page.tsx", "src/app/page.tsx");
};
