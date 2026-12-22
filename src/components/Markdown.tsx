import type { ReactElement, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import { Anchor, Typography } from "@mantine/core";
import CodeBlock from "./CodeBlock";
import { noteUrl, resolveImage, resolveNote } from "../notes";
import type { Note } from "../notes";
import remarkObsidian from "../markdown/obsidian";
import { normalizeLang } from "../highlight";
import classes from "./Markdown.module.css";

interface CodeElementProps {
  className?: string;
  children?: ReactNode;
}

const isExternal = (s: string) => /^([a-z][a-z\d+.-]*:|\/\/)/i.test(s);

export default function Markdown({ source, note }: { source: string; note: Note }) {
  const navigate = useNavigate();

  // 页内跳转：网站用的是 HashRouter，不能直接用 #锚点
  const scrollTo = (heading: string) => {
    const all = document.querySelectorAll("article h1,article h2,article h3,article h4,article h5,article h6");
    const target = [...all].find((h) => h.id === heading || h.textContent === heading);
    target?.scrollIntoView({ behavior: "smooth" });
  };

  const components: Components = {
    pre({ children }) {
      const el = children as ReactElement<CodeElementProps>;
      const lang = normalizeLang(/language-(\S+)/.exec(el.props.className ?? "")?.[1] ?? "text");
      const code = String(el.props.children ?? "").replace(/\n$/, "");
      return <CodeBlock code={code} lang={lang} />;
    },
    a({ href = "", children }) {
      let url = href;
      if (url.startsWith("wiki:")) {
        const [name, heading] = decodeURIComponent(url.slice(5)).split("#");
        const target = name ? resolveNote(name, note) : note;
        if (!target) return <span title="还没有这篇笔记">{children}</span>;
        if (!name) url = "#" + encodeURIComponent(heading);
        else return <Anchor component={Link} to={noteUrl(target.id, heading)}>{children}</Anchor>;
      }
      if (url.startsWith("#")) {
        return (
          <Anchor component="button" type="button" onClick={() => scrollTo(decodeURIComponent(url.slice(1)))}>
            {children}
          </Anchor>
        );
      }
      if (!isExternal(url)) {
        const [path, heading] = url.split("#");
        const target = resolveNote(path, note);
        if (target) {
          return (
            <Anchor onClick={() => navigate(noteUrl(target.id, heading && decodeURIComponent(heading)))}>
              {children}
            </Anchor>
          );
        }
      }
      return (
        <Anchor href={url} target="_blank" rel="noopener noreferrer">
          {children}
        </Anchor>
      );
    },
    img({ src, alt, width }) {
      if (typeof src !== "string") return null;
      const url = isExternal(src) ? src : resolveImage(src, note);
      if (!url) {
        return (
          <span className="my-2 block rounded-md border border-dashed border-red-400 px-3 py-2 text-sm text-red-500">
            图片缺失：{decodeURI(src)}
          </span>
        );
      }
      return (
        <span className="my-4 block">
          <Zoom>
            <img
              src={url}
              alt={alt ?? ""}
              width={width}
              loading="lazy"
              className="block h-auto max-w-full rounded-md"
            />
          </Zoom>
          {alt && <span className="mt-1 block text-center text-sm opacity-60">{alt}</span>}
        </span>
      );
    },
  };

  return (
    <Typography className={classes.md}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath, remarkObsidian, remarkBreaks]}
        rehypePlugins={[rehypeSlug, rehypeKatex]}
        urlTransform={(url) => (url.startsWith("wiki:") ? url : defaultUrlTransform(url))}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </Typography>
  );
}
