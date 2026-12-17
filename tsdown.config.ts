import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Features, transform } from "lightningcss";
import { defineConfig, type UserConfig } from "tsdown";

// Bundles `./styles.css?inline` as a minified string, as Vite does, so the
// components can insert their own styles.
const targets = { safari: 16 << 16, chrome: 111 << 16, firefox: 113 << 16 };

const inlineCss = {
  name: "inline-css",
  resolveId(source: string, importer: string | undefined) {
    if (source.endsWith(".css?inline") && importer) return resolve(dirname(importer), source);
  },
  load(id: string) {
    if (!id.endsWith(".css?inline")) return;
    const file = id.slice(0, -"?inline".length);
    const { code } = transform({ filename: file, code: readFileSync(file), minify: true, targets, exclude: Features.DirSelector });
    return `export default ${JSON.stringify(code.toString())};`;
  },
};

/**
 * Generates `dist/styles-shadow.css` from `src/styles.css`: keeps token variables
 * (`:where(...)`), `@keyframes`, and `@property` at top level and wraps all component
 * rules inside `@layer components { ... }` so Tailwind v4 utility classes work cleanly
 * inside Shadow DOM without cascade overrides.
 */
function buildShadowStylesheet(raw: string): string {
  const splitMarker = "/* Corners */";
  const idx = raw.indexOf(splitMarker);
  if (idx === -1) return raw;
  const header = raw.slice(0, idx);
  const body = raw.slice(idx);

  // Extract @keyframes and @property blocks so they stay at top-level CSS (not inside @layer).
  const hoisted: string[] = [];
  let out = "";
  let i = 0;
  while (i < body.length) {
    if (body.startsWith("@keyframes ", i) || body.startsWith("@property ", i)) {
      const start = i;
      const brace = body.indexOf("{", i);
      if (brace !== -1) {
        let depth = 1;
        let j = brace + 1;
        while (j < body.length && depth > 0) {
          if (body[j] === "{") depth++;
          else if (body[j] === "}") depth--;
          j++;
        }
        hoisted.push(body.slice(start, j));
        i = j;
        continue;
      }
    }
    out += body[i];
    i++;
  }
  return `${header}\n${hoisted.join("\n\n")}\n\n@layer components {\n${out}\n}\n`;
}

const config: UserConfig = defineConfig({
  entry: ["src/index.ts", "src/shadow.ts"],
  format: ["esm", "cjs"],
  platform: "neutral",
  dts: true,
  hash: false,
  plugins: [inlineCss],
  banner: ({ fileName }) => (/^(?:index|shadow)\.c?js$/.test(fileName) ? '"use client";' : undefined),
  copy: [{ from: "src/styles.css", to: "dist" }],
  onSuccess() {
    mkdirSync("dist", { recursive: true });
    const raw = readFileSync("src/styles.css", "utf8");
    writeFileSync("dist/styles-shadow.css", buildShadowStylesheet(raw), "utf8");
  },
});

export default config;
