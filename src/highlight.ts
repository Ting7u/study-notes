import { stripShikiCodeBlocks } from "@mantine/code-highlight";
import type { CodeHighlightAdapter } from "@mantine/code-highlight";

// 要支持新语言：在 langs 里加一行即可
async function loadShiki() {
  const { createHighlighterCore } = await import("shiki/core");
  const { createJavaScriptRegexEngine } = await import("shiki/engine/javascript");
  return createHighlighterCore({
    langs: [
      import("shiki/langs/c.mjs"),
      import("shiki/langs/cpp.mjs"),
      import("shiki/langs/bash.mjs"),
      import("shiki/langs/bat.mjs"),
      import("shiki/langs/powershell.mjs"),
      import("shiki/langs/asm.mjs"),
      import("shiki/langs/make.mjs"),
      import("shiki/langs/cmake.mjs"),
      import("shiki/langs/python.mjs"),
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/docker.mjs"),
      import("shiki/langs/nginx.mjs"),
      import("shiki/langs/yaml.mjs"),
      import("shiki/langs/ini.mjs"),
    ],
    themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
}

type Highlighter = Awaited<ReturnType<typeof loadShiki>>;

// 一次高亮同时生成浅色和深色两套颜色（CSS 变量），并缓存结果。
// 这样切换深浅色只是换 CSS，不用把页面上所有代码重新高亮一遍。
const cache = new Map<string, string>();

export const highlightAdapter: CodeHighlightAdapter = {
  loadContext: loadShiki,
  getHighlighter: (ctx: Highlighter | null) => {
    return ({ code, language }) => {
      if (!ctx || !language || language === "text") {
        return { highlightedCode: code, isHighlighted: false };
      }
      const key = language + "\n" + code;
      let html = cache.get(key);
      if (html === undefined) {
        html = stripShikiCodeBlocks(
          ctx.codeToHtml(code, {
            lang: language,
            themes: { light: "github-light", dark: "github-dark" },
            defaultColor: false,
          }),
        );
        cache.set(key, html);
      }
      return { highlightedCode: html, isHighlighted: true };
    };
  },
};

const known = new Set(
  "c cpp c++ bash sh shell zsh bat cmd powershell ps1 asm make makefile cmake python py javascript js typescript ts json sql docker dockerfile nginx yaml yml ini".split(
    " ",
  ),
);

/** 不认识的语言按纯文本显示 */
export function normalizeLang(lang: string): string {
  const l = lang.toLowerCase();
  if (l === "nasm") return "asm";
  return known.has(l) ? l : "text";
}
