import { AppShell, Burger } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';

export const AppLayout = () => {
  const [navOpened, { toggle, close }] = useDisclosure();
  const [expanded, { toggle: toggleExpanded }] = useDisclosure(true);

  return (
    <AppShell
      navbar={{
        width: expanded ? 252 : 72,
        breakpoint: 'sm',
        collapsed: { mobile: !navOpened },
      }}
      padding="xl"
      withBorder={false}
      styles={{
        navbar: {
          background: 'var(--app-shell-bg)',
          borderRight: '1px solid var(--mantine-color-default-border)',
        },
      }}
    >
      {/* On phones, close the drawer after a link is picked, not when a parent opens. */}
      <AppShell.Navbar
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) close();
        }}
      >
        <Sidebar
          expanded={expanded}
          onToggleExpanded={toggleExpanded}
          onClose={close}
        />
      </AppShell.Navbar>
      <AppShell.Main>
        <Burger
          opened={navOpened}
          onClick={toggle}
          hiddenFrom="sm"
          size="sm"
          mb="md"
          aria-label="Toggle navigation"
        />
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
};
