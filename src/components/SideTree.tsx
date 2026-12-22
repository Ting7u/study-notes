import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { NavLink } from "@mantine/core";
import { IconFileText, IconFolder, IconFolderOpen } from "@tabler/icons-react";
import { displayTitle, noteUrl, tree } from "../notes";
import type { Folder, Note } from "../notes";

interface Props {
  onNavigate?: () => void; // 手机端点击后关闭侧栏
}

function NoteItem({ note, current, onNavigate }: Props & { note: Note; current: string }) {
  return (
    <NavLink
      component={Link}
      to={noteUrl(note.id)}
      label={displayTitle(note.title)}
      variant="light"
      className="rounded-lg"
      py={8}
      leftSection={<IconFileText size={16} />}
      active={current === note.id}
      onClick={onNavigate}
    />
  );
}

function FolderItem({ folder, current, onNavigate }: Props & { folder: Folder; current: string }) {
  const containsCurrent = current.startsWith(folder.path + "/");
  // null 表示用户没手动操作过：包含当前笔记就展开
  const [manual, setManual] = useState<boolean | null>(null);
  const opened = manual ?? containsCurrent;

  return (
    <NavLink
      component="button"
      label={folder.name}
      fw={600}
      py={8}
      className="rounded-lg"
      leftSection={opened ? <IconFolderOpen size={18} /> : <IconFolder size={18} />}
      opened={opened}
      onChange={setManual}
      childrenOffset={16}
    >
      {folder.folders.map((f) => (
        <FolderItem key={f.path} folder={f} current={current} onNavigate={onNavigate} />
      ))}
      {folder.notes.map((n) => (
        <NoteItem key={n.id} note={n} current={current} onNavigate={onNavigate} />
      ))}
    </NavLink>
  );
}

export default function SideTree({ onNavigate }: Props) {
  // Layout 不在 note/* 路由内部，这里从匹配到的子路由参数里取当前笔记
  const current = useParams()["*"] ?? "";

  return (
    <>
      {tree.folders.map((f) => (
        <FolderItem key={f.path} folder={f} current={current} onNavigate={onNavigate} />
      ))}
      {tree.notes.map((n) => (
        <NoteItem key={n.id} note={n} current={current} onNavigate={onNavigate} />
      ))}
    </>
  );
}
