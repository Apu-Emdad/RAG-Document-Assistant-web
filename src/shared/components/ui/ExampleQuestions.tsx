import { Anchor, Group } from '@mantine/core';
import classes from './ExampleQuestions.module.css';

interface Props {
  questions: string[];
  onPick: (question: string) => void;
}

/** Questions to try. One click fills the question and sends it. */
export const ExampleQuestions = ({ questions, onPick }: Props) => {
  return (
    <Group gap={0} style={{ columnGap: 18, rowGap: 6 }}>
      {questions.map((question) => (
        <Anchor
          key={question}
          component="button"
          type="button"
          underline="never"
          className={classes.example}
          onClick={() => onPick(question)}
        >
          {question}
        </Anchor>
      ))}
    </Group>
  );
};
