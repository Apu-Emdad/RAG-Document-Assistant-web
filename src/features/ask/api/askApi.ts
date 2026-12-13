import { axios } from '@/shared/api/interceptor';
import type { Chunk, Result } from '@/shared/api/types';

export const askApi = {
  ask: async (question: string) => {
    const res = await axios.post<Result<{ answer: string; sources: Chunk[] }>>(
      '/ask',
      { question },
    );
    return res.data.data;
  },
};
