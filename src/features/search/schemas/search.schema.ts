import { z } from 'zod';

export const searchSchema = z.object({
  question: z.string().trim().min(1, 'Question is required'),
});

export type SearchValues = z.infer<typeof searchSchema>;
