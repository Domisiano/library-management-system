import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import api from '../lib/api.js';
import { ReadingListProvider } from '../context/ReadingListContext.jsx';
import BookGrid from './BookGrid.jsx';

vi.mock('../lib/api.js', () => ({ default: { get: vi.fn() } }));

const sampleBook = {
  id: 12,
  title: 'The Hobbit',
  author: 'J. R. R. Tolkien',
  isbn: '9780007525492',
  totalCopies: 3,
  availableCopies: 2,
  genre: { id: 1, name: 'Fantasy', slug: 'fantasy' },
};

function renderGrid(props = {}) {
  return render(
    <MemoryRouter>
      <ReadingListProvider>
        <BookGrid genreId="" search="" sortBy="title" {...props} />
      </ReadingListProvider>
    </MemoryRouter>,
  );
}

describe('BookGrid', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches the paginated books response and renders book cards', async () => {
    api.get.mockResolvedValue({ data: { data: [sampleBook], meta: { total: 1 } } });
    renderGrid();
    expect(screen.getByLabelText('Loading books')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'The Hobbit' })).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/books', expect.objectContaining({ params: { limit: 100 } }));
  });

  it('sends the genre and search filters as query parameters', async () => {
    api.get.mockResolvedValue({ data: { data: [sampleBook], meta: { total: 1 } } });
    renderGrid({ genreId: '1', search: 'hobbit' });
    await screen.findByRole('link', { name: 'The Hobbit' });
    expect(api.get).toHaveBeenCalledWith('/books', expect.objectContaining({
      params: { limit: 100, genreId: '1', search: 'hobbit' },
    }));
  });

  it('shows a useful empty state when no books match', async () => {
    api.get.mockResolvedValue({ data: { data: [], meta: { total: 0 } } });
    renderGrid();
    expect(await screen.findByText('No books found')).toBeInTheDocument();
  });

  it('shows an error state when the API request fails', async () => {
    api.get.mockRejectedValue({ request: {} });
    renderGrid();
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.getByText("We couldn't load the catalog.")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
