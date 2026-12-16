import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  Card,
  FileButton,
  Group,
  Loader,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconAlertTriangle, IconTrash, IconUpload } from '@tabler/icons-react';
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { getErrorMessage } from '@/shared/api/interceptor';
import {
  CustomTable,
  type TableHeader,
} from '@/shared/components/ui/CustomTable';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageHeading } from '@/shared/components/ui/PageHeading';
import {
  formatBytes,
  formatDateTime,
  formatDuration,
} from '@/shared/utils/format';
import {
  DEFAULT_DOCUMENT_FILTERS,
  DOCUMENTS_KEY,
  documentsApi,
  type DocumentItem,
  type DocumentSortKey,
  type DocumentStatus,
} from '../api/documentsApi';
import { DocumentFilters } from '../components/DocumentFilters';
import {
  getUploadTitle,
  UPLOAD_MODAL_ID,
  UploadConfirm,
} from '../components/UploadConfirm';
import { useDocumentEvents } from '../hooks/useDocumentEvents';
import {
  ACCEPTED_EXTENSIONS,
  documentFileSchema,
  getExtension,
  MAX_FILE_SIZE_MB,
  MAX_FILES,
} from '../schemas/document.schema';

const STATUS_BADGES: Record<DocumentStatus, { label: string; color: string }> =
  {
    WAITING: { label: 'Waiting', color: 'gray' },
    PROCESSING: { label: 'Processing', color: 'blue' },
    READY: { label: 'Ready', color: 'green' },
    FAILED: { label: 'Failed', color: 'red' },
  };

