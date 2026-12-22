// 让 Obsidian 的写法能正常显示：[[链接]]、![[图片]]、> [!NOTE] 提示框。
// 在语法树上处理，所以代码块里的内容不会被误改。

interface Node {
  type: string;
  value?: string;
  url?: string;
  alt?: string;
  children?: Node[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
}

const WIKI = /(!?)\[\[([^[\]\n]+?)\]\]/g;
const IMAGE = /\.(png|jpe?g|gif|svg|webp|avif)$/i;

function splitWiki(value: string): Node[] {
  const out: Node[] = [];
  let last = 0;
  for (const m of value.matchAll(WIKI)) {
    if (m.index > last) out.push({ type: "text", value: value.slice(last, m.index) });
    const [target, alias] = m[2].split("|").map((s) => s.trim());
    if (m[1] && IMAGE.test(target)) {
      const width = alias && /^\d+/.exec(alias)?.[0];
      out.push({
        type: "image",
        url: encodeURI(target),
        alt: "",
        data: { hProperties: width ? { width } : {} },
      });
    } else {
      out.push({
        type: "link",
        url: "wiki:" + encodeURIComponent(target),
        children: [{ type: "text", value: alias ?? target.replace(/^#/, "") }],
      });
    }
    last = m.index + m[0].length;
  }
  if (last < value.length) out.push({ type: "text", value: value.slice(last) });
  return out;
}

function callout(node: Node) {
  const paragraph = node.children?.[0];
  const text = paragraph?.children?.[0];
  if (paragraph?.type !== "paragraph" || text?.type !== "text") return;
  const m = /^\[!(\w+)\][+-]?[ \t]*/.exec(text.value ?? "");
  if (!m) return;
  text.value = text.value!.slice(m[0].length);

  // 第一个换行之前的内容是标题
  const inline = paragraph.children!;
  const title: Node[] = [];
  while (inline.length) {
    const child = inline.shift()!;
    if (child.type === "break") break;
    const newline = child.type === "text" ? child.value!.indexOf("\n") : -1;
    if (newline >= 0) {
      title.push({ type: "text", value: child.value!.slice(0, newline) });
      inline.unshift({ type: "text", value: child.value!.slice(newline + 1) });
      break;
    }
    title.push(child);
  }

  if (!inline.length) node.children!.shift();
  const type = m[1].toLowerCase();
  if (!title.some((t) => t.value !== "")) title.push({ type: "text", value: m[1].toUpperCase() });
  node.children!.unshift({
    type: "paragraph",
    data: { hProperties: { className: "callout-title" } },
    children: title,
  });
  node.data = { hProperties: { className: "callout", "data-callout": type } };
}

function walk(node: Node) {
  if (node.type === "blockquote") callout(node);
  if (!node.children || node.type === "link") return;
  node.children = node.children.flatMap((child) => {
    if (child.type === "text") return splitWiki(child.value ?? "");
    walk(child);
    return [child];
  });
}

export default function remarkObsidian() {
  return (tree: unknown) => walk(tree as Node);
}
