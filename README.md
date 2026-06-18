# create-nextstack

> Interactive scaffolder for **Next.js (App Router)** projects. Pick your stack in the terminal and get a ready-to-run app — no manual wiring.

```bash
npm create nextstack@latest
# or
pnpm create nextstack
# or
yarn create nextstack
# or
bunx create-nextstack my-app
```

Built with the **base template + modular installers** pattern (same approach as `create-t3-app`): one minimal Next.js base is always copied, and every stack option is an isolated installer that contributes its own files, dependencies and scripts. The final `package.json` is merged and written once — no duplicate or conflicting dependencies.

---

## ✨ Features

- ⚡️ **Next.js 15 + App Router + TypeScript** base, always.
- 🎛️ Fully **interactive prompts** (`@clack/prompts`) with sensible defaults, conditional questions, a summary and a confirmation step.
- 🚩 **Non-interactive mode** via flags + `--default` for CI / scripting.
- 🧩 Each stack choice is an isolated installer — easy to read, test and extend.
- 🧯 Clean **Ctrl+C handling**, directory-overwrite protection, and **rollback** if generation fails.
- 📦 Auto-detects your package manager, installs deps, initializes git, and formats the result.

## 🧰 Stack options

| Category | Choices |
| --- | --- |
| **Styling** | Tailwind CSS · shadcn/ui · MUI + Emotion · CSS Modules |
| **State** | Zustand · Jotai · Redux Toolkit · MobX · none |
| **Data fetching** | TanStack Query · SWR · none |
| **ORM / Database** | Prisma · Drizzle · none — with PostgreSQL / MySQL / SQLite |
| **Auth** | Auth.js (NextAuth v5) · Clerk · Lucia · none |
| **Forms** | React Hook Form + Zod · none |
| **Linter / Formatter** | ESLint + Prettier · Biome |
| **Testing** | Vitest · Jest · Playwright · none |
| **Env validation** | `@t3-oss/env-nextjs` + Zod · none |
| **Git hooks** | Husky + lint-staged + commitlint · none |
| **Extras** | Absolute imports (`@/*`) · Dockerfile + compose · GitHub Actions CI · `.env.example` |

> Notes: choosing **shadcn/ui** implies Tailwind. The **database engine** question only appears when an ORM is selected. Picking env validation always pulls in `zod`.

## 🚩 Flags (non-interactive)

```bash
npx create-nextstack my-app \
  --styling shadcn \
  --state zustand \
  --data tanstack \
  --orm prisma --db postgres \
  --auth nextauth \
  --linter biome \
  --testing vitest \
  --env t3
```

| Flag | Values |
| --- | --- |
| `[dir]` | project directory / name (positional) |
| `-y, --default` | skip all prompts, use defaults (merged with any flags) |
| `--pm` | `npm` · `pnpm` · `yarn` · `bun` |
| `--styling` | `tailwind` · `shadcn` · `mui` · `css` |
| `--state` | `zustand` · `jotai` · `redux` · `mobx` · `none` |
| `--data` | `tanstack` · `swr` · `none` |
| `--orm` | `prisma` · `drizzle` · `none` |
| `--db` | `postgres` · `mysql` · `sqlite` |
| `--auth` | `nextauth` · `clerk` · `lucia` · `none` |
| `--forms` | `rhf` · `none` |
| `--linter` | `eslint` · `biome` |
| `--testing` | `vitest` · `jest` · `playwright` · `none` |
| `--env` | `t3` · `none` |
| `--no-install` | skip installing dependencies |
| `--no-git` | skip git initialization |

Flags override the matching prompt; unspecified options are still asked interactively (unless `--default`).

## 📋 Requirements

- **Node.js >= 18.17.0**
- A package manager: npm, pnpm, yarn or bun.

## 🤝 Contributing

Adding a new stack option is a small, contained change:

1. Create `src/installers/<name>.ts` exporting an `Installer`.
2. Add any files it needs under `template/extras/...`.
3. Register it in `src/installers/index.ts` (`InstallerKey`, `installerRegistry`, `getInstallers`).

Each installer receives an `InstallerContext` with `addDependencies`, `addScripts`, `copyExtra`, `addProvider` and `addEnvVar` helpers — it never writes `package.json` directly.

## 📄 License

MIT
