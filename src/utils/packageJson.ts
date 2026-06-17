/** Minimal structural type for the package.json we assemble. */
export interface PackageJson {
  name: string;
  version: string;
  private?: boolean;
  type?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  [key: string]: unknown;
}

const KEY_ORDER = [
  "name",
  "version",
  "private",
  "type",
  "scripts",
  "dependencies",
  "devDependencies",
];

function sortObjectKeys<T extends Record<string, unknown>>(obj: T): T {
  return Object.keys(obj)
    .sort()
    .reduce((acc, key) => {
      acc[key] = obj[key];
      return acc;
    }, {} as Record<string, unknown>) as T;
}

/**
 * Return a copy of the package.json with top-level keys in a conventional
 * order and dependency maps alphabetically sorted (like `sort-package-json`).
 */
export function sortPackageJson(pkg: PackageJson): PackageJson {
  const sorted: Record<string, unknown> = {};

  // Known keys first, in our preferred order.
  for (const key of KEY_ORDER) {
    if (pkg[key] === undefined) continue;
    sorted[key] =
      key === "dependencies" || key === "devDependencies" || key === "scripts"
        ? sortObjectKeys(pkg[key] as Record<string, unknown>)
        : pkg[key];
  }

  // Any remaining keys, preserving their original order.
  for (const key of Object.keys(pkg)) {
    if (key in sorted) continue;
    sorted[key] = pkg[key];
  }

  return sorted as PackageJson;
}
