/**
 * Validate a project name against npm package-name rules.
 *
 * Returns `undefined` when valid, or a human-readable error string otherwise.
 * The special name "." (scaffold into the current directory) is allowed.
 */
export function validateAppName(rawName: string): string | undefined {
  const name = rawName.trim();

  if (name === ".") return undefined; // current directory
  if (name.length === 0) return "Project name cannot be empty.";
  if (name.length > 214) return "Project name must be 214 characters or fewer.";

  // npm disallows leading dot/underscore for the package name itself.
  // (For scoped names the package part is checked below.)
  const base = name.startsWith("@") ? name.split("/").pop() ?? "" : name;

  if (base.startsWith(".") || base.startsWith("_")) {
    return "Project name cannot start with a dot or underscore.";
  }
  if (name !== name.toLowerCase()) {
    return "Project name must be lowercase.";
  }
  if (/\s/.test(name)) {
    return "Project name cannot contain spaces.";
  }

  // Allowed: unscoped `name` or scoped `@scope/name`, using url-safe chars.
  const valid = /^(?:@[a-z0-9-*~][a-z0-9-*._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(
    name,
  );
  if (!valid) {
    return "Project name contains invalid characters. Use lowercase letters, digits, hyphens, dots or underscores.";
  }

  return undefined;
}
