import type { AvailableStack } from "../types.js";
import type { PackageManager } from "../utils/getPkgManager.js";
import { tailwindInstaller } from "./tailwind.js";

/**
 * Context handed to every installer. Installers never write package.json
 * directly — they accumulate contributions through these helpers, and
 * `createProject` writes the merged result exactly once at the end.
 */
export interface InstallerContext {
  /** Absolute path to the project being generated. */
  projectDir: string;
  pkgManager: PackageManager;
  /** The fully-resolved stack selection (for cross-feature decisions). */
  stack: AvailableStack;
  /** Merge dependencies into the project's package.json. */
  addDependencies: (deps: Record<string, string>, dev?: boolean) => void;
  /** Merge npm scripts into the project's package.json. */
  addScripts: (scripts: Record<string, string>) => void;
  /** Copy a file/dir from `template/extras/<from>` to `<projectDir>/<to>`. */
  copyExtra: (from: string, to: string) => Promise<void>;
}

export type Installer = (ctx: InstallerContext) => void | Promise<void>;

/** All installer identifiers. Extended as installers come online (Phase 4). */
export type InstallerKey = "tailwind";

/** Registry mapping each key to its implementation. */
export const installerRegistry: Record<InstallerKey, Installer> = {
  tailwind: tailwindInstaller,
};

/**
 * Resolve the ordered list of installers to run for a given stack.
 *
 * Order matters: later installers may overwrite files from earlier ones, so we
 * run them in a deterministic category order (styling → state → data → orm →
 * auth → forms → tooling → extras). Only implemented keys are returned today.
 */
export function getInstallers(stack: AvailableStack): InstallerKey[] {
  const keys: InstallerKey[] = [];

  // --- styling ---
  if (stack.styling === "tailwind") keys.push("tailwind");

  return keys;
}
