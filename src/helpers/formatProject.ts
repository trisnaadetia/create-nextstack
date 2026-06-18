import { execa } from "execa";

import type { PackageManager } from "../utils/getPkgManager.js";

/**
 * Run the project's `format` script (Prettier or Biome). Best-effort: requires
 * dependencies to be installed and silently ignores any failure.
 */
export async function formatProject(
  projectDir: string,
  pkgManager: PackageManager,
): Promise<void> {
  try {
    await execa(pkgManager, ["run", "format"], { cwd: projectDir });
  } catch {
    // Formatting is a nicety, not a requirement — ignore errors.
  }
}
