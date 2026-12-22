// npm run check：列出笔记里引用了、但 src/content 里找不到的图片
/* global console */
/* eslint-disable no-console */
import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

const root = "src/content";
const all = readdirSync(root, { recursive: true }).map(String);
const have = new Set(all.map((f) => basename(f)));
let missing = 0;

for (const file of all.filter((f) => f.endsWith(".md"))) {
  // 先去掉代码块和行内代码
  const text = readFileSync(join(root, file), "utf8").replace(/```[\s\S]*?```|`[^`\n]*`/g, "");
  const refs = [
    ...text.matchAll(/!\[\[([^\]|]+\.(?:png|jpe?g|gif|svg|webp|avif))(?:\|[^\]]*)?\]\]/gi),
    ...text.matchAll(/!\[[^\]]*\]\(<?([^)>]+?)>?\)/g),
  ];
  for (const [, ref] of refs) {
    if (/^(https?:|data:)/.test(ref)) continue;
    let name = basename(ref);
    try {
      name = decodeURIComponent(name);
    } catch {
      /* 保持原样 */
    }
    if (!have.has(name)) {
      console.log(`${file}  缺少图片: ${name}`);
      missing++;
    }
  }
}
console.log(missing ? `共缺少 ${missing} 张图片` : "图片齐全");
