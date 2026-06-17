import path from "node:path";
import fs from "fs-extra";

import type { ProjectConfig } from "../types.js";
import { TEMPLATE_DIR } from "../utils/paths.js";
import {
  sortPackageJson,
  type PackageJson,
} from "../utils/packageJson.js";
import {
  getInstallers,
  installerRegistry,
  type InstallerContext,
} from "../installers/index.js";
import { scaffoldBase } from "./scaffoldBase.js";

/**
 * Generate the project on disk.
 *
 * Order of operations:
 *  1. Copy `template/base` into the target directory.
 *  2. Read the base `_package.json` as the seed and set the project name.
 *  3. (Phase 3+) run each selected installer to contribute deps/scripts/files.
 *  4. Write the final, sorted `package.json` exactly once.
 *  5. Apply the `@/*` path alias to tsconfig when "absolute import" is enabled.
 */
export async function createProject(config: ProjectConfig): Promise<void> {
  const { projectDir, appName, stack } = config;

  await scaffoldBase(projectDir);

  // --- seed package.json ---
  const seedPath = path.join(TEMPLATE_DIR, "base", "_package.json");
  const pkgJson = (await fs.readJson(seedPath)) as PackageJson;
  pkgJson.name = appName === "." ? path.basename(projectDir) : appName;
  pkgJson.dependencies ??= {};
  pkgJson.devDependencies ??= {};
  pkgJson.scripts ??= {};

  // --- installer pipeline ---
  // Installers accumulate deps/scripts/files through this context; nothing is
  // written to package.json until every installer has run.
  const extrasDir = path.join(TEMPLATE_DIR, "extras");
  const ctx: InstallerContext = {
    projectDir,
    pkgManager: config.pkgManager,
    stack,
    addDependencies(deps, dev = false) {
      const target = dev ? pkgJson.devDependencies! : pkgJson.dependencies!;
      for (const [name, version] of Object.entries(deps)) target[name] = version;
    },
    addScripts(scripts) {
      Object.assign(pkgJson.scripts!, scripts);
    },
    async copyExtra(from, to) {
      await fs.copy(path.join(extrasDir, from), path.join(projectDir, to), {
        overwrite: true,
      });
    },
  };

  for (const key of getInstallers(stack)) {
    await installerRegistry[key](ctx);
  }

  await fs.writeJson(path.join(projectDir, "package.json"), sortPackageJson(pkgJson), {
    spaces: 2,
  });

  // --- tsconfig path alias ---
  if (stack.extras.absoluteImport) {
    await applyAbsoluteImport(projectDir);
  }
}

/** Add `baseUrl` + `@/*` -> `./src/*` to the generated tsconfig. */
async function applyAbsoluteImport(projectDir: string): Promise<void> {
  const tsconfigPath = path.join(projectDir, "tsconfig.json");
  const tsconfig = (await fs.readJson(tsconfigPath)) as {
    compilerOptions?: Record<string, unknown>;
  };

  tsconfig.compilerOptions ??= {};
  tsconfig.compilerOptions.baseUrl = ".";
  tsconfig.compilerOptions.paths = { "@/*": ["./src/*"] };

  await fs.writeJson(tsconfigPath, tsconfig, { spaces: 2 });
}
