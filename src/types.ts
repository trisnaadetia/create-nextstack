import type { PackageManager } from "./utils/getPkgManager.js";

/**
 * The full set of stack choices, resolved from prompts/flags.
 *
 * Phase 2 only consumes a subset; later phases populate the rest as installers
 * come online. Keeping the shape here keeps the config type stable.
 */
export interface AvailableStack {
  styling: "tailwind" | "shadcn" | "mui" | "cssModules";
  state: "zustand" | "jotai" | "redux" | "mobx" | "none";
  dataFetching: "tanstackQuery" | "swr" | "none";
  orm: "prisma" | "drizzle" | "none";
  db: "postgres" | "mysql" | "sqlite";
  auth: "nextauth" | "clerk" | "lucia" | "none";
  forms: "reactHookForm" | "none";
  linter: "eslintPrettier" | "biome";
  testing: "vitest" | "jest" | "playwright" | "none";
  envValidation: "t3Env" | "none";
  gitHooks: "husky" | "none";
  extras: {
    docker: boolean;
    githubActions: boolean;
    absoluteImport: boolean;
    envExample: boolean;
  };
}

/** Everything needed to generate a project. */
export interface ProjectConfig {
  appName: string;
  /** Absolute path to the directory that will hold the project. */
  projectDir: string;
  pkgManager: PackageManager;
  stack: AvailableStack;
  install: boolean;
  git: boolean;
}

/** Sensible defaults used by `--default`/`-y` and as prompt seeds. */
export function defaultStack(): AvailableStack {
  return {
    styling: "tailwind",
    state: "none",
    dataFetching: "none",
    orm: "none",
    db: "postgres",
    auth: "none",
    forms: "none",
    linter: "eslintPrettier",
    testing: "none",
    envValidation: "none",
    gitHooks: "none",
    extras: {
      docker: false,
      githubActions: false,
      absoluteImport: true,
      envExample: false,
    },
  };
}
