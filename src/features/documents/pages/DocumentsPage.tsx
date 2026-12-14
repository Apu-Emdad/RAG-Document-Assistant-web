import {
  Alert,
  Badge,
  Button,
  Card,
  FileButton,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconAlertTriangle, IconTrash, IconUpload } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { getErrorMessage } from '@/shared/api/interceptor';
import {
  CustomTable,
  type TableHeader,
} from '@/shared/components/ui/CustomTable';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import {
  DOCUMENTS_KEY,
  documentsApi,
  type DocumentItem,
  type DocumentStatus,
} from '../api/documentsApi';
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

  useDocumentEvents();

  const documents = useQuery({
    queryKey: DOCUMENTS_KEY,
    queryFn: documentsApi.list,
  });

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

    // The API keeps only the file name, without a folder, and the letter case counts.
    const savedNames = new Set(documents.data?.map((doc) => doc.name));
    const replaced = valid.filter((file) =>
      savedNames.has(file.name.replace(/^.*[\\/]/, '')),
    );
    if (replaced.length === 0) return upload.mutate(valid);

    confirmReplace(replaced, valid);
  };

  const confirmReplace = (replaced: File[], files: File[]) => {
    const others = files.length - replaced.length;
    modals.openConfirmModal({
      title:
        replaced.length > 1 ? 'Replace these files?' : 'Replace this file?',
      children: (
        <Stack gap="xs">
          <Text size="sm">
            {replaced.length > 1 ? 'These files are' : 'This file is'} already
            in the list:
          </Text>
          <Stack gap={0}>
            {replaced.map((file) => (
              <Text key={file.name} size="sm" ff="monospace">
                {file.name}
              </Text>
            ))}
          </Stack>
          <Text size="sm" c="dimmed">
            The old pieces are used until the new ones are ready.
            {others > 0 &&
              ` Replace also adds the other ${others} ${others > 1 ? 'files' : 'file'}.`}
          </Text>
        </Stack>
      ),
      labels: { confirm: 'Replace', cancel: 'Cancel' },
      onConfirm: () => upload.mutate(files),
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
    <Stack gap="lg" maw={800}>
      <Stack gap={4}>
        <Title order={2}>Documents</Title>
        <Text c="dimmed">
          Add the files the assistant answers from. Ask and Search use a file
          when it is ready.
        </Text>
      </Stack>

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
        <Text fw={500}>Your documents</Text>
        <Card withBorder radius="md" padding={0}>
          <CustomTable
            headers={getTableHeaders({
              onDelete: confirmDelete,
              deletingName: remove.isPending ? remove.variables : '',
            })}
            rows={documents.data ?? []}
            isPending={documents.isPending}
            error={documents.error}
            onRetry={() => documents.refetch()}
            emptyTitle="No documents yet"
            emptyDescription="Choose files above to start."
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
    render: (doc) => (
      <div>
        <Text ff="monospace" size="sm">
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
    render: (doc) => (
      <Badge variant="light" color="gray" tt="uppercase">
        {getExtension(doc.name)}
      </Badge>
    ),
  },
  {
    label: 'Status',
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
      <Button
        variant="default"
        color="red"
        size="compact-sm"
        leftSection={<IconTrash size={14} />}
        loading={deletingName === doc.name}
        onClick={() => onDelete(doc)}
      >
        Delete
      </Button>
    ),
  },
];
