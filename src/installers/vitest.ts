import type { Installer } from "./index.js";

/** Vitest + Testing Library (jsdom environment). */
export const vitestInstaller: Installer = async (ctx) => {
  ctx.addDependencies(
    {
      vitest: "^2.1.8",
      "@vitejs/plugin-react": "^4.3.4",
      jsdom: "^25.0.1",
      "@testing-library/react": "^16.1.0",
      "@testing-library/jest-dom": "^6.6.3",
    },
    true,
  );

  ctx.addScripts({
    test: "vitest",
    "test:run": "vitest run",
  });

  await ctx.copyExtra("testing/vitest/vitest.config.ts", "vitest.config.ts");
  await ctx.copyExtra("testing/vitest/vitest.setup.ts", "vitest.setup.ts");
  await ctx.copyExtra("testing/vitest/example.test.tsx", "src/test/example.test.tsx");
};
