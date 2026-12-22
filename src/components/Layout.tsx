import { useEffect } from "react";
import { flushSync } from "react-dom";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  ActionIcon,
  AppShell,
  Button,
  Drawer,
  Group,
  Kbd,
  ScrollArea,
  Text,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { spotlight } from "@mantine/spotlight";
import {
  IconArrowUp,
  IconFolders,
  IconListDetails,
  IconMoon,
  IconSearch,
  IconSun,
} from "@tabler/icons-react";
import SearchSpotlight from "./SearchSpotlight";
import SideTree from "./SideTree";
import Toc from "./Toc";
import { SITE_TITLE } from "../config";
import classes from "./Layout.module.css";

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

export default function Layout() {
  const [navOpened, nav] = useDisclosure(false);
  const [tocOpened, toc] = useDisclosure(false);
  const { setColorScheme } = useMantineColorScheme();
  const scheme = useComputedColorScheme("light", { getInitialValueInEffect: true });
  const { pathname } = useLocation();
  const onNote = pathname.startsWith("/note/");

  useEffect(() => {
    window.scrollTo(0, 0);
    nav.close();
    toc.close();
  }, [pathname]);

  function toggleScheme() {
    const next = scheme === "light" ? "dark" : "light";
    const apply = () => {
      flushSync(() => setColorScheme(next));
      document.documentElement.setAttribute("data-mantine-color-scheme", next);
    };
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  }

  // 抽屉关闭后页面才能滚动，所以稍等一下再跳转
  const jump = (node: HTMLElement) => {
    toc.close();
    setTimeout(() => node.scrollIntoView({ block: "start" }), 250);
  };

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={{ width: 280, breakpoint: "sm", collapsed: { mobile: true } }}
      padding="md"
    >
      <AppShell.Header className={classes.header}>
        <Group h="100%" px="md" wrap="nowrap" gap="md">
          <Group style={{ flex: 1 }} wrap="nowrap">
            <Link to="/" className={classes.brand}>
              {SITE_TITLE}
            </Link>
          </Group>
          <Button
            visibleFrom="sm"
            variant="default"
            radius="xl"
            justify="space-between"
            leftSection={<IconSearch size={16} />}
            rightSection={<Kbd size="xs">{isMac ? "⌘ K" : "Ctrl K"}</Kbd>}
            w={340}
            onClick={spotlight.open}
          >
            <Text size="sm" c="dimmed" component="span">
              搜索笔记
            </Text>
          </Button>
          <Group style={{ flex: 1 }} justify="flex-end" wrap="nowrap">
            <ActionIcon
              variant="subtle"
              color="gray"
              size="lg"
              radius="xl"
              aria-label="切换深色模式"
              onClick={toggleScheme}
            >
              {scheme === "dark" ? <IconSun size={20} /> : <IconMoon size={20} />}
            </ActionIcon>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="xs" className={classes.navbar}>
        <AppShell.Section grow component={ScrollArea}>
          <SideTree />
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
        <div className="mx-auto max-w-6xl md:py-4">
          <Outlet />
        </div>
      </AppShell.Main>

      {/* 手机：底部操作栏，单手够得着 */}
      <nav className={classes.tabbar}>
        <UnstyledButton className={classes.tab} onClick={nav.open}>
          <IconFolders size={21} />
          目录
        </UnstyledButton>
        <UnstyledButton className={classes.tab} onClick={spotlight.open}>
          <IconSearch size={21} />
          搜索
        </UnstyledButton>
        {onNote && (
          <UnstyledButton className={classes.tab} onClick={toc.open}>
            <IconListDetails size={21} />
            本页
          </UnstyledButton>
        )}
        <UnstyledButton
          className={classes.tab}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <IconArrowUp size={21} />
          顶部
        </UnstyledButton>
      </nav>

      <Drawer opened={navOpened} onClose={nav.close} title="全部笔记" size="85%" padding="sm">
        <SideTree onNavigate={nav.close} />
      </Drawer>
      <Drawer
        opened={tocOpened}
        onClose={toc.close}
        title="本页内容"
        position="bottom"
        size="70%"
        radius="lg"
        returnFocus={false}
      >
        <Toc onSelect={jump} />
      </Drawer>

      <SearchSpotlight />
    </AppShell>
  );
}
