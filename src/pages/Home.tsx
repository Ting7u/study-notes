import { useEffect } from "react";
import { Link } from "react-router-dom";
import { SITE_DESC, SITE_TITLE } from "../config";
import { displayTitle, notes, noteUrl, tree } from "../notes";
import type { Folder, Note } from "../notes";

const allNotes = (f: Folder): Note[] => [...f.folders.flatMap(allNotes), ...f.notes];

// 首页就是一本笔记的总目录：按分类列出每一篇
function Section({ name, list }: { name: string; list: Note[] }) {
  return (
    <section className="grid gap-2 border-0 border-t border-solid border-(--line) py-6 md:grid-cols-[14rem_1fr]">
      <div>
        <h2 className="m-0 text-lg font-bold text-(--accent)">{name}</h2>
        <div className="text-sm text-(--muted)">{list.length} 篇</div>
      </div>
      <ul className="m-0 list-none p-0">
        {list.map((n) => (
          <li key={n.id}>
            <Link
              to={noteUrl(n.id)}
              className="block rounded-lg px-3 py-2.5 text-(--ink) no-underline transition-colors hover:bg-(--accent-soft) hover:text-(--accent)"
            >
              {displayTitle(n.title)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  useEffect(() => {
    document.title = SITE_TITLE;
  }, []);

  return (
    <div className="page-in mx-auto max-w-4xl">
      <h1 className="mt-4 mb-2 text-3xl font-extrabold text-(--ink-strong) md:text-5xl">
        {SITE_TITLE}
      </h1>
      <p className="mt-0 mb-8 text-(--muted)">
        {SITE_DESC} 共 {notes.length} 篇。
      </p>
      {tree.folders.map((f) => (
        <Section key={f.path} name={f.name} list={allNotes(f)} />
      ))}
      {tree.notes.length > 0 && <Section name="未分类" list={tree.notes} />}
    </div>
  );
}
