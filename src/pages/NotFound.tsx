import { Link } from "react-router-dom";
import { Button, Stack, Text, Title } from "@mantine/core";

export default function NotFound() {
  return (
    <Stack gap="md" align="flex-start">
      <Title order={1}>页面不存在</Title>
      <Text c="dimmed">没有找到这篇笔记，可能被改名或移动了。</Text>
      <Button component={Link} to="/" variant="light">
        回到首页
      </Button>
    </Stack>
  );
}
