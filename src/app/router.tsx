import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { AskPage } from '@/features/ask/pages/AskPage';
import { DocumentsPage } from '@/features/documents/pages/DocumentsPage';
import { SearchPage } from '@/features/search/pages/SearchPage';
import { AppLayout } from '@/shared/components/layout/AppLayout';
import { ROUTES } from '@/shared/constants/routes';
import { NotFoundPage } from './NotFoundPage';

/** Exported so tests can render the same routes in a memory router. */
export const routes: RouteObject[] = [
  { path: ROUTES.root, element: <Navigate to={ROUTES.ask} replace /> },
  {
    element: <AppLayout />,
    children: [
      { path: ROUTES.ask, element: <AskPage /> },
      { path: ROUTES.search, element: <SearchPage /> },
      { path: ROUTES.documents, element: <DocumentsPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
];

export const router = createBrowserRouter(routes);
