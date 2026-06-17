import type { Installer } from "./index.js";

/** Jest configured via `next/jest` (SWC transform) + Testing Library. */
export const jestInstaller: Installer = async (ctx) => {
  ctx.addDependencies(
    {
      jest: "^29.7.0",
      "jest-environment-jsdom": "^29.7.0",
      "@types/jest": "^29.5.14",
      "@testing-library/react": "^16.1.0",
      "@testing-library/jest-dom": "^6.6.3",
    },
    true,
  );

  ctx.addScripts({
    test: "jest",
    "test:watch": "jest --watch",
  });

  await ctx.copyExtra("testing/jest/jest.config.mjs", "jest.config.mjs");
  await ctx.copyExtra("testing/jest/jest.setup.ts", "jest.setup.ts");
  await ctx.copyExtra("testing/jest/example.test.tsx", "src/test/example.test.tsx");
};
