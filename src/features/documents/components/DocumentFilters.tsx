import { Button, Group, Select, TextInput } from '@mantine/core';
import { useDebouncedCallback } from '@mantine/hooks';
import { IconRefresh, IconSearch } from '@tabler/icons-react';
import { type Dispatch, type SetStateAction, useState } from 'react';
import {
  DEFAULT_DOCUMENT_FILTERS,
  type DocumentListFilters,
} from '../api/documentsApi';
import { ACCEPTED_EXTENSIONS } from '../schemas/document.schema';

/** How long to wait after the last key before the list is searched. */
const SEARCH_DELAY_MS = 400;

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  ...ACCEPTED_EXTENSIONS.map((ext) => ({
    value: ext,
    label: ext.toUpperCase(),
  })),
];

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'WAITING', label: 'Waiting' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'READY', label: 'Ready' },
  { value: 'FAILED', label: 'Failed' },
];

interface Props {
  filters: DocumentListFilters;
  setFilters: Dispatch<SetStateAction<DocumentListFilters>>;
}

/** The search box and the type and status filters of the documents list. */
export const DocumentFilters = ({ filters, setFilters }: Props) => {
  // What is typed shows at once. The list is searched a moment after the last key.
  const [searchText, setSearchText] = useState(filters.search);

  const applySearch = useDebouncedCallback((value: string) => {
    setFilters((prev) => ({ ...prev, search: value.trim() }));
  }, SEARCH_DELAY_MS);

  const handleSearch = (value: string) => {
    setSearchText(value);
    applySearch(value);
  };

  const handleRefresh = () => {
    setSearchText('');
    setFilters(DEFAULT_DOCUMENT_FILTERS);
  };

  return (
    <Group gap="xs" wrap="wrap">
      <TextInput
        flex={1}
        miw={180}
        placeholder="Search by name"
        aria-label="Search by name"
        leftSection={<IconSearch size={16} />}
        value={searchText}
        onChange={(event) => handleSearch(event.currentTarget.value)}
      />
      <Select
        w={140}
        aria-label="Type"
        data={TYPE_OPTIONS}
        value={filters.type}
        allowDeselect={false}
        onChange={(value) =>
          setFilters((prev) => ({ ...prev, type: value ?? '' }))
        }
      />
      <Select
        w={150}
        aria-label="Status"
        data={STATUS_OPTIONS}
        value={filters.status}
        allowDeselect={false}
        onChange={(value) =>
          setFilters((prev) => ({ ...prev, status: value ?? '' }))
        }
      />
      <Button
        variant="default"
        leftSection={<IconRefresh size={16} />}
        onClick={handleRefresh}
      >
        Refresh
      </Button>
    </Group>
  );
};
