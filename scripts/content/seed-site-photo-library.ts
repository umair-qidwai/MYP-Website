/** Seed the bucket before applying migration 0026 in a new environment. */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const target = process.argv[2];
if (target !== "--local" && target !== "--remote") {
  throw new Error("Run node --import tsx scripts/content/seed-site-photo-library.ts with --local or --remote.");
}

const root = new URL("../../", import.meta.url);
const redirects = readFileSync(new URL("public/_redirects", root), "utf8");
const photos = [...redirects.matchAll(/^\/static\/photos\/([\w-]+\.webp) \/media\/(uploads\/2026\/12\/[\w-]+\.webp) 301$/gm)];
if (!photos.length) throw new Error("No site photo redirects were found.");

for (const [, filename, key] of photos) {
  const result = spawnSync(
    "npx",
    [
      "wrangler",
      "r2",
      "object",
      "put",
      `myprojectusa-media/${key}`,
      target,
      "--file",
      `public/static/photos/${filename}`,
      "--content-type",
      "image/webp",
      "--cache-control",
      "public, max-age=31536000, immutable",
    ],
    { cwd: fileURLToPath(root), stdio: "inherit" },
  );
  if (result.status !== 0) throw result.error ?? new Error(`Unable to upload ${filename}.`);
}
