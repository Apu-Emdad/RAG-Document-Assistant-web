import { Badge, Stack, Text, Title } from '@mantine/core';

interface Props {
  /** The small tag above the title. */
  eyebrow: string;
  title: string;
  description?: string;
}

export const PageHeading = ({ eyebrow, title, description }: Props) => {
  return (
    <Stack gap={6} align="flex-start">
      <Badge variant="light" size="md">
        {eyebrow}
      </Badge>
      <Title order={1} fz={{ base: 28, sm: 34 }} lh={1.15}>
        {title}
      </Title>
      {description && <Text c="dimmed">{description}</Text>}
    </Stack>
  );
};
