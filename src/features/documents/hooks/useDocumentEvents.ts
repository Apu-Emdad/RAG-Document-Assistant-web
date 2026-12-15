import { type InfiniteData, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import {
  DOCUMENTS_KEY,
  documentsApi,
  type DocumentsPage,
  type DocumentStatusEvent,
} from '../api/documentsApi';

/**
 * Keeps the documents list live
 *
 * Opens the API's event stream while the page is open and closes it when the page closes.
 * An event only has the status, so a file that just became READY (or is not in the loaded pages)
 * makes the list load again to get its number of pieces.
 * The list also loads each time the stream opens, so nothing is lost on the first connect or after a reconnect.
 */
export const useDocumentEvents = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const reload = () =>
      queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });

    const source = new EventSource(documentsApi.eventsUrl);
    source.onopen = reload;
    source.onmessage = (message) => {
      const event: DocumentStatusEvent = JSON.parse(message.data);
      const data =
        queryClient.getQueryData<InfiniteData<DocumentsPage>>(DOCUMENTS_KEY);
      const row = data?.pages
        .flatMap((page) => page.documents)
        .find((doc) => doc.name === event.name);

      if (!data || !row) return reload();
      if (event.status === 'READY' && row.status !== 'READY') return reload();

      queryClient.setQueryData<InfiniteData<DocumentsPage>>(DOCUMENTS_KEY, {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          documents: page.documents.map((doc) =>
            doc.name === event.name
              ? { ...doc, status: event.status, error: event.error ?? null }
              : doc,
          ),
        })),
      });
    };

    return () => source.close();
  }, [queryClient]);
};
