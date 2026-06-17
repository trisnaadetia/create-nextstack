import type { Installer } from "./index.js";

/** Playwright end-to-end testing with a dev-server web server. */
export const playwrightInstaller: Installer = async (ctx) => {
  ctx.addDependencies({ "@playwright/test": "^1.49.0" }, true);

  ctx.addScripts({
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
  });

  await ctx.copyExtra("testing/playwright/playwright.config.ts", "playwright.config.ts");
  await ctx.copyExtra("testing/playwright/example.spec.ts", "e2e/example.spec.ts");
};
