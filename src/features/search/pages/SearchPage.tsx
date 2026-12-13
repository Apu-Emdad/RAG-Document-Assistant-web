import { Stack, Text, Title } from '@mantine/core';

export const SearchPage = () => {
  return (
    <Stack gap="xs">
      <Title order={2}>Search</Title>
      <Text c="dimmed">
        Find the parts of your documents that match your words.
      </Text>
    </Stack>
  );
};
