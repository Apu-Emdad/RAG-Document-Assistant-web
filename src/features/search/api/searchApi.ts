import { axios } from '@/shared/api/interceptor';
import type { Result } from '@/shared/api/types';
import type { Chunk } from '../types';

export const searchApi = {
  search: async (question: string) => {
    const res = await axios.post<Result<{ chunks: Chunk[] }>>('/search', {
      question,
    });
    return res.data.data;
  },
};
