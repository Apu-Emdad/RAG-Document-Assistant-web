import { Group, Text } from '@mantine/core';
import { IconFileSearch } from '@tabler/icons-react';

export const APP_NAME = 'Document Assistant';

export const Logo = ({ color }: { color?: string }) => {
  return (
    <Group gap={10} wrap="nowrap">
      <Group
        justify="center"
        w={30}
        h={30}
        style={{
          borderRadius: 8,
          background: 'var(--mantine-primary-color-filled)',
          color: 'var(--mantine-primary-color-contrast)',
        }}
      >
        <IconFileSearch size={17} />
      </Group>
      <Text
        ff="Fraunces, Georgia, serif"
        fw={700}
        fz={16}
        c={color}
        style={{ whiteSpace: 'nowrap' }}
      >
        {APP_NAME}
      </Text>
    </Group>
  );
};
