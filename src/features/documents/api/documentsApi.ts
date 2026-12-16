import { API_URL, axios } from '@/shared/api/interceptor';
import type { Result } from '@/shared/api/types';

export const DOCUMENTS_KEY = ['documents'];

/** Files loaded per page. The next page loads when the list is scrolled to the end. */
export const DOCUMENTS_PAGE_SIZE = 20;

export type DocumentStatus = 'WAITING' | 'PROCESSING' | 'READY' | 'FAILED';

/** One saved file. `chunks` is the number of pieces it was cut into. */
export interface DocumentItem {
  name: string;
  status: DocumentStatus;
  error: string | null;
  chunks: number;
  /** Size of the file in bytes. It is null for files that came from `yarn ingest`. */
  size: number | null;
  /** When the file was uploaded (ISO time). It is null for files that only have chunks. */
  uploadedAt: string | null;
}

/** One page of the list, with the total number of files. */
export interface DocumentsPage {
  documents: DocumentItem[];
  total: number;
  page: number;
  pageSize: number;
}

/** One message of the live status stream. */
export interface DocumentStatusEvent {
  name: string;
  status: DocumentStatus;
  error?: string | null;
}

export const documentsApi = {
  eventsUrl: `${API_URL}/documents/events`,
  list: async (page: number) => {
    const res = await axios.get<Result<DocumentsPage>>('/documents', {
      params: { page, pageSize: DOCUMENTS_PAGE_SIZE },
    });
    return res.data.data;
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
