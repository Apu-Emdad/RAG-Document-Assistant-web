import { Button, Card, Group, Loader, Stack, Text, Title } from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconMessageQuestion } from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { getErrorMessage } from '@/shared/api/interceptor';
import { ChunkCard } from '@/shared/components/ui/ChunkCard';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { FormTextInput } from '@/shared/components/ui/FormFields';
import { askApi } from '../api/askApi';
import { askSchema, type AskValues } from '../schemas/ask.schema';

export const AskPage = () => {
  const methods = useForm<AskValues>({
    resolver: zodResolver(askSchema),
    defaultValues: { question: '' },
  });
  const ask = useMutation({ mutationFn: askApi.ask });

  const onSubmit = ({ question }: AskValues) => ask.mutate(question);

  return (
    <Stack gap="lg" maw={800}>
      <Stack gap={4}>
        <Title order={2}>Ask</Title>
        <Text c="dimmed">
          Ask a question. The answer is written from your documents.
        </Text>
      </Stack>

      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <Group align="flex-start" wrap="nowrap">
            <FormTextInput
              name="question"
              placeholder="Example: What is ingest?"
              aria-label="Question"
              style={{ flex: 1 }}
            />
            <Button
              type="submit"
              leftSection={<IconMessageQuestion size={16} />}
              loading={ask.isPending}
            >
              Ask
            </Button>
          </Group>
        </form>
      </FormProvider>

      {ask.isPending && (
        <Card withBorder radius="md" padding="md">
          <Group gap="sm">
            <Loader size="sm" />
            <Text>
              Writing the answer. This can take up to a minute, please wait.
            </Text>
          </Group>
        </Card>
      )}

      {ask.isError && (
        <ErrorState
          message={getErrorMessage(ask.error)}
          onRetry={() => ask.mutate(ask.variables)}
        />
      )}

      {ask.isSuccess && (
        <>
          <Card withBorder radius="md" padding="md">
            <Text fw={500} mb="xs">
              Answer
            </Text>
            <Text style={{ whiteSpace: 'pre-wrap' }}>{ask.data.answer}</Text>
          </Card>

          <Stack gap="sm">
            <Text fw={500}>Sources</Text>
            {ask.data.sources.map((chunk, index) => (
              <ChunkCard key={index} rank={index + 1} chunk={chunk} />
            ))}
          </Stack>
        </>
      )}
    </Stack>
  );
};
