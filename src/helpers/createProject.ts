import path from "node:path";
import fs from "fs-extra";

import type { ProjectConfig } from "../types.js";
import { TEMPLATE_DIR } from "../utils/paths.js";
import { sortPackageJson, type PackageJson } from "../utils/packageJson.js";
import {
  getInstallers,
  installerRegistry,
  type EnvVarRegistration,
  type InstallerContext,
  type ProviderRegistration,
} from "../installers/index.js";
import { scaffoldBase } from "./scaffoldBase.js";

/**
 * Generate the project on disk.
 *
 *  1. Copy `template/base`.
 *  2. Read the base `_package.json` as the seed.
 *  3. Run each selected installer; they accumulate deps/scripts/files/providers
 *     and env vars through the installer context.
 *  4. Compose registered providers into `providers.tsx` + patch `layout.tsx`.
 *  5. Write `.env` / `.env.example`, the final sorted `package.json`, and apply
 *     the `@/*` tsconfig alias when enabled.
 */
export async function createProject(config: ProjectConfig): Promise<void> {
  const { projectDir, appName, stack } = config;

  await scaffoldBase(projectDir);

  const seedPath = path.join(TEMPLATE_DIR, "base", "_package.json");
  const pkgJson = (await fs.readJson(seedPath)) as PackageJson;
  pkgJson.name = appName === "." ? path.basename(projectDir) : appName;
  pkgJson.dependencies ??= {};
  pkgJson.devDependencies ??= {};
  pkgJson.scripts ??= {};

  const extrasDir = path.join(TEMPLATE_DIR, "extras");
  const providers: ProviderRegistration[] = [];
  const envVars: EnvVarRegistration[] = [];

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
    addProvider(provider) {
      providers.push(provider);
    },
    addEnvVar(env) {
      envVars.push(env);
    },
  };

  for (const key of getInstallers(stack)) {
    await installerRegistry[key](ctx);
  }

  // Husky hook scripts must be executable for git to run them.
  const huskyDir = path.join(projectDir, ".husky");
  if (await fs.pathExists(huskyDir)) {
    for (const entry of await fs.readdir(huskyDir)) {
      const full = path.join(huskyDir, entry);
      if ((await fs.stat(full)).isFile()) await fs.chmod(full, 0o755);
    }
  }

  if (providers.length > 0) await applyProviders(projectDir, providers);
  if (envVars.length > 0 || stack.extras.envExample) {
    await writeEnvFiles(projectDir, envVars, stack.extras.envExample);
  }

  await fs.writeJson(
    path.join(projectDir, "package.json"),
    sortPackageJson(pkgJson),
    { spaces: 2 },
  );

  // The `@/*` alias is enabled when the user asks for it, or implicitly when a
  // selected feature depends on it (shadcn, Auth.js, env validation).
  const needsAlias =
    stack.extras.absoluteImport ||
    stack.styling === "shadcn" ||
    stack.auth === "nextauth" ||
    stack.envValidation === "t3Env";
  if (needsAlias) await applyAbsoluteImport(projectDir);
}

/**
 * Generate `src/app/providers.tsx` nesting every registered provider, and patch
 * `layout.tsx` to wrap `{children}` with `<Providers>`.
 */
async function applyProviders(
  projectDir: string,
  providers: ProviderRegistration[],
): Promise<void> {
  const imports = providers
    .map((p) => `import { ${p.componentName} } from "${p.importPath}";`)
    .join("\n");

  // Nest providers: first registered ends up outermost.
  let tree = "{children}";
  for (let i = providers.length - 1; i >= 0; i--) {
    const name = providers[i]!.componentName;
    tree = `<${name}>${tree}</${name}>`;
  }

  const providersFile = `"use client";

import type { ReactNode } from "react";
${imports}

export function Providers({ children }: { children: ReactNode }) {
  return (
    ${tree}
  );
}
`;
  await fs.writeFile(
    path.join(projectDir, "src/app/providers.tsx"),
    providersFile,
    "utf8",
  );

  // Patch layout.tsx.
  const layoutPath = path.join(projectDir, "src/app/layout.tsx");
  let layout = await fs.readFile(layoutPath, "utf8");
  layout = layout.replace(
    'import "./globals.css";',
    'import "./globals.css";\nimport { Providers } from "./providers";',
  );
  layout = layout.replace(
    "<body>{children}</body>",
    "<body>\n        <Providers>{children}</Providers>\n      </body>",
  );
  await fs.writeFile(layoutPath, layout, "utf8");
}

/** Write `.env` (with placeholder values) and optionally `.env.example`. */
async function writeEnvFiles(
  projectDir: string,
  envVars: EnvVarRegistration[],
  includeExample: boolean,
): Promise<void> {
  const render = (mask: boolean) => {
    if (envVars.length === 0) {
      return "# Add your environment variables here\n";
    }
    return (
      envVars
        .map((v) => {
          const comment = v.comment ? `# ${v.comment}\n` : "";
          const value = mask ? '""' : v.value;
          return `${comment}${v.key}=${value}`;
        })
        .join("\n\n") + "\n"
    );
  };

  if (envVars.length > 0) {
    await fs.writeFile(path.join(projectDir, ".env"), render(false), "utf8");
  }
  if (includeExample || envVars.length > 0) {
    await fs.writeFile(
      path.join(projectDir, ".env.example"),
      render(true),
      "utf8",
    );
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
