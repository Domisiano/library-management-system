import { describe, expect, it } from 'vitest';
import { getBooksFromResponse, sortBooks } from './books.js';

const books = [
  { id: 1, title: 'The Hobbit', author: 'J. R. R. Tolkien' },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin' },
  { id: 3, title: 'Atomic Habits', author: 'James Clear' },
];

describe('book response and sorting helpers', () => {
  it('extracts the paginated NestJS response data array', () => {
    expect(getBooksFromResponse({ data: books, meta: { total: 3 } })).toEqual(books);
  });

  it('supports a plain array response without changing the array', () => {
    expect(getBooksFromResponse(books)).toEqual(books);
  });

  it('rejects an unexpected API response shape', () => {
    expect(() => getBooksFromResponse({ items: books })).toThrow(/unexpected response format/i);
  });

  it('sorts books by title without mutating the original list', () => {
    expect(sortBooks(books, 'title').map((book) => book.title)).toEqual(['Atomic Habits', 'Clean Code', 'The Hobbit']);
    expect(books[0].title).toBe('The Hobbit');
  });

  it('sorts books by author', () => {
    expect(sortBooks(books, 'author').map((book) => book.author)).toEqual(['J. R. R. Tolkien', 'James Clear', 'Robert C. Martin']);
  });
});
