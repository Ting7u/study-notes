import { TableOfContents } from "@mantine/core";

// 当前笔记的目录（## ~ ####），滚动时高亮当前章节。正文渲染完成后才挂载。
export default function Toc({ onSelect }: { onSelect?: (node: HTMLElement) => void }) {
  return (
    <TableOfContents
      variant="light"
      size="sm"
      radius="md"
      minDepthToOffset={2}
      depthOffset={14}
      scrollSpyOptions={{ selector: "article :is(h2,h3,h4)", offset: 90 }}
      getControlProps={({ data }) => ({
        onClick: () => {
          const node = data.getNode() as HTMLElement;
          if (onSelect) onSelect(node);
          else node.scrollIntoView({ behavior: "smooth", block: "start" });
        },
        children: data.value,
      })}
    />
  );
}
