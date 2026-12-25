import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function filesIn(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...filesIn(path));
    else found.push(path);
  }
  return found;
}

describe("local only", () => {
  it("ships no public game address and no Pages deploy workflow", () => {
    const hosted = ["github", ".io"].join("");
    const pagesTask = ["deploy", "pages"].join("-");
    for (const file of ["README.md", "AGENTS.md", "index.html", "Play Flags Quiz.command", ...filesIn("src")]) {
      expect(readFileSync(file, "utf8").toLowerCase().includes(hosted), file).toBe(false);
    }
    for (const file of filesIn(".github")) {
      const text = readFileSync(file, "utf8").toLowerCase();
      expect(text.includes(pagesTask) || text.includes("github-pages") || text.includes("gh-pages"), file).toBe(false);
    }
  });
});
