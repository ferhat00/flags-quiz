const modules = import.meta.glob("../../node_modules/flag-icons/flags/4x3/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

const urls = new Map<string, string>();
for (const [path, url] of Object.entries(modules)) {
  const file = path.split("/").pop()?.replace(".svg", "") ?? "";
  if (file && typeof url === "string") urls.set(file.toUpperCase(), url);
}

export function flagUrl(code: string): string {
  const url = urls.get(code.toUpperCase());
  if (!url) throw new Error(`Missing flag image for ${code}`);
  return url;
}
