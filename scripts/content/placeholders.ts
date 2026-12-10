/** Draws the "photo needed" placeholder images: an SVG per PHOTO_NEEDS entry that names what to photograph. */
import { mkdirSync, writeFileSync } from "node:fs";
import { PHOTO_NEEDS, type PhotoNeed } from "../../shared/site-layout";

const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function wrap(s: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of s.split(" ")) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  return line ? [...lines, line] : lines;
}

export function writePlaceholder(name: PhotoNeed) {
  const { what, shape } = PHOTO_NEEDS[name];
  mkdirSync("public/static/placeholders/needed", { recursive: true });
  const [w, h] = shape === "square" ? [800, 800] : [1200, 900];
  const size = shape === "square" ? 46 : 44;
  const lines = wrap(what, shape === "square" ? 24 : 34);
  const top = h / 2 + 40 - ((lines.length - 1) * size * 1.25) / 2;
  const camera = `<g transform="translate(${w / 2 - 48} ${top - 210}) scale(4)" fill="none" stroke="#5b2d8e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Photo needed: ${esc(what)}">
<rect width="${w}" height="${h}" fill="#f3eefa"/>
<rect x="24" y="24" width="${w - 48}" height="${h - 48}" rx="28" fill="none" stroke="#5b2d8e" stroke-opacity=".28" stroke-width="3" stroke-dasharray="14 12"/>
${camera}
<text x="${w / 2}" y="${top - 60}" text-anchor="middle" fill="#5b2d8e" font-family="Inter, Arial, sans-serif" font-size="${size * 0.62}" font-weight="700" letter-spacing="4">PHOTO NEEDED</text>
${lines.map((l, i) => `<text x="${w / 2}" y="${top + i * size * 1.25}" text-anchor="middle" fill="#45206d" font-family="Inter, Arial, sans-serif" font-size="${size}" font-weight="500">${esc(l)}</text>`).join("\n")}
</svg>
`;
  writeFileSync(`public/static/placeholders/needed/${name}.svg`, svg);
}

export const writeAllPlaceholders = () => (Object.keys(PHOTO_NEEDS) as PhotoNeed[]).forEach(writePlaceholder);
