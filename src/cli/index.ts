import { Command } from "commander";
import * as p from "@clack/prompts";
import pc from "picocolors";

import { validateAppName } from "../utils/validateAppName.js";
import type { PackageManager } from "../utils/getPkgManager.js";

export const DEFAULT_APP_NAME = "my-nextstack-app";

/** Raw flags accepted on the command line (non-interactive overrides). */
export interface CliFlags {
  default: boolean;
  install: boolean;
  git: boolean;
  pm?: PackageManager;
  styling?: string;
  orm?: string;
  db?: string;
  auth?: string;
}

/** Result of parsing argv + (later) running the interactive prompts. */
export interface CliResults {
  appName: string;
  flags: CliFlags;
}

/**
 * Parse argv and resolve the project name.
 *
 * The name comes from the positional `[dir]` argument when provided; otherwise
 * the user is prompted (unless `--default`/`-y` is set). Later phases extend
 * this with the full stack questionnaire.
 */
export async function runCli(): Promise<CliResults> {
  const program = new Command();

  program
    .name("create-nextstack")
    .description("Interactive scaffolder for Next.js (App Router) projects")
    .argument("[dir]", "directory / name of the project to create")
    .option("-y, --default", "skip all prompts and use sensible defaults", false)
    .option("--no-install", "skip installing dependencies")
    .option("--no-git", "skip initializing a git repository")
    .option("--pm <manager>", "package manager: npm | pnpm | yarn | bun")
    .option("--styling <styling>", "tailwind | shadcn | mui | css")
    .option("--orm <orm>", "prisma | drizzle | none")
    .option("--db <db>", "postgres | mysql | sqlite")
    .option("--auth <auth>", "nextauth | clerk | lucia | none")
    .parse(process.argv);

  const opts = program.opts<Omit<CliFlags, never>>();
  const dirArg = program.args[0];

  const flags: CliFlags = {
    default: Boolean(opts.default),
    install: opts.install !== false,
    git: opts.git !== false,
    pm: opts.pm as PackageManager | undefined,
    styling: opts.styling,
    orm: opts.orm,
    db: opts.db,
    auth: opts.auth,
  };

  let appName = dirArg ?? DEFAULT_APP_NAME;

  // Prompt for the name only when it was not supplied and we are interactive.
  if (!dirArg && !flags.default) {
    const result = await p.text({
      message: "What is your project named?",
      placeholder: DEFAULT_APP_NAME,
      defaultValue: DEFAULT_APP_NAME,
      validate: (value) => validateAppName(value || DEFAULT_APP_NAME),
    });

    if (p.isCancel(result)) {
      p.cancel("Operation cancelled.");
      process.exit(0);
    }

    appName = (result || DEFAULT_APP_NAME).trim();
  } else {
    // Validate names that arrive via argv too.
    const error = validateAppName(appName);
    if (error) {
      p.cancel(pc.red(`Invalid project name: ${error}`));
      process.exit(1);
    }
  }

  return { appName, flags };
}
