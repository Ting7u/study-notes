import { memo, useMemo, useState } from "react";
import { useHighlight } from "@mantine/code-highlight";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import classes from "./CodeBlock.module.css";

// 代码块：上面一条标题栏（语言名 + 复制按钮），下面是代码。
// 这里只用普通元素：一篇笔记可能有几百个代码块，它们不需要在切换深浅色时重新渲染。
function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const highlight = useHighlight();
  // 两套颜色同时生成（见 highlight.ts），colorScheme 传什么都一样
  const { highlightedCode, isHighlighted } = useMemo(
    () => highlight({ code, language: lang, colorScheme: "light" }),
    [highlight, code, lang],
  );
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className={classes.block}>
      <div className={classes.head}>
        <span>{lang}</span>
        <button type="button" className={classes.copy} onClick={copy} aria-label="复制代码">
          {copied ? <IconCheck size={15} /> : <IconCopy size={15} />}
        </button>
      </div>
      <div className={classes.body}>
        {lang !== "text" && (
          <div className={classes.numbers} aria-hidden="true">
            {code
              .split("\n")
              .map((_, i) => i + 1)
              .join("\n")}
          </div>
        )}
        <pre className={classes.pre}>
          {isHighlighted ? (
            <code dangerouslySetInnerHTML={{ __html: highlightedCode }} />
          ) : (
            <code>{code}</code>
          )}
        </pre>
      </div>
    </div>
  );
}

export default memo(CodeBlock);
