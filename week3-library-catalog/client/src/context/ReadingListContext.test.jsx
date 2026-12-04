import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  readingListReducer,
  READING_LIST_STORAGE_KEY,
  ReadingListProvider,
  useReadingList,
} from './ReadingListContext.jsx';

const firstBook = { id: 1, title: 'The First Book', author: 'A. Writer' };
const secondBook = { id: 2, title: 'The Second Book', author: 'B. Writer' };

function Probe() {
  const { readingList, dispatch } = useReadingList();
  return (
    <div>
      <output aria-label="saved count">{readingList.length}</output>
      <button onClick={() => dispatch({ type: 'ADD_BOOK', payload: firstBook })}>Add</button>
      <button onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: 1 })}>Remove</button>
      <button onClick={() => dispatch({ type: 'CLEAR_LIST' })}>Clear</button>
    </div>
  );
}

describe('readingListReducer', () => {
  it('adds a book', () => {
    expect(readingListReducer([], { type: 'ADD_BOOK', payload: firstBook })).toEqual([firstBook]);
  });

  it('prevents duplicate books by ID', () => {
    expect(readingListReducer([firstBook], { type: 'ADD_BOOK', payload: firstBook })).toEqual([firstBook]);
  });

  it('removes a book by ID', () => {
    expect(readingListReducer([firstBook, secondBook], { type: 'REMOVE_BOOK', payload: 1 })).toEqual([secondBook]);
  });

  it('clears all books', () => {
    expect(readingListReducer([firstBook, secondBook], { type: 'CLEAR_LIST' })).toEqual([]);
  });

  it('ignores unknown actions', () => {
    const state = [firstBook];
    expect(readingListReducer(state, { type: 'UNKNOWN' })).toBe(state);
  });
});

describe('ReadingListProvider', () => {
  beforeEach(() => window.localStorage.clear());

  it('persists updates in localStorage', () => {
    render(<ReadingListProvider><Probe /></ReadingListProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(JSON.parse(localStorage.getItem(READING_LIST_STORAGE_KEY))).toEqual([firstBook]);
  });

  it('restores the saved list on mount', () => {
    localStorage.setItem(READING_LIST_STORAGE_KEY, JSON.stringify([firstBook]));
    render(<ReadingListProvider><Probe /></ReadingListProvider>);
    expect(screen.getByLabelText('saved count')).toHaveTextContent('1');
  });

  it('recovers from malformed stored JSON', () => {
    localStorage.setItem(READING_LIST_STORAGE_KEY, '{not-json');
    render(<ReadingListProvider><Probe /></ReadingListProvider>);
    expect(screen.getByLabelText('saved count')).toHaveTextContent('0');
  });
});
