# 学习笔记

用 Markdown 写的学习笔记站。React + TypeScript + Vite + Mantine + Tailwind CSS。

## 本地运行

```bash
npm install
npm run dev      # 预览，改 md 会自动刷新
npm run check    # 检查缺了哪些图片
npm run build    # 打包到 dist/
```

## 添加笔记

把 md 文件（连同文件夹）复制进 `src/content/`，侧栏、首页、搜索会自动更新，不用改代码。

- 文件夹就是分类，可以嵌套任意层。
- 文件名就是标题，按数字顺序排列（`2_xx` 在 `10_xx` 前面）。
- front matter 可以不写。
- 图片放在 `src/content/` 里任意位置都能找到，建议统一放 `attachments/`。图片文件名不要重复。
- 支持 `![[图片.png]]`、`![[图片.png|400]]`、`[[笔记名]]`、`> [!NOTE]`、`$公式$`。
- 暂不支持：嵌入另一篇笔记（`![[笔记]]` 只显示为链接）、Mermaid 图、Dataview 等插件语法。

网站名称在 `src/config.ts` 里改。代码高亮语言在 `src/highlight.ts` 里加。

## 发布到 GitHub Pages

1. 在 GitHub 新建仓库。
2. 在项目目录执行：

   ```bash
   git init -b main
   git add .
   git commit -m "init"
   git remote add origin https://github.com/你的用户名/仓库名.git
   git push -u origin main
   ```

3. 打开仓库 **Settings → Pages**，把 **Source** 选为 **GitHub Actions**。
4. 到 **Actions** 页面等部署完成（如果第一次失败，设置好第 3 步后点 Re-run）。

以后添加笔记只需要 `git add . && git commit -m "notes" && git push`。

> 发布出去的网站任何人都能访问，提交前确认笔记里没有密码、密钥等私人内容。
