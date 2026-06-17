export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

/**
 * Detect the package manager that invoked this CLI.
 *
 * `npm_config_user_agent` is set by every major package manager when running
 * `npm create` / `pnpm create` / `yarn create` / `bun create`, so we read the
 * leading token from it. Falls back to "npm".
 */
export function getPkgManager(): PackageManager {
  const userAgent = process.env.npm_config_user_agent ?? "";

  if (userAgent.startsWith("pnpm")) return "pnpm";
  if (userAgent.startsWith("yarn")) return "yarn";
  if (userAgent.startsWith("bun")) return "bun";
  return "npm";
}
