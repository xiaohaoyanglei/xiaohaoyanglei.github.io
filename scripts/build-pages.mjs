import { spawnSync } from "node:child_process";
import { access, readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const origin = new URL(process.env.SITE_URL ?? "https://xiaohaoyanglei.github.io");

if (origin.protocol !== "https:" || origin.pathname !== "/" || origin.search || origin.hash || origin.username || origin.password) {
  throw new Error("SITE_URL must be an HTTPS origin; this is a root-domain GitHub Pages site.");
}

// The Chinese serif holds only the characters the site used when it was cut
// (scripts/subset-zh-font.py). Newer ones still show, in the reader's own font.
const held = new Set(await readFile(new URL("../scripts/zh-font-characters.txt", import.meta.url), "utf8"));
const unheld = new Set();
for (const entry of await readdir(new URL("../app/", import.meta.url), { recursive: true })) {
  if (!/\.tsx?$/.test(entry)) continue;
  const source = await readFile(new URL(`../app/${entry.replaceAll("\\", "/")}`, import.meta.url), "utf8");
  for (const [char] of source.matchAll(/[\u2014\u2018\u2019\u201c\u201d\u2026\u3001-\u303f\u3400-\u9fff\uff00-\uffef]/g)) {
    if (!held.has(char)) unheld.add(char);
  }
}
if (unheld.size > 0) {
  const message = `${unheld.size} characters are missing from the Chinese font: ${[...unheld].join("")}. Run: npm run fonts:zh`;
  console.warn(process.env.GITHUB_ACTIONS ? `::warning::${message}` : message);
}

// Invoke Next directly so Windows, macOS, and Linux share the same command.
// Only static output is deployed; no Node.js server is needed on GitHub Pages.
const result = spawnSync(
  process.execPath,
  [fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url)), "build", "--webpack"],
  {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, GITHUB_PAGES: "true", SITE_URL: origin.origin, NEXT_TELEMETRY_DISABLED: "1" },
  },
);
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

const output = new URL("../out/", import.meta.url);

/** Both languages, each pointing at the other. */
function sitemap() {
  const alternates = [
    ["en", "/"],
    ["zh-CN", "/zh/"],
  ]
    .map(([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${origin.origin}${path}"/>`)
    .join("");
  const urls = ["/", "/zh/"].map((path) => `<url><loc>${origin.origin}${path}</loc>${alternates}</url>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>\n`;
}

await Promise.all([
  writeFile(new URL(".nojekyll", output), ""),
  writeFile(new URL("robots.txt", output), `User-agent: *\nAllow: /\n\nSitemap: ${origin.origin}/sitemap.xml\n`),
  writeFile(new URL("sitemap.xml", output), sitemap()),
]);

// Both pages share one root layout, whose lang is English; the Chinese page says so itself.
const zhFile = new URL("zh/index.html", output);
const zhExport = await readFile(zhFile, "utf8");
if (zhExport.split('<html lang="en"').length !== 2) throw new Error("The exported Chinese page has an unexpected <html> tag.");
await writeFile(zhFile, zhExport.replace('<html lang="en"', '<html lang="zh-CN"'));

// Fail before deployment if a page, its canonical URL, or essential assets are absent.
for (const [path, lang, title] of [
  ["", "en", "Xiaohaoyang Lei | Academic Homepage"],
  ["zh/", "zh-CN", "雷肖浩阳 | 学术主页"],
]) {
  const html = await readFile(new URL(`${path}index.html`, output), "utf8");
  if (!html.includes(`<title>${title}</title>`)) throw new Error(`The exported /${path} is missing its expected title.`);
  if (!html.includes(`<html lang="${lang}"`)) throw new Error(`The exported /${path} is not marked as ${lang}.`);
  const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];
  if (!canonical || new URL(canonical).href !== new URL(path, origin).href) {
    throw new Error(`The exported /${path} has an unexpected canonical URL.`);
  }
}
await Promise.all(
  [
    "portrait-monash.jpg",
    "portrait-crop.jpg",
    "xiaohaoyang-lei-cv.pdf",
    "og.png",
    "404.html",
    "fonts/noto-serif-sc.woff2",
  ].map((path) => access(new URL(path, output))),
);
console.log(`Static export ready in out/ for ${origin.origin}/`);
