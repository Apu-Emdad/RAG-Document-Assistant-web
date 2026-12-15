import { Badge, Button, Card, Group, Loader, Stack, Text } from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconMessageQuestion } from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { getErrorMessage } from '@/shared/api/interceptor';
import type { Chunk } from '@/shared/api/types';
import { ChunkCard } from '@/shared/components/ui/ChunkCard';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { ExampleQuestions } from '@/shared/components/ui/ExampleQuestions';
import { FormTextInput } from '@/shared/components/ui/FormFields';
import { PageHeading } from '@/shared/components/ui/PageHeading';
import { EXAMPLE_ASK_QUESTIONS } from '@/shared/constants/examples';
import { getQueryWords } from '@/shared/utils/format';
import { askApi } from '../api/askApi';
import { askSchema, type AskValues } from '../schemas/ask.schema';

export const AskPage = () => {
  const methods = useForm<AskValues>({
    resolver: zodResolver(askSchema),
    defaultValues: { question: '' },
  });
  const ask = useMutation({ mutationFn: askApi.ask });

  const onSubmit = ({ question }: AskValues) => ask.mutate(question);

  const pickExample = (question: string) => {
    methods.setValue('question', question);
    ask.mutate(question);
  };

  return (
    <Stack gap="lg" maw={800}>
      <PageHeading
        eyebrow="Ask your documents"
        title="What would you like to know?"
        description="The answer is written from your own files, with the sources."
      />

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

      <ExampleQuestions
        questions={EXAMPLE_ASK_QUESTIONS}
        onPick={pickExample}
      />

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

      {ask.isSuccess && <AskResult data={ask.data} question={ask.variables} />}
    </Stack>
  );
};

const AskResult = ({
  data,
  question,
}: {
  data: { answer: string; sources: Chunk[] };
  question: string;
}) => {
  // The API sends no sources when no piece of the documents was close enough.
  const notFound = data.sources.length === 0;

  return (
    <>
      <Card
        withBorder
        radius="md"
        padding="lg"
        style={
          notFound
            ? {
                background: 'var(--app-warn-bg)',
                borderColor: 'var(--app-warn-border)',
              }
            : undefined
        }
      >
        <Group justify="space-between" mb="xs">
          <Text
            fw={600}
            size="sm"
            tt="uppercase"
            c="dimmed"
            ff="var(--app-sans)"
          >
            Answer
          </Text>
          {notFound && (
            <Badge
              variant="transparent"
              style={{ color: 'var(--app-warn-text)' }}
            >
              Not in your documents
            </Badge>
          )}
        </Group>
        <Text fz={17} lh={1.75} style={{ whiteSpace: 'pre-wrap' }}>
          {data.answer}
        </Text>
        {notFound && (
          <Text size="sm" c="dimmed" mt="sm">
            No piece of your documents was close enough, so the model was not
            asked.
          </Text>
        )}
      </Card>

      {!notFound && (
        <Stack gap="sm">
          <Text
            fw={600}
            size="sm"
            tt="uppercase"
            c="dimmed"
            ff="var(--app-sans)"
          >
            Sources
          </Text>
          {data.sources.map((chunk, index) => (
            <ChunkCard
              key={index}
              rank={index + 1}
              chunk={chunk}
              highlight={getQueryWords(question)}
            />
          ))}
        </Stack>
      )}
    </>
  );
};
