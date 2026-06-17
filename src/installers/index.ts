import type { AvailableStack } from "../types.js";
import type { PackageManager } from "../utils/getPkgManager.js";

import { tailwindInstaller } from "./tailwind.js";
import { shadcnInstaller } from "./shadcn.js";
import { muiInstaller } from "./mui.js";
import { cssModulesInstaller } from "./cssModules.js";
import { zustandInstaller } from "./zustand.js";
import { jotaiInstaller } from "./jotai.js";
import { reduxToolkitInstaller } from "./reduxToolkit.js";
import { mobxInstaller } from "./mobx.js";
import { tanstackQueryInstaller } from "./tanstackQuery.js";
import { swrInstaller } from "./swr.js";
import { prismaInstaller } from "./prisma.js";
import { drizzleInstaller } from "./drizzle.js";
import { nextauthInstaller } from "./nextauth.js";
import { clerkInstaller } from "./clerk.js";
import { luciaInstaller } from "./lucia.js";
import { reactHookFormInstaller } from "./reactHookForm.js";
import { eslintPrettierInstaller } from "./eslintPrettier.js";
import { biomeInstaller } from "./biome.js";
import { vitestInstaller } from "./vitest.js";
import { jestInstaller } from "./jest.js";
import { playwrightInstaller } from "./playwright.js";
import { envValidationInstaller } from "./envValidation.js";
import { gitHooksInstaller } from "./gitHooks.js";
import { dockerInstaller } from "./docker.js";
import { githubActionsInstaller } from "./githubActions.js";

/** A React provider that should wrap the app, contributed by an installer. */
export interface ProviderRegistration {
  /** Exported component name, e.g. "QueryProvider". */
  componentName: string;
  /**
   * Import specifier used from `src/app/providers.tsx`. Use a relative path so
   * it works regardless of whether the `@/*` alias is enabled, e.g.
   * "../components/providers/query-provider".
   */
  importPath: string;
}

/** A single environment variable contributed by an installer. */
export interface EnvVarRegistration {
  key: string;
  /** Value written to `.env` (a working placeholder). */
  value: string;
  /** Optional comment rendered above the entry. */
  comment?: string;
}

/**
 * Context handed to every installer. Installers never write package.json,
 * layout.tsx or env files directly — they accumulate contributions through
 * these helpers, and `createProject` assembles the final result once.
 */
export interface InstallerContext {
  projectDir: string;
  pkgManager: PackageManager;
  stack: AvailableStack;
  addDependencies: (deps: Record<string, string>, dev?: boolean) => void;
  addScripts: (scripts: Record<string, string>) => void;
  copyExtra: (from: string, to: string) => Promise<void>;
  /** Register a provider to wrap the app (composed into providers.tsx). */
  addProvider: (provider: ProviderRegistration) => void;
  /** Register an env var written to `.env` (and `.env.example`). */
  addEnvVar: (env: EnvVarRegistration) => void;
}

export type Installer = (ctx: InstallerContext) => void | Promise<void>;

export type InstallerKey =
  | "tailwind"
  | "shadcn"
  | "mui"
  | "cssModules"
  | "zustand"
  | "jotai"
  | "redux"
  | "mobx"
  | "tanstackQuery"
  | "swr"
  | "prisma"
  | "drizzle"
  | "nextauth"
  | "clerk"
  | "lucia"
  | "reactHookForm"
  | "eslintPrettier"
  | "biome"
  | "vitest"
  | "jest"
  | "playwright"
  | "t3Env"
  | "gitHooks"
  | "docker"
  | "githubActions";

export const installerRegistry: Record<InstallerKey, Installer> = {
  tailwind: tailwindInstaller,
  shadcn: shadcnInstaller,
  mui: muiInstaller,
  cssModules: cssModulesInstaller,
  zustand: zustandInstaller,
  jotai: jotaiInstaller,
  redux: reduxToolkitInstaller,
  mobx: mobxInstaller,
  tanstackQuery: tanstackQueryInstaller,
  swr: swrInstaller,
  prisma: prismaInstaller,
  drizzle: drizzleInstaller,
  nextauth: nextauthInstaller,
  clerk: clerkInstaller,
  lucia: luciaInstaller,
  reactHookForm: reactHookFormInstaller,
  eslintPrettier: eslintPrettierInstaller,
  biome: biomeInstaller,
  vitest: vitestInstaller,
  jest: jestInstaller,
  playwright: playwrightInstaller,
  t3Env: envValidationInstaller,
  gitHooks: gitHooksInstaller,
  docker: dockerInstaller,
  githubActions: githubActionsInstaller,
};

/**
 * Resolve the ordered list of installers to run for a given stack.
 *
 * Category order is deterministic so that later installers can safely overwrite
 * files from earlier ones (e.g. shadcn overlays tailwind).
 */
export function getInstallers(stack: AvailableStack): InstallerKey[] {
  const keys: InstallerKey[] = [];

  // styling (mutually exclusive; shadcn implies tailwind)
  switch (stack.styling) {
    case "tailwind":
      keys.push("tailwind");
      break;
    case "shadcn":
      keys.push("tailwind", "shadcn");
      break;
    case "mui":
      keys.push("mui");
      break;
    case "cssModules":
      keys.push("cssModules");
      break;
  }

  // state
  if (stack.state === "zustand") keys.push("zustand");
  else if (stack.state === "jotai") keys.push("jotai");
  else if (stack.state === "redux") keys.push("redux");
  else if (stack.state === "mobx") keys.push("mobx");

  // data fetching
  if (stack.dataFetching === "tanstackQuery") keys.push("tanstackQuery");
  else if (stack.dataFetching === "swr") keys.push("swr");

  // orm
  if (stack.orm === "prisma") keys.push("prisma");
  else if (stack.orm === "drizzle") keys.push("drizzle");

  // auth
  if (stack.auth === "nextauth") keys.push("nextauth");
  else if (stack.auth === "clerk") keys.push("clerk");
  else if (stack.auth === "lucia") keys.push("lucia");

  // forms
  if (stack.forms === "reactHookForm") keys.push("reactHookForm");

  // linter / formatter
  if (stack.linter === "eslintPrettier") keys.push("eslintPrettier");
  else if (stack.linter === "biome") keys.push("biome");

  // testing
  if (stack.testing === "vitest") keys.push("vitest");
  else if (stack.testing === "jest") keys.push("jest");
  else if (stack.testing === "playwright") keys.push("playwright");

  // env validation
  if (stack.envValidation === "t3Env") keys.push("t3Env");

  // git hooks
  if (stack.gitHooks === "husky") keys.push("gitHooks");

  // extras
  if (stack.extras.docker) keys.push("docker");
  if (stack.extras.githubActions) keys.push("githubActions");

  return keys;
}
