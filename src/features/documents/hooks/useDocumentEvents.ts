import { type InfiniteData, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import {
  DOCUMENTS_KEY,
  documentsApi,
  type DocumentsPage,
  type DocumentStatusEvent,
} from '../api/documentsApi';

/** The list loads again this long after the last event, so many events in a row make one load. */
const RELOAD_DELAY_MS = 300;

/**
 * Keeps the documents list live
 *
 * Opens the API's event stream while the page is open and closes it when the page closes.
 * An event only has the status. It is shown at once in every loaded list, and then the list loads
 * again, to get the pieces, the times and the order (the list can be sorted and filtered by status).
 * The list also loads each time the stream opens, so nothing is lost on the first connect or after a reconnect.
 */
export const useDocumentEvents = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const reload = () =>
      queryClient.invalidateQueries({ queryKey: DOCUMENTS_KEY });

    const source = new EventSource(documentsApi.eventsUrl);
    source.onopen = reload;
    source.onmessage = (message) => {
      const event: DocumentStatusEvent = JSON.parse(message.data);

      queryClient.setQueriesData<InfiniteData<DocumentsPage>>(
        { queryKey: DOCUMENTS_KEY },
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              documents: page.documents.map((doc) =>
                doc.name === event.name
                  ? { ...doc, status: event.status, error: event.error ?? null }
                  : doc,
              ),
            })),
          },
      );

      clearTimeout(timer);
      timer = setTimeout(reload, RELOAD_DELAY_MS);
    };

    return () => {
      clearTimeout(timer);
      source.close();
    };
  }, [queryClient]);
};
