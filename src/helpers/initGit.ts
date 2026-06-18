import { execa } from "execa";

import { logger } from "../utils/logger.js";

/**
 * Initialize a git repository and create an initial commit.
 *
 * Best-effort: if git is unavailable or any step fails we warn and continue
 * (never crash the whole scaffold over git). The initial commit uses
 * `--no-verify` so freshly-installed husky/commitlint hooks don't reject the
 * non-conventional "Initial commit" message, and inline identity so it works
 * even without global git config.
 */
export async function initGit(projectDir: string): Promise<void> {
  const opts = { cwd: projectDir } as const;

  try {
    await execa("git", ["--version"]);
  } catch {
    logger.warn("git not found — skipping repository initialization.");
    return;
  }

  try {
    // Already inside a repo? Don't nest a new one.
    try {
      await execa("git", ["rev-parse", "--is-inside-work-tree"], opts);
      logger.warn("Directory is already within a git repository — skipping git init.");
      return;
    } catch {
      // Not a repo yet — proceed.
    }

    try {
      await execa("git", ["init", "-b", "main"], opts);
    } catch {
      // Older git without -b support.
      await execa("git", ["init"], opts);
    }

    await execa("git", ["add", "-A"], opts);
    await execa(
      "git",
      [
        "-c",
        "user.name=create-nextstack",
        "-c",
        "user.email=create-nextstack@users.noreply.github.com",
        "commit",
        "--no-verify",
        "-m",
        "Initial commit from create-nextstack",
      ],
      opts,
    );
  } catch {
    logger.warn("Failed to initialize git repository (continuing).");
  }
}
