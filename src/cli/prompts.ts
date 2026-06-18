import * as p from "@clack/prompts";
import pc from "picocolors";

import type { AvailableStack } from "../types.js";
import { defaultStack } from "../types.js";
import type { CliFlags } from "./index.js";
import { getPkgManager, type PackageManager } from "../utils/getPkgManager.js";

export interface PromptResult {
  pkgManager: PackageManager;
  stack: AvailableStack;
  install: boolean;
  git: boolean;
}

/** Unwrap a clack prompt result, exiting cleanly on Ctrl+C / cancel. */
function unwrap<T>(value: T | symbol): T {
  if (p.isCancel(value)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }
  return value as T;
}

interface Choice<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

/** Typed single-select wrapper that preserves the literal value type. */
async function selectOne<T extends string>(opts: {
  message: string;
  initialValue: T;
  options: Choice<T>[];
}): Promise<T> {
  // `Option<Value>` is a conditional type TS can't resolve for a generic `T`,
  // so we call through a narrowed signature; the public API stays fully typed.
  const select = p.select as (o: {
    message: string;
    initialValue: T;
    options: Choice<T>[];
  }) => Promise<T | symbol>;
  return unwrap(await select(opts));
}

/** Yes/no confirm wrapper. */
async function confirmYes(message: string): Promise<boolean> {
  return unwrap(await p.confirm({ message, initialValue: true }));
}

/**
 * Run the interactive questionnaire. Any choice already provided via flags is
 * skipped. Applies conditional logic (DB engine only when an ORM is chosen) and
 * ends with a summary + confirmation.
 */
export async function promptStack(
  flags: CliFlags,
  overrides: Partial<AvailableStack>,
): Promise<PromptResult> {
  const def = defaultStack();

  // 2. Package manager
  const pkgManager: PackageManager =
    flags.pm ??
    (await selectOne<PackageManager>({
      message: "Which package manager do you want to use?",
      initialValue: getPkgManager(),
      options: [
        { value: "pnpm", label: "pnpm" },
        { value: "npm", label: "npm" },
        { value: "yarn", label: "yarn" },
        { value: "bun", label: "bun" },
      ],
    }));

  // 3. Styling (shadcn implies Tailwind — no separate Tailwind question)
  const styling =
    overrides.styling ??
    (await selectOne<AvailableStack["styling"]>({
      message: "Which styling solution?",
      initialValue: "tailwind",
      options: [
        { value: "tailwind", label: "Tailwind CSS" },
        { value: "shadcn", label: "shadcn/ui", hint: "Tailwind + components" },
        { value: "mui", label: "MUI + Emotion" },
        { value: "cssModules", label: "CSS Modules" },
      ],
    }));

  // 4. State management
  const state =
    overrides.state ??
    (await selectOne<AvailableStack["state"]>({
      message: "State management?",
      initialValue: "none",
      options: [
        { value: "none", label: "None" },
        { value: "zustand", label: "Zustand" },
        { value: "jotai", label: "Jotai" },
        { value: "redux", label: "Redux Toolkit" },
        { value: "mobx", label: "MobX" },
      ],
    }));

  // 5. Data fetching
  const dataFetching =
    overrides.dataFetching ??
    (await selectOne<AvailableStack["dataFetching"]>({
      message: "Data fetching library?",
      initialValue: "none",
      options: [
        { value: "none", label: "None" },
        { value: "tanstackQuery", label: "TanStack Query" },
        { value: "swr", label: "SWR" },
      ],
    }));

  // 6. ORM
  const orm =
    overrides.orm ??
    (await selectOne<AvailableStack["orm"]>({
      message: "ORM / database toolkit?",
      initialValue: "none",
      options: [
        { value: "none", label: "None" },
        { value: "prisma", label: "Prisma" },
        { value: "drizzle", label: "Drizzle" },
      ],
    }));

  // 7. Database engine — conditional: only when an ORM is selected
  let db = overrides.db ?? def.db;
  if (orm !== "none" && !overrides.db) {
    db = await selectOne<AvailableStack["db"]>({
      message: "Database engine?",
      initialValue: "postgres",
      options: [
        { value: "postgres", label: "PostgreSQL" },
        { value: "mysql", label: "MySQL" },
        { value: "sqlite", label: "SQLite" },
      ],
    });
  }

  // 8. Auth
  const auth =
    overrides.auth ??
    (await selectOne<AvailableStack["auth"]>({
      message: "Authentication?",
      initialValue: "none",
      options: [
        { value: "none", label: "None" },
        { value: "nextauth", label: "Auth.js (NextAuth v5)" },
        { value: "clerk", label: "Clerk" },
        { value: "lucia", label: "Lucia" },
      ],
    }));

  // 9. Forms
  const forms =
    overrides.forms ??
    (await selectOne<AvailableStack["forms"]>({
      message: "Form handling?",
      initialValue: "none",
      options: [
        { value: "none", label: "None" },
        { value: "reactHookForm", label: "React Hook Form + Zod" },
      ],
    }));

  // 10. Linter / formatter
  const linter =
    overrides.linter ??
    (await selectOne<AvailableStack["linter"]>({
      message: "Linter / formatter?",
      initialValue: "eslintPrettier",
      options: [
        { value: "eslintPrettier", label: "ESLint + Prettier" },
        { value: "biome", label: "Biome" },
      ],
    }));

  // 11. Testing
  const testing =
    overrides.testing ??
    (await selectOne<AvailableStack["testing"]>({
      message: "Testing?",
      initialValue: "none",
      options: [
        { value: "none", label: "None" },
        { value: "vitest", label: "Vitest" },
        { value: "jest", label: "Jest" },
        { value: "playwright", label: "Playwright (E2E)" },
      ],
    }));

  // 12. Env validation
  const envValidation =
    overrides.envValidation ??
    (await selectOne<AvailableStack["envValidation"]>({
      message: "Environment variable validation?",
      initialValue: "none",
      options: [
        { value: "none", label: "None" },
        { value: "t3Env", label: "@t3-oss/env-nextjs + Zod" },
      ],
    }));

  // 13. Git hooks
  const gitHooks =
    overrides.gitHooks ??
    (await selectOne<AvailableStack["gitHooks"]>({
      message: "Git hooks?",
      initialValue: "none",
      options: [
        { value: "none", label: "None" },
        { value: "husky", label: "Husky + lint-staged + commitlint" },
      ],
    }));

  // 14. Extras (multiselect)
  type ExtraKey = keyof AvailableStack["extras"];
  const extrasSelection = unwrap(
    await p.multiselect({
      message: "Extras (space to toggle, enter to confirm)",
      required: false,
      initialValues: ["absoluteImport"] as ExtraKey[],
      options: [
        { value: "absoluteImport", label: "Absolute imports (@/*)" },
        { value: "docker", label: "Dockerfile + docker-compose" },
        { value: "githubActions", label: "GitHub Actions CI" },
        { value: "envExample", label: ".env.example" },
      ] satisfies Choice<ExtraKey>[],
    }),
  ) as ExtraKey[];
  const extras: AvailableStack["extras"] = {
    absoluteImport: extrasSelection.includes("absoluteImport"),
    docker: extrasSelection.includes("docker"),
    githubActions: extrasSelection.includes("githubActions"),
    envExample: extrasSelection.includes("envExample"),
  };

  // 15. Install dependencies now?
  const install =
    flags.install === false ? false : await confirmYes("Install dependencies now?");

  // 16. Initialize a git repository?
  const git =
    flags.git === false ? false : await confirmYes("Initialize a git repository?");

  const stack: AvailableStack = {
    styling,
    state,
    dataFetching,
    orm,
    db,
    auth,
    forms,
    linter,
    testing,
    envValidation,
    gitHooks,
    extras,
  };

  await confirmSummary({ pkgManager, stack, install, git });

  return { pkgManager, stack, install, git };
}

