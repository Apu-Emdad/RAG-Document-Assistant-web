import { API_URL, axios } from '@/shared/api/interceptor';
import type { Result } from '@/shared/api/types';

export const DOCUMENTS_KEY = ['documents'];

export type DocumentStatus = 'WAITING' | 'PROCESSING' | 'READY' | 'FAILED';

/** One saved file. `chunks` is the number of pieces it was cut into. */
export interface DocumentItem {
  name: string;
  status: DocumentStatus;
  error: string | null;
  chunks: number;
}

/** One message of the live status stream. */
export interface DocumentStatusEvent {
  name: string;
  status: DocumentStatus;
  error?: string | null;
}

export const documentsApi = {
  eventsUrl: `${API_URL}/documents/events`,
  list: async () => {
    const res =
      await axios.get<Result<{ documents: DocumentItem[] }>>('/documents');
    return res.data.data.documents;
  },
  /** The API saves the files and answers 202. The worker reads them after that. */
  upload: async (files: File[]) => {
    const body = new FormData();
    files.forEach((file) => body.append('files', file));
    const res = await axios.post<
      Result<{ documents: { name: string; status: DocumentStatus }[] }>
    >('/documents', body);
    return res.data.data.documents;
  },
  remove: async (name: string) => {
    await axios.delete(`/documents/${encodeURIComponent(name)}`);
  },
};
