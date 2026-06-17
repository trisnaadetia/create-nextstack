import { fileURLToPath } from "node:url";
import path from "node:path";

/**
 * Absolute path to this CLI package's root directory.
 *
 * At runtime the entry point is `dist/index.js`, so the package root is one
 * level up. The `template/` folder lives at the package root and is shipped via
 * the `files` field in package.json (it is never bundled by tsup).
 */
const distDir = path.dirname(fileURLToPath(import.meta.url));
export const PKG_ROOT = path.join(distDir, "..");

/** Absolute path to the `template/` directory shipped with this package. */
export const TEMPLATE_DIR = path.join(PKG_ROOT, "template");
