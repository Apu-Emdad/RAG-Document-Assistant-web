import { Box, Burger, Group } from '@mantine/core';
import { ColorSchemeToggle } from '../ui/ColorSchemeToggle';
import { Logo } from '../ui/Logo';

interface Props {
  navOpened: boolean;
  onToggleNav: () => void;
}

export const Header = ({ navOpened, onToggleNav }: Props) => {
  return (
    <Group h="100%" px="md" justify="space-between" wrap="nowrap">
      <Group gap="sm">
        <Burger
          opened={navOpened}
          onClick={onToggleNav}
          hiddenFrom="sm"
          size="sm"
          aria-label="Toggle navigation"
        />
        <Box hiddenFrom="sm">
          <Logo />
        </Box>
      </Group>
      <ColorSchemeToggle />
    </Group>
  );
};
