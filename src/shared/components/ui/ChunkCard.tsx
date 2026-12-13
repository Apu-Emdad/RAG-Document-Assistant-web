import { Badge, Card, Group, Text } from '@mantine/core';
import type { Chunk } from '@/shared/api/types';

interface Props {
  rank: number;
  chunk: Chunk;
}

export const ChunkCard = ({ rank, chunk }: Props) => {
  return (
    <Card withBorder radius="md" padding="md">
      <Group gap="xs" mb="xs">
        <Badge variant="light" circle>
          {rank}
        </Badge>
        <Badge variant="outline" ff="monospace" tt="none">
          {chunk.source}
        </Badge>
      </Group>
      <Text size="sm">{chunk.content}</Text>
    </Card>
  );
};
