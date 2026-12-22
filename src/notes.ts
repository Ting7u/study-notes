import fm from "front-matter";

// src/content/ 下任意层级的 md 都会自动收录。正文按需加载，打开哪篇才下载哪篇。
const files = import.meta.glob("./content/**/*.md", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

const images = import.meta.glob("./content/**/*.{png,jpg,jpeg,gif,svg,webp,avif}", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

const ROOT = "./content/";

export interface Note {
  id: string; // 相对 content 的路径，不含 .md，例如 "Linux-Shell/01_认识Shell"
  title: string; // 文件名
  folders: string[];
  load: () => Promise<string>;
}

export interface Folder {
  name: string;
  path: string;
  folders: Folder[];
  notes: Note[];
}

const collator = new Intl.Collator("zh-CN", { numeric: true }); // 让 2 排在 10 前面

export const notes: Note[] = Object.entries(files)
  .map(([file, load]) => {
    const id = file.slice(ROOT.length, -3);
    const parts = id.split("/");
    return { id, title: parts[parts.length - 1], folders: parts.slice(0, -1), load };
  })
  .sort((a, b) => collator.compare(a.id, b.id));

function buildTree(): Folder {
  const root: Folder = { name: "", path: "", folders: [], notes: [] };
  for (const note of notes) {
    let current = root;
    for (const name of note.folders) {
      let next = current.folders.find((f) => f.name === name);
      if (!next) {
        const path = current.path ? current.path + "/" + name : name;
        next = { name, path, folders: [], notes: [] };
        current.folders.push(next);
      }
      current = next;
    }
    current.notes.push(note);
  }
  return root;
}

export const tree = buildTree();

export const countNotes = (f: Folder): number =>
  f.notes.length + f.folders.reduce((n, sub) => n + countNotes(sub), 0);

export const noteUrl = (id: string, heading?: string) =>
  "/note/" +
  id.split("/").map(encodeURIComponent).join("/") +
  (heading ? "?h=" + encodeURIComponent(heading) : "");

export const findNote = (id: string) => notes.find((n) => n.id === id);

/** 把相对路径（含 ./ ../）拼到笔记所在文件夹上 */
function join(folders: string[], target: string): string {
  const parts = target.startsWith("/") ? [] : [...folders];
  for (const seg of target.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== "" && seg !== ".") parts.push(seg);
  }
  return parts.join("/");
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** [[笔记名]] 或相对链接 xxx.md：先按路径找，再按文件名找（同名时优先同一文件夹） */
export function resolveNote(target: string, from: Note): Note | undefined {
  const t = safeDecode(target).replace(/\.md$/i, "");
  const exact = findNote(join(from.folders, t)) ?? findNote(t);
  if (exact) return exact;
  const same = notes.filter((n) => n.title === t);
  return same.find((n) => n.folders.join("/") === from.folders.join("/")) ?? same[0];
}

/** 图片查找顺序：相对当前笔记 → 相对 content → 按文件名全局查找（Obsidian 的习惯） */
export function resolveImage(src: string, from: Note): string | undefined {
  const s = safeDecode(src);
  const direct = images[ROOT + join(from.folders, s)] ?? images[ROOT + join([], s)];
  if (direct) return direct;
  const name = s.split("/").pop();
  const key = Object.keys(images).find((k) => k.split("/").pop() === name);
  return key ? images[key] : undefined;
}

export interface Meta {
  summary?: string;
  seeAlso?: string[];
}

/** 解析 front matter。写错了也只提示，不会让整个网站白屏。 */
export function parseNote(raw: string): { body: string; meta: Meta; error?: string } {
  try {
    const parsed = fm<Meta>(raw);
    return { body: parsed.body, meta: parsed.attributes };
  } catch {
    return {
      body: raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ""),
      meta: {},
      error: "文件开头的 front matter 格式有误（值里有英文冒号时要加引号）。",
    };
  }
}

/** 界面上显示的标题："01_认识Shell" -> "01 认识Shell" */
export const displayTitle = (title: string) => title.replace(/^(\d+)[_-]+/, "$1 ");
