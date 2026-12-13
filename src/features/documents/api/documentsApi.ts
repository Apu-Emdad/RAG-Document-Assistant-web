import { axios } from '@/shared/api/interceptor';
import type { Result } from '@/shared/api/types';

/** One saved file, with the number of pieces (chunks) it was cut into. */
export interface DocumentItem {
  name: string;
  chunks: number;
}

export const documentsApi = {
  list: async () => {
    const res =
      await axios.get<Result<{ documents: DocumentItem[] }>>('/documents');
    return res.data.data.documents;
  },
  upload: async (file: File) => {
    const body = new FormData();
    body.append('file', file);
    const res = await axios.post<Result<DocumentItem>>('/documents', body);
    return res.data.data;
  },
  remove: async (name: string) => {
    await axios.delete(`/documents/${encodeURIComponent(name)}`);
  },
};
