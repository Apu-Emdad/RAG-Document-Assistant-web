import { Badge, Card, Group, Highlight, Text } from '@mantine/core';
import type { Chunk } from '@/shared/api/types';

interface Props {
  rank: number;
  chunk: Chunk;
  /** Words to mark in the text, e.g. the words of the question. */
  highlight?: string[];
}

export const ChunkCard = ({ rank, chunk, highlight = [] }: Props) => {
  return (
    <Card
      withBorder
      radius="md"
      padding="md"
      style={{
        borderLeft: '3px solid var(--mantine-primary-color-filled)',
      }}
    >
      <Group gap="xs" mb="xs">
        <Badge variant="light" circle>
          {rank}
        </Badge>
        <Text
          fw={600}
          size="sm"
          c="var(--app-accent-text)"
          ff="var(--app-sans)"
        >
          {chunk.source}
        </Text>
      </Group>
      <Highlight highlight={highlight} size="sm" color="brand.2">
        {chunk.content}
      </Highlight>
    </Card>
  );
};
