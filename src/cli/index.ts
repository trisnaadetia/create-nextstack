import { Command } from "commander";
import * as p from "@clack/prompts";
import pc from "picocolors";

import { validateAppName } from "../utils/validateAppName.js";
import type { PackageManager } from "../utils/getPkgManager.js";
import { defaultStack, type AvailableStack } from "../types.js";

export const DEFAULT_APP_NAME = "my-nextstack-app";

/** Raw flags accepted on the command line (non-interactive overrides). */
export interface CliFlags {
  default: boolean;
  install: boolean;
  git: boolean;
  pm?: PackageManager;
  styling?: string;
  state?: string;
  data?: string;
  orm?: string;
  db?: string;
  auth?: string;
  forms?: string;
  linter?: string;
  testing?: string;
  env?: string;
}

export interface CliResults {
  appName: string;
  flags: CliFlags;
  /** Partial stack derived from flags; missing keys fall back to prompts/defaults. */
  stackOverrides: Partial<AvailableStack>;
}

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
    .option("--state <state>", "zustand | jotai | redux | mobx | none")
    .option("--data <data>", "tanstack | swr | none")
    .option("--orm <orm>", "prisma | drizzle | none")
    .option("--db <db>", "postgres | mysql | sqlite")
    .option("--auth <auth>", "nextauth | clerk | lucia | none")
    .option("--forms <forms>", "rhf | none")
    .option("--linter <linter>", "eslint | biome")
    .option("--testing <testing>", "vitest | jest | playwright | none")
    .option("--env <env>", "t3 | none")
    .parse(process.argv);

  const opts = program.opts<Record<string, unknown>>();
  const dirArg = program.args[0];

  const flags: CliFlags = {
    default: Boolean(opts.default),
    install: opts.install !== false,
    git: opts.git !== false,
    pm: opts.pm as PackageManager | undefined,
    styling: opts.styling as string | undefined,
    state: opts.state as string | undefined,
    data: opts.data as string | undefined,
    orm: opts.orm as string | undefined,
    db: opts.db as string | undefined,
    auth: opts.auth as string | undefined,
    forms: opts.forms as string | undefined,
    linter: opts.linter as string | undefined,
    testing: opts.testing as string | undefined,
    env: opts.env as string | undefined,
  };

  let appName = dirArg ?? DEFAULT_APP_NAME;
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
    const error = validateAppName(appName);
    if (error) {
      p.cancel(pc.red(`Invalid project name: ${error}`));
      process.exit(1);
    }
  }

  return { appName, flags, stackOverrides: flagsToStack(flags) };
}

/** Translate raw flag strings into a partial, typed stack. */
function flagsToStack(flags: CliFlags): Partial<AvailableStack> {
  const stack: Partial<AvailableStack> = {};

  const styling = {
    tailwind: "tailwind",
    shadcn: "shadcn",
    mui: "mui",
    css: "cssModules",
  } as const;
  if (flags.styling && flags.styling in styling) {
    stack.styling = styling[flags.styling as keyof typeof styling];
  }

  const state = {
    zustand: "zustand",
    jotai: "jotai",
    redux: "redux",
    mobx: "mobx",
    none: "none",
  } as const;
  if (flags.state && flags.state in state) {
    stack.state = state[flags.state as keyof typeof state];
  }

  const data = { tanstack: "tanstackQuery", swr: "swr", none: "none" } as const;
  if (flags.data && flags.data in data) {
    stack.dataFetching = data[flags.data as keyof typeof data];
  }

  const orm = { prisma: "prisma", drizzle: "drizzle", none: "none" } as const;
  if (flags.orm && flags.orm in orm) {
    stack.orm = orm[flags.orm as keyof typeof orm];
  }

  const db = { postgres: "postgres", mysql: "mysql", sqlite: "sqlite" } as const;
  if (flags.db && flags.db in db) {
    stack.db = db[flags.db as keyof typeof db];
  }

  const auth = {
    nextauth: "nextauth",
    clerk: "clerk",
    lucia: "lucia",
    none: "none",
  } as const;
  if (flags.auth && flags.auth in auth) {
    stack.auth = auth[flags.auth as keyof typeof auth];
  }

  if (flags.forms === "rhf") stack.forms = "reactHookForm";
  else if (flags.forms === "none") stack.forms = "none";

  if (flags.linter === "eslint") stack.linter = "eslintPrettier";
  else if (flags.linter === "biome") stack.linter = "biome";

  const testing = {
    vitest: "vitest",
    jest: "jest",
    playwright: "playwright",
    none: "none",
  } as const;
  if (flags.testing && flags.testing in testing) {
    stack.testing = testing[flags.testing as keyof typeof testing];
  }

  if (flags.env === "t3") stack.envValidation = "t3Env";
  else if (flags.env === "none") stack.envValidation = "none";

  return stack;
}

/** Merge flag overrides onto the default stack (used by `--default` + tests). */
export function resolveStack(overrides: Partial<AvailableStack>): AvailableStack {
  return { ...defaultStack(), ...overrides };
}
