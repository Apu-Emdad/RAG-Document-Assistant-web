import { API_URL, axios } from '@/shared/api/interceptor';
import type { Result } from '@/shared/api/types';

export const DOCUMENTS_KEY = ['documents'];

/** Files loaded per page. The next page loads when the list is scrolled to the end. */
export const DOCUMENTS_PAGE_SIZE = 20;

export type DocumentStatus = 'WAITING' | 'PROCESSING' | 'READY' | 'FAILED';

/** The columns the list can be sorted by. */
export type DocumentSortKey =
  'name' | 'type' | 'size' | 'uploadedAt' | 'ingestedAt' | 'status' | 'chunks';

/** What the list is filtered and sorted by. An empty text means "not set". */
export interface DocumentListFilters {
  search: string;
  type: string;
  status: string;
  /** An empty `sortBy` is the default order of the API: last ingested, last uploaded, then name. */
  sortBy: DocumentSortKey | '';
  order: 'asc' | 'desc' | '';
}

/** The default order of the API, with no filter. It is used only until a column is clicked. */
export const DEFAULT_DOCUMENT_FILTERS: DocumentListFilters = {
  search: '',
  type: '',
  status: '',
  sortBy: '',
  order: '',
};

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
  /** When the file became ready (ISO time). It is null while the file is not ready. */
  ingestedAt: string | null;
  /** How long the file took to ingest, in milliseconds. It is null when it was not measured. */
  processingMs: number | null;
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
  list: async (page: number, filters: DocumentListFilters) => {
    const res = await axios.get<Result<DocumentsPage>>('/documents', {
      params: { page, pageSize: DOCUMENTS_PAGE_SIZE, ...filters },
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