export const DocumentsPage = () => {
  const queryClient = useQueryClient();
  const resetFileRef = useRef<() => void>(null);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [filters, setFilters] = useState(DEFAULT_DOCUMENT_FILTERS);

  useDocumentEvents();

  const documents = useInfiniteQuery({
    queryKey: [...DOCUMENTS_KEY, filters],
    queryFn: ({ pageParam }) => documentsApi.list(pageParam, filters),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page * last.pageSize < last.total ? last.page + 1 : undefined,
    // The old rows stay on screen while a new search or sort loads.
    placeholderData: keepPreviousData,
  });
  const rows = documents.data?.pages.flatMap((page) => page.documents) ?? [];
  const hasFilters = !!(filters.search || filters.type || filters.status);

  const upload = useMutation({
    mutationFn: documentsApi.upload,
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });
      notifications.show({
        color: 'green',
        title: saved.length > 1 ? 'Files received' : 'File received',
        message: `${saved.map((doc) => doc.name).join(', ')}. Being read in the background.`,
      });
    },
  });

  const remove = useMutation({
    mutationFn: documentsApi.remove,
    onSuccess: (_data, name) => {
      queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });
      notifications.show({
        color: 'green',
        message: `Deleted ${name} and its pieces.`,
      });
    },
    onError: (error) => {
      notifications.show({
        color: 'red',
        title: 'Could not delete the file',
        message: getErrorMessage(error),
      });
    },
  });

  /** The first click sorts a column from small to big, and the next click turns it around. */
  const handleSort = (key: string) => {
    setFilters((prev) => ({
      ...prev,
      sortBy: key as DocumentSortKey,
      order: prev.sortBy === key && prev.order === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleFiles = (files: File[]) => {
    resetFileRef.current?.();
    if (files.length === 0) return;

    if (files.length > MAX_FILES) {
      setFileErrors([`You can add up to ${MAX_FILES} files at once.`]);
      return;
    }

    const errors: string[] = [];
    const valid: File[] = [];
    files.forEach((file) => {
      const checked = documentFileSchema.safeParse(file);
      if (checked.success) valid.push(file);
      else errors.push(`${file.name}: ${checked.error.issues[0].message}`);
    });
    setFileErrors(errors);
    if (valid.length === 0) return;

    confirmUpload(valid);
  };

  /** Every upload is confirmed first. The dialog lists the files, and a file can be removed from it. */
  const confirmUpload = (files: File[]) => {
    // Only the loaded pages are checked, so a saved file further down the list is not marked.
    const savedNames = new Set(rows.map((doc) => doc.name));

    modals.open({
      modalId: UPLOAD_MODAL_ID,
      title: getUploadTitle(files.length),
      children: (
        <UploadConfirm
          files={files}
          savedNames={savedNames}
          onUpload={(chosen) => upload.mutate(chosen)}
        />
      ),
    });
  };

  const confirmDelete = (doc: DocumentItem) => {
    modals.openConfirmModal({
      title: 'Delete this document?',
      children: (
        <Text size="sm">
          {doc.name}
          {doc.chunks > 0 && ` and its ${doc.chunks} pieces`} will be deleted.
          Ask and Search will stop using it.
        </Text>
      ),
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: () => remove.mutate(doc.name),
    });
  };

  return (
    <Stack gap="lg" maw={900}>
      <PageHeading
        eyebrow="Your knowledge base"
        title="Documents"
        description="Add the files the assistant answers from. Ask and Search use a file when it is ready."
      />

      <Card withBorder radius="md" padding="md">
        <Group justify="space-between" wrap="nowrap">
          <div>
            <Text fw={500}>Add files</Text>
            <Text size="sm" c="dimmed">
              .md, .txt or .pdf. Up to {MAX_FILE_SIZE_MB} MB each, and{' '}
              {MAX_FILES} files at once. A file with the same name replaces the
              old one, after you confirm.
            </Text>
          </div>
          <FileButton
            multiple
            resetRef={resetFileRef}
            onChange={handleFiles}
            accept={ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(',')}
          >
            {(props) => (
              <Button
                {...props}
                style={{ flexShrink: 0 }}
                leftSection={<IconUpload size={16} />}
                loading={upload.isPending}
              >
                Choose files
              </Button>
            )}
          </FileButton>
        </Group>
      </Card>

      {fileErrors.length > 0 && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertTriangle size={18} />}
          title={
            fileErrors.length > 1
              ? `${fileErrors.length} files were not added`
              : 'A file was not added'
          }
        >
          <Stack gap={2}>
            {fileErrors.map((message) => (
              <Text key={message} size="sm">
                {message}
              </Text>
            ))}
          </Stack>
        </Alert>
      )}

      {upload.isError && (
        <ErrorState
          message={getErrorMessage(upload.error)}
          onRetry={() => upload.mutate(upload.variables)}
        />
      )}

      <Stack gap="sm">
        <Group gap="xs">
          <Text fw={500}>Your documents</Text>
          {documents.data && (
            <Text size="sm" c="dimmed">
              {documents.data.pages[0].total}
            </Text>
          )}
        </Group>
        <DocumentFilters filters={filters} setFilters={setFilters} />
        <Card withBorder radius="md" padding={0}>
          <CustomTable
            headers={getTableHeaders({
              onDelete: confirmDelete,
              deletingName: remove.isPending ? remove.variables : '',
            })}
            rows={rows}
            isPending={documents.isPending}
            error={documents.error}
            onRetry={() => documents.refetch()}
            emptyTitle={hasFilters ? 'No documents match' : 'No documents yet'}
            emptyDescription={
              hasFilters
                ? 'Change the search or the filters.'
                : 'Choose files above to start.'
            }
            sort={
              filters.sortBy && filters.order
                ? { key: filters.sortBy, order: filters.order }
                : undefined
            }
            onSort={handleSort}
            onReachEnd={() => {
              if (documents.hasNextPage && !documents.isFetchingNextPage) {
                documents.fetchNextPage();
              }
            }}
            isLoadingMore={documents.isFetchingNextPage}
            minWidth={480}
          />
        </Card>
      </Stack>
    </Stack>
  );
};

const getTableHeaders = ({
  onDelete,
  deletingName,
}: {
  onDelete: (doc: DocumentItem) => void;
  deletingName: string;
}): TableHeader<DocumentItem>[] => [
  {
    label: 'Name',
    sortKey: 'name',
    render: (doc) => (
      <div>
        <Text fw={600} size="sm" ff="var(--app-sans)">
          {doc.name}
        </Text>
        {doc.status === 'FAILED' && (
          <Text size="xs" c="red">
            {doc.error}
            {doc.chunks > 0 && ' The old pieces are still used.'}
          </Text>
        )}
      </div>
    ),
  },
  {
    label: 'Type',
    sortKey: 'type',
    render: (doc) => (
      <Badge variant="light" color="gray" tt="uppercase">
        {getExtension(doc.name)}
      </Badge>
    ),
  },
  {
    label: 'Size',
    sortKey: 'size',
    render: (doc) => (doc.size != null ? formatBytes(doc.size) : '-'),
  },
  {
    label: 'Uploaded at',
    sortKey: 'uploadedAt',
    render: (doc) => (doc.uploadedAt ? formatDateTime(doc.uploadedAt) : '-'),
  },
  {
    label: 'Ingested at',
    sortKey: 'ingestedAt',
    render: (doc) =>
      doc.ingestedAt ? (
        <div>
          <Text size="sm">{formatDateTime(doc.ingestedAt)}</Text>
          {doc.processingMs != null && (
            <Text size="xs" c="dimmed">
              in {formatDuration(doc.processingMs)}
            </Text>
          )}
        </div>
      ) : (
        '-'
      ),
  },
  {
    label: 'Status',
    sortKey: 'status',
    render: (doc) => {
      const { label, color } = STATUS_BADGES[doc.status];
      return (
        <Badge
          variant="light"
          color={color}
          leftSection={
            doc.status === 'PROCESSING' ? <Loader size={10} /> : undefined
          }
        >
          {label}
        </Badge>
      );
    },
  },
  {
    label: 'Pieces',
    sortKey: 'chunks',
    render: (doc) =>
      doc.status === 'READY'
        ? doc.chunks
        : doc.chunks > 0
          ? `${doc.chunks} old`
          : '-',
  },
  {
    label: '',
    render: (doc) => (
      <ActionIcon
        variant="subtle"
        color="red"
        aria-label={`Delete ${doc.name}`}
        title="Delete"
        loading={deletingName === doc.name}
        onClick={() => onDelete(doc)}
      >
        <IconTrash size={16} />
      </ActionIcon>
    ),
  },
];
