import { axios } from '@/shared/api/interceptor';
import type { Chunk, Result } from '@/shared/api/types';

export const searchApi = {
  search: async (question: string) => {
    const res = await axios.post<Result<{ chunks: Chunk[] }>>('/search', {
      question,
    });
    return res.data.data;
  },
};
