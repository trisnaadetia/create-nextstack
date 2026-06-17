import pc from "picocolors";

const TITLE = [
  "                  _                       _             _",
  "   ___ _ __ ___  | |_ ___   _ __   ___ __| |_ ___  ___| |__",
  "  / __| '__/ _ \\ | __/ _ \\ | '_ \\ / _ / _` __/ _ \\/ __| / /",
  " | (__| | |  __/ | ||  __/ | | | |  __/ (_| || (_) \\__ \\   <",
  "  \\___|_|  \\___|  \\__\\___| |_| |_|\\___|\\__,_\\__\\___/|___/_|\\_\\",
].join("\n");

/** Render the ASCII banner shown at startup. */
export function renderTitle() {
  console.log("\n" + pc.cyan(TITLE));
  console.log(pc.dim("  Interactive scaffolder for Next.js (App Router)\n"));
}
