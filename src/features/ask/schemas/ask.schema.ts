import { z } from 'zod';

export const askSchema = z.object({
  question: z.string().trim().min(1, 'Question is required'),
});

export type AskValues = z.infer<typeof askSchema>;
