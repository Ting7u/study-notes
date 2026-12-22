import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { MantineProvider, createTheme } from "@mantine/core";
import { CodeHighlightAdapterProvider } from "@mantine/code-highlight";
import "@mantine/core/styles.layer.css";

import "@mantine/spotlight/styles.layer.css";
import "katex/dist/katex.min.css";
import "./index.css";
import App from "./App";
import { highlightAdapter } from "./highlight";

const fontFamily =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';

const theme = createTheme({
  primaryColor: "blue",
  fontFamily: fontFamily,
  headings: { fontFamily: fontFamily },
});

// HashRouter：纯静态部署（GitHub Pages 等）不需要服务器重写规则
// defaultColorScheme="auto"：跟随系统深浅色，用户手动切换后会被记住
createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <CodeHighlightAdapterProvider adapter={highlightAdapter}>
        <HashRouter>
          <App />
        </HashRouter>
      </CodeHighlightAdapterProvider>
    </MantineProvider>
  </StrictMode>,
);
