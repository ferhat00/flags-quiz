// Official badges sit in club-badges/ only after `npm run badges` has fetched
// them, so this map is empty on a fresh copy and the game draws its own badges.
const files = import.meta.glob("../../club-badges/*.{png,jpg,jpeg,gif,webp,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

const urls = new Map<string, string>();
for (const [path, url] of Object.entries(files)) {
  const id = path.split("/").pop()?.replace(/\.[a-z]+$/, "") ?? "";
  if (id && typeof url === "string") urls.set(id, url);
}

export function officialBadgeUrl(id: string): string | undefined {
  return urls.get(id);
}
