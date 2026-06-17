import path from "node:path";
import fs from "fs-extra";

import { TEMPLATE_DIR } from "../utils/paths.js";

/**
 * Copy the base Next.js template into `projectDir`.
 *
 * Files stored with a leading underscore in the template (to avoid clashing
 * with npm/git tooling inside this repo) are renamed on the way out:
 *   _gitignore     -> .gitignore
 * The base `_package.json` is intentionally NOT copied here — it is read as a
 * seed by `createProject`, merged with installer contributions, then written
 * once at the end.
 */
export async function scaffoldBase(projectDir: string): Promise<void> {
  const baseDir = path.join(TEMPLATE_DIR, "base");

  await fs.ensureDir(projectDir);
  await fs.copy(baseDir, projectDir, {
    filter: (src) => path.basename(src) !== "_package.json",
  });

  // Rename underscore-prefixed dotfiles to their real names.
  const renames: Array<[string, string]> = [["_gitignore", ".gitignore"]];
  for (const [from, to] of renames) {
    const fromPath = path.join(projectDir, from);
    if (await fs.pathExists(fromPath)) {
      await fs.move(fromPath, path.join(projectDir, to), { overwrite: true });
    }
  }
}
