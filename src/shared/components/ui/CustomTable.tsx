import {
  Group,
  Pagination,
  Skeleton,
  Table,
  Text,
  UnstyledButton,
} from '@mantine/core';
import {
  IconChevronDown,
  IconChevronUp,
  IconSelector,
} from '@tabler/icons-react';
import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';
import { getErrorMessage } from '@/shared/api/interceptor';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { PageLoader } from './PageLoader';

export interface TableHeader<T> {
  label: string;
  render: (row: T) => ReactNode;
  /** Makes the header a button that sorts by this key. It needs `sort` and `onSort` on the table. */
  sortKey?: string;
}

interface TableSort {
  key: string;
  order: 'asc' | 'desc';
}

interface TablePagination {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

/** Placeholder rows shown while the next page loads. */
const SKELETON_ROWS = 3;

interface Props<T> {
  headers: TableHeader<T>[];
  rows: T[];
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription?: string;
  minWidth?: number;
  maxTableHeight?: CSSProperties['maxHeight'];
  pagination?: TablePagination;
  /** The column the rows are sorted by. The sort itself is done by the caller. */
  sort?: TableSort;
  /** Called with the `sortKey` of the header that was clicked. */
  onSort?: (key: string) => void;
  /** Called when the last row scrolls into view, to load the next page. */
  onReachEnd?: () => void;
  /** Shows skeleton rows under the rows while the next page loads. */
  isLoadingMore?: boolean;
}

/**
 * Shows a loader, the error with a retry button, or an empty state before the rows.
 * Renders pagination under the rows when `pagination` is passed and there is more than one page.
 */
export const CustomTable = <T,>({
  headers,
  rows,
  isPending,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  minWidth = 640,
  maxTableHeight = '65vh',
  pagination,
  sort,
  onSort,
  onReachEnd,
  isLoadingMore = false,
}: Props<T>) => {
  if (isPending) return <PageLoader />;

  if (error) {
    return <ErrorState message={getErrorMessage(error)} onRetry={onRetry} />;
  }

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const totalPages = pagination
    ? Math.ceil(pagination.total / pagination.pageSize)
    : 0;

  return (
    <>
      <Table.ScrollContainer minWidth={minWidth} maxHeight={maxTableHeight}>
        <Table stickyHeader highlightOnHover verticalSpacing="sm">
          <Table.Thead>
            <Table.Tr>
              {headers.map((header, index) => (
                <Table.Th
                  key={index}
                  aria-sort={getAriaSort(header.sortKey, sort)}
                >
                  {header.sortKey && onSort ? (
                    <SortButton
                      label={header.label}
                      order={sort?.key === header.sortKey ? sort.order : null}
                      onClick={() => onSort(header.sortKey as string)}
                    />
                  ) : (
                    header.label
                  )}
                </Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row, rowIndex) => (
              <Table.Tr key={rowIndex}>
                {headers.map((header, index) => (
                  <Table.Td key={index}>{header.render(row)}</Table.Td>
                ))}
              </Table.Tr>
            ))}
            {isLoadingMore &&
              Array.from({ length: SKELETON_ROWS }, (_, rowIndex) => (
                <Table.Tr key={`skeleton-${rowIndex}`}>
                  {headers.map((_header, index) => (
                    <Table.Td key={index}>
                      <Skeleton h={14} radius="xl" />
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))}
          </Table.Tbody>
        </Table>
        {onReachEnd && <EndTrigger onReachEnd={onReachEnd} />}
      </Table.ScrollContainer>

      {pagination && totalPages > 1 && (
        <Group
          justify="space-between"
          px="md"
          py="sm"
          style={{ borderTop: '1px solid var(--mantine-color-default-border)' }}
        >
          <Text size="sm" c="dimmed">
            Page {pagination.page} of {totalPages}
          </Text>
          <Pagination
            value={pagination.page}
            total={totalPages}
            onChange={pagination.onChange}
          />
        </Group>
      )}
    </>
  );
};

/** An empty line after the last row. When it scrolls into view, the next page is asked for. */
const EndTrigger = ({ onReachEnd }: { onReachEnd: () => void }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) onReachEnd();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [onReachEnd]);

  return <div ref={ref} style={{ height: 1 }} />;
};

const getAriaSort = (key: string | undefined, sort: TableSort | undefined) => {
  if (!key || sort?.key !== key) return undefined;
  return sort.order === 'asc' ? 'ascending' : 'descending';
};

/** A header label that sorts when it is clicked. The arrow shows the current order. */
const SortButton = ({
  label,
  order,
  onClick,
}: {
  label: string;
  order: 'asc' | 'desc' | null;
  onClick: () => void;
}) => {
  const Icon =
    order === 'asc'
      ? IconChevronUp
      : order === 'desc'
        ? IconChevronDown
        : IconSelector;

  return (
    <UnstyledButton onClick={onClick} fz="inherit" fw="inherit">
      <Group gap={4} wrap="nowrap">
        {label}
        <Icon
          size={14}
          style={{ opacity: order ? 1 : 0.4 }}
          color={order ? 'var(--app-accent-text)' : undefined}
        />
      </Group>
    </UnstyledButton>
  );
};