const LABELS: Record<string, string> = {
  tailwind: "Tailwind CSS",
  shadcn: "shadcn/ui",
  mui: "MUI + Emotion",
  cssModules: "CSS Modules",
  zustand: "Zustand",
  jotai: "Jotai",
  redux: "Redux Toolkit",
  mobx: "MobX",
  tanstackQuery: "TanStack Query",
  swr: "SWR",
  prisma: "Prisma",
  drizzle: "Drizzle",
  nextauth: "Auth.js",
  clerk: "Clerk",
  lucia: "Lucia",
  reactHookForm: "React Hook Form + Zod",
  eslintPrettier: "ESLint + Prettier",
  biome: "Biome",
  vitest: "Vitest",
  jest: "Jest",
  playwright: "Playwright",
  t3Env: "@t3-oss/env-nextjs",
  husky: "Husky + lint-staged",
  none: "None",
};

/** Show a summary of all choices and ask for final confirmation. */
async function confirmSummary(result: PromptResult): Promise<void> {
  const { stack } = result;
  const l = (key: string) => LABELS[key] ?? key;

  const enabledExtras = Object.entries(stack.extras)
    .filter(([, on]) => on)
    .map(([k]) => k);

  const lines = [
    `${pc.bold("Package manager:")} ${result.pkgManager}`,
    `${pc.bold("Styling:")} ${l(stack.styling)}`,
    `${pc.bold("State:")} ${l(stack.state)}`,
    `${pc.bold("Data fetching:")} ${l(stack.dataFetching)}`,
    `${pc.bold("ORM:")} ${l(stack.orm)}${stack.orm !== "none" ? ` (${stack.db})` : ""}`,
    `${pc.bold("Auth:")} ${l(stack.auth)}`,
    `${pc.bold("Forms:")} ${l(stack.forms)}`,
    `${pc.bold("Linter:")} ${l(stack.linter)}`,
    `${pc.bold("Testing:")} ${l(stack.testing)}`,
    `${pc.bold("Env validation:")} ${l(stack.envValidation)}`,
    `${pc.bold("Git hooks:")} ${l(stack.gitHooks)}`,
    `${pc.bold("Extras:")} ${enabledExtras.length ? enabledExtras.join(", ") : "none"}`,
    `${pc.bold("Install deps:")} ${result.install ? "yes" : "no"}`,
    `${pc.bold("Init git:")} ${result.git ? "yes" : "no"}`,
  ];

  p.note(lines.join("\n"), "Summary");

  const proceed = await confirmYes("Looks good? Create the project?");
  if (!proceed) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }
}
