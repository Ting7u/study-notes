import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Alert, Anchor, Breadcrumbs, Text, Title } from "@mantine/core";
import Markdown from "../components/Markdown";
import Toc from "../components/Toc";
import { displayTitle, findNote, noteUrl, notes, parseNote, resolveNote } from "../notes";
import type { Note } from "../notes";
import NotFound from "./NotFound";

function NoteView({ note }: { note: Note }) {
  const [raw, setRaw] = useState<string>();
  const [failed, setFailed] = useState(false);
  const heading = useSearchParams()[0].get("h");

  useEffect(() => {
    note.load().then(setRaw, () => setFailed(true));
    document.title = displayTitle(note.title);
  }, [note]);

  useEffect(() => {
    if (raw === undefined || !heading) return;
    const all = document.querySelectorAll("article :is(h1,h2,h3,h4,h5,h6)");
    [...all].find((h) => h.textContent === heading || h.id === heading)?.scrollIntoView();
  }, [raw, heading]);

  if (failed) return <Text>加载失败，请刷新页面重试。</Text>;
  if (raw === undefined) return null;

  const { body, meta, error } = parseNote(raw);
  const i = notes.indexOf(note);
  const prev = notes[i - 1]?.folders.join("/") === note.folders.join("/") ? notes[i - 1] : undefined;
  const next = notes[i + 1]?.folders.join("/") === note.folders.join("/") ? notes[i + 1] : undefined;

  return (
    <div className="page-in flex items-start justify-center gap-10">
      <article className="max-w-3xl min-w-0 flex-1">
        <Breadcrumbs>
          <Anchor component={Link} to="/" size="sm">
            首页
          </Anchor>
          {note.folders.map((f, n) => (
            <Text key={n} size="sm">
              {f}
            </Text>
          ))}
        </Breadcrumbs>
        <Title order={1} mt="md" className="text-2xl leading-snug md:text-4xl">
          {displayTitle(note.title)}
        </Title>
        {meta.summary && <Text c="dimmed">{meta.summary}</Text>}
        {error && (
          <Alert color="orange" mt="md">
            {error}
          </Alert>
        )}

        <Markdown source={body} note={note} />

        {Array.isArray(meta.seeAlso) && (
          <Text mt="lg" size="sm">
            相关笔记：
            {meta.seeAlso.map((name) => {
              const target = resolveNote(String(name), note);
              return target ? (
                <Anchor key={name} component={Link} to={noteUrl(target.id)} mr="sm" size="sm">
                  {name}
                </Anchor>
              ) : (
                <span key={name} className="mr-3 opacity-60">
                  {name}
                </span>
              );
            })}
          </Text>
        )}

        <nav className="mt-12 grid gap-3 sm:grid-cols-2">
          {prev && (
            <Link to={noteUrl(prev.id)} className="rounded-xl border border-solid border-(--line) px-4 py-3 text-(--ink) no-underline transition-colors hover:border-(--accent)">
              <span className="block text-xs text-(--muted)">上一篇</span>
              {displayTitle(prev.title)}
            </Link>
          )}
          {next && (
            <Link to={noteUrl(next.id)} className="rounded-xl border border-solid border-(--line) px-4 py-3 text-(--ink) no-underline transition-colors hover:border-(--accent) sm:col-start-2 sm:text-right">
              <span className="block text-xs text-(--muted)">下一篇</span>
              {displayTitle(next.title)}
            </Link>
          )}
        </nav>
      </article>
      <aside className="sticky top-20 hidden max-h-[calc(100vh-6rem)] w-60 shrink-0 overflow-y-auto lg:block">
        <Toc />
      </aside>
    </div>
  );
}

export default function NotePage() {
  const note = findNote(useParams()["*"] ?? "");
  // key：切换笔记时重新挂载，避免显示上一篇的内容
  return note ? <NoteView key={note.id} note={note} /> : <NotFound />;
}
