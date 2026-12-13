import { Stack, Text, Title } from '@mantine/core';

export const AskPage = () => {
  return (
    <Stack gap="xs">
      <Title order={2}>Ask</Title>
      <Text c="dimmed">Ask a question about your documents.</Text>
    </Stack>
  );
};
