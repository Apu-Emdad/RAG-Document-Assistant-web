import { Button, Group, Skeleton, Stack } from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconSearch } from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { getErrorMessage } from '@/shared/api/interceptor';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { ExampleQuestions } from '@/shared/components/ui/ExampleQuestions';
import { FormTextInput } from '@/shared/components/ui/FormFields';
import { PageHeading } from '@/shared/components/ui/PageHeading';
import { EXAMPLE_SEARCH_QUESTIONS } from '@/shared/constants/examples';
import { getQueryWords } from '@/shared/utils/format';
import { searchApi } from '../api/searchApi';
import { ChunkCard } from '@/shared/components/ui/ChunkCard';
import { searchSchema, type SearchValues } from '../schemas/search.schema';

const CHUNK_COUNT = 4;

export const SearchPage = () => {
  const methods = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { question: '' },
  });
  const search = useMutation({ mutationFn: searchApi.search });

  const onSubmit = ({ question }: SearchValues) => search.mutate(question);

  const pickExample = (question: string) => {
    methods.setValue('question', question);
    search.mutate(question);
  };

  return (
    <Stack gap="lg" maw={800}>
      <PageHeading
        eyebrow="Search without an answer"
        title="Find the right pieces"
        description={`See the ${CHUNK_COUNT} pieces of your documents that match your question best. No answer is written.`}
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
              leftSection={<IconSearch size={16} />}
              loading={search.isPending}
            >
              Search
            </Button>
          </Group>
        </form>
      </FormProvider>

      <ExampleQuestions
        questions={EXAMPLE_SEARCH_QUESTIONS}
        onPick={pickExample}
      />

      {search.isPending && (
        <Stack gap="sm">
          {Array.from({ length: CHUNK_COUNT }, (_, i) => (
            <Skeleton key={i} h={96} radius="md" />
          ))}
        </Stack>
      )}

      {search.isError && (
        <ErrorState
          message={getErrorMessage(search.error)}
          onRetry={() => search.mutate(search.variables)}
        />
      )}

      {search.isSuccess && (
        <Stack gap="sm">
          {search.data.chunks.map((chunk, index) => (
            <ChunkCard
              key={index}
              rank={index + 1}
              chunk={chunk}
              highlight={getQueryWords(search.variables)}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
};
