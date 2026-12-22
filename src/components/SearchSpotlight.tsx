import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Spotlight } from "@mantine/spotlight";
import { IconSearch } from "@tabler/icons-react";
import { notes, noteUrl } from "../notes";

interface Doc {
  id: string;
  title: string;
  text: string;
}

let cache: Promise<Doc[]> | undefined;
// 第一次打开搜索时才下载全部正文
const loadDocs = () =>
  (cache ??= Promise.all(
    notes.map(async (n) => ({ id: n.id, title: n.title, text: await n.load() })),
  ).catch((e) => {
    cache = undefined;
    throw e;
  }));

function snippet(text: string, q: string): string {
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return "";
  return text.slice(Math.max(0, i - 30), i + 60).replace(/\s+/g, " ");
}

// 搜索面板（Ctrl/⌘ + K）：标题、路径和正文全文
export default function SearchSpotlight() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [docs, setDocs] = useState<Doc[]>();
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (opened) loadDocs().then(setDocs, () => setDocs(undefined));
  }, [opened]);

  const q = query.trim().toLowerCase();
  const list = docs ?? notes.map((n) => ({ id: n.id, title: n.title, text: "" }));
  const inTitle = list.filter((d) => d.id.toLowerCase().includes(q));
  const inText = q ? list.filter((d) => !inTitle.includes(d) && d.text.toLowerCase().includes(q)) : [];
  const results = [...inTitle, ...inText].slice(0, 30);

  return (
    <Spotlight.Root
      query={query}
      onQueryChange={setQuery}
      onSpotlightOpen={() => setOpened(true)}
      scrollable
      maxHeight={420}
    >
      <Spotlight.Search
        leftSection={<IconSearch size={20} stroke={1.5} />}
        placeholder="搜索标题或正文"
      />
      <Spotlight.ActionsList>
        {results.map((d) => (
          <Spotlight.Action
            key={d.id}
            label={d.title}
            description={(q && snippet(d.text, q)) || d.id}
            highlightQuery
            onClick={() => navigate(noteUrl(d.id))}
          />
        ))}
        {results.length === 0 && <Spotlight.Empty>没有找到</Spotlight.Empty>}
      </Spotlight.ActionsList>
    </Spotlight.Root>
  );
}
