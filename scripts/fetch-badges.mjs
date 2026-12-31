// Downloads each club's official badge from its English Wikipedia article into
// club-badges/. The badges belong to the clubs, so the project never stores
// them: they live only on the computer where the game is played.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const folder = join(root, "club-badges");
const articles = JSON.parse(await readFile(join(root, "src/football/wikipedia.json"), "utf8"));
// Wikimedia refuses requests without a descriptive client name.
const headers = { "User-Agent": "flags-quiz-badges/1.0 (local family quiz game)" };

// pilicense=any lets the article's lead image be a non-free logo, which most club badges are.
const query = new URLSearchParams({
  action: "query",
  format: "json",
  formatversion: "2",
  redirects: "1",
  prop: "pageimages",
  piprop: "thumbnail|name",
  pithumbsize: "400",
  pilicense: "any",
  titles: Object.values(articles).join("|"),
});
const response = await fetch(`https://en.wikipedia.org/w/api.php?${query}`, { headers });
if (!response.ok) throw new Error(`Wikipedia answered ${response.status}`);
const { query: answer } = await response.json();

// The API answers under each title after normalising and following redirects.
const renamed = new Map([...(answer.normalized ?? []), ...(answer.redirects ?? [])].map((step) => [step.from, step.to]));
const pages = new Map(answer.pages.map((page) => [page.title, page]));
function pageFor(title) {
  let current = title;
  while (renamed.has(current)) current = renamed.get(current);
  return pages.get(current);
}

await rm(folder, { recursive: true, force: true });
await mkdir(folder, { recursive: true });
const sources = {};
const missing = [];
for (const [id, title] of Object.entries(articles)) {
  const page = pageFor(title);
  const source = page?.thumbnail?.source;
  if (!source) {
    missing.push(`${id} (${title})`);
    continue;
  }
  const url = source.split("?")[0];
  const image = await fetch(url, { headers });
  if (!image.ok) {
    missing.push(`${id} (${image.status})`);
    continue;
  }
  const extension = extname(new URL(url).pathname).toLowerCase() || ".png";
  await writeFile(join(folder, `${id}${extension}`), Buffer.from(await image.arrayBuffer()));
  sources[id] = `https://en.wikipedia.org/wiki/File:${page.pageimage}`;
}
await writeFile(join(folder, "sources.json"), `${JSON.stringify(sources, null, 2)}\n`);

const saved = Object.keys(sources).length;
console.log(`Saved ${saved} of ${Object.keys(articles).length} club badges from Wikipedia.`);
if (missing.length > 0) console.log(`Missing, so the game draws these instead: ${missing.join(", ")}`);
if (saved === 0) {
  // Without the folder the next start tries again.
  await rm(folder, { recursive: true, force: true });
  process.exit(1);
}
