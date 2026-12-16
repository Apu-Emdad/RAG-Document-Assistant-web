import { ActionIcon, Badge, Button, Group, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconTrash } from '@tabler/icons-react';
import { useState } from 'react';
import { formatBytes } from '@/shared/utils/format';

export const UPLOAD_MODAL_ID = 'upload-confirm';

export const getUploadTitle = (count: number): string =>
  `Upload ${count} ${count > 1 ? 'files' : 'file'}?`;

interface Props {
  files: File[];
  /** Names of the saved files, to mark a file that replaces one. */
  savedNames: Set<string>;
  onUpload: (files: File[]) => void;
}

/** The content of the upload dialog. A file can be removed here before the upload. */
export const UploadConfirm = ({
  files: chosenFiles,
  savedNames,
  onUpload,
}: Props) => {
  const [files, setFiles] = useState(chosenFiles);

  // The API keeps only the file name, without a folder, and the letter case counts.
  const replaces = (file: File) =>
    savedNames.has(file.name.replace(/^.*[\\/]/, ''));

  const removeFile = (target: File) => {
    const rest = files.filter((file) => file !== target);
    if (rest.length === 0) {
      modals.close(UPLOAD_MODAL_ID);
      return;
    }
    setFiles(rest);
    modals.updateModal({
      modalId: UPLOAD_MODAL_ID,
      title: getUploadTitle(rest.length),
    });
  };

  const handleUpload = () => {
    modals.close(UPLOAD_MODAL_ID);
    onUpload(files);
  };

  return (
    <Stack gap="xs">
      <Stack gap={0}>
        {files.map((file, index) => (
          <Group
            key={file.name}
            justify="space-between"
            wrap="nowrap"
            py={8}
            style={{
              borderTop:
                index > 0
                  ? '1px solid var(--mantine-color-default-border)'
                  : undefined,
            }}
          >
            <Group gap="xs" wrap="nowrap">
              <Text fw={600} size="sm" ff="var(--app-sans)">
                {file.name}
              </Text>
              <Text size="xs" c="dimmed" ff="var(--app-sans)">
                {formatBytes(file.size)}
              </Text>
            </Group>
            <Group gap="xs" wrap="nowrap">
              {replaces(file) && (
                <Badge
                  variant="transparent"
                  style={{
                    color: 'var(--app-warn-text)',
                    background: 'var(--app-warn-bg)',
                  }}
                >
                  Replaces the saved file
                </Badge>
              )}
              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label={`Remove ${file.name}`}
                title="Remove from this upload"
                onClick={() => removeFile(file)}
              >
                <IconTrash size={16} />
              </ActionIcon>
            </Group>
          </Group>
        ))}
      </Stack>
      {files.some(replaces) && (
        <Text size="sm" c="dimmed">
          The old pieces are used until the new ones are ready.
        </Text>
      )}
      <Group justify="flex-end" mt="sm">
        <Button variant="default" onClick={() => modals.close(UPLOAD_MODAL_ID)}>
          Cancel
        </Button>
        <Button onClick={handleUpload}>Upload</Button>
      </Group>
    </Stack>
  );
};
