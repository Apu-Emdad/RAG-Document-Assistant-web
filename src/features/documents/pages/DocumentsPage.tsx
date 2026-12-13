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
import { documentsApi, type DocumentItem } from '../api/documentsApi';
import {
  ACCEPTED_EXTENSIONS,
  documentFileSchema,
  getExtension,
  MAX_FILE_SIZE_MB,
} from '../schemas/document.schema';

const DOCUMENTS_KEY = ['documents'];

export const DocumentsPage = () => {
  const queryClient = useQueryClient();
  const resetFileRef = useRef<() => void>(null);
  const [fileError, setFileError] = useState('');

  const documents = useQuery({
    queryKey: DOCUMENTS_KEY,
    queryFn: documentsApi.list,
  });

  const upload = useMutation({
    mutationFn: documentsApi.upload,
    onSuccess: ({ name, chunks }) => {
      // The list is not refreshed yet, so it still tells if the name was saved before.
      const replaced = documents.data?.some((doc) => doc.name === name);
      queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });
      notifications.show({
        color: 'green',
        title: replaced ? 'Document replaced' : 'Document saved',
        message: `${name}: ${chunks} pieces. Ask and Search can use it now.`,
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

  const handleFile = (file: File | null) => {
    resetFileRef.current?.();
    if (!file) return;

    const checked = documentFileSchema.safeParse(file);
    if (!checked.success) {
      setFileError(checked.error.issues[0].message);
      return;
    }
    setFileError('');
    upload.mutate(file);
  };

  const confirmDelete = (doc: DocumentItem) => {
    modals.openConfirmModal({
      title: 'Delete this document?',
      children: (
        <Text size="sm">
          {doc.name} and its {doc.chunks} pieces will be deleted. Ask and Search
          will stop using it.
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
          Add the files the assistant answers from. Ask and Search use them
          right away.
        </Text>
      </Stack>

      <Card withBorder radius="md" padding="md">
        <Group justify="space-between" wrap="nowrap">
          <div>
            <Text fw={500}>Add a file</Text>
            <Text size="sm" c="dimmed">
              .md, .txt or .pdf. Up to {MAX_FILE_SIZE_MB} MB. A file with the
              same name replaces the old one.
            </Text>
          </div>
          <FileButton
            resetRef={resetFileRef}
            onChange={handleFile}
            accept={ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(',')}
          >
            {(props) => (
              <Button
                {...props}
                leftSection={<IconUpload size={16} />}
                loading={upload.isPending}
              >
                Choose a file
              </Button>
            )}
          </FileButton>
        </Group>
      </Card>

      {fileError && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertTriangle size={18} />}
        >
          {fileError}
        </Alert>
      )}

      {upload.isPending && (
        <Card withBorder radius="md" padding="md">
          <Group gap="sm">
            <Loader size="sm" />
            <Text>
              Saving {upload.variables.name}. A PDF can take a while, please
              wait.
            </Text>
          </Group>
        </Card>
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
            emptyDescription="Choose a file above to start."
            minWidth={420}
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
      <Text ff="monospace" size="sm">
        {doc.name}
      </Text>
    ),
  },
  {
    label: 'Type',
    render: (doc) => (
      <Badge variant="light" tt="uppercase">
        {getExtension(doc.name)}
      </Badge>
    ),
  },
  { label: 'Pieces', render: (doc) => doc.chunks },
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
