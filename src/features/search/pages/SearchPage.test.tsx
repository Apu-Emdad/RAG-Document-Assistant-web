import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/server';
import { API } from '@/test/handlers';
import { renderRoutes } from '@/test/utils';
import { SearchPage } from './SearchPage';

const renderPage = () => renderRoutes([{ path: '/', element: <SearchPage /> }]);

describe('SearchPage', () => {
  it('shows the chunks with their source file names', async () => {
    server.use(
      http.post(`${API}/search`, () =>
        HttpResponse.json({
          status: 200,
          message: 'Chunks found',
          data: {
            chunks: [
              {
                content: 'Ingest cuts files into chunks.',
                source: 'how-it-works.md',
              },
              { content: 'A chunk is 500 characters.', source: 'glossary.md' },
            ],
          },
        }),
      ),
    );
    renderPage();

    await userEvent.type(screen.getByLabelText('Question'), 'What is ingest?');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('how-it-works.md')).toBeInTheDocument();
    expect(
      screen.getByText('Ingest cuts files into chunks.'),
    ).toBeInTheDocument();
    expect(screen.getByText('glossary.md')).toBeInTheDocument();
  });

  it('asks for a question when the box is empty', async () => {
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('Question is required')).toBeInTheDocument();
  });

  it("shows the API's message when the search fails", async () => {
    server.use(
      http.post(`${API}/search`, () =>
        HttpResponse.json(
          { status: 503, message: 'Could not create the embedding' },
          { status: 503 },
        ),
      ),
    );
    renderPage();

    await userEvent.type(screen.getByLabelText('Question'), 'What is ingest?');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(
      await screen.findByText('Could not create the embedding'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Try again' }),
    ).toBeInTheDocument();
  });
});
