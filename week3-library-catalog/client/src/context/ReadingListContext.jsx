import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';

export const READING_LIST_STORAGE_KEY = 'readingList';
const LEGACY_STORAGE_KEY = 'open-shelf-reading-list';
const ReadingListContext = createContext(null);

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book || book.id == null) return state;
      if (state.some((savedBook) => String(savedBook.id) === String(book.id))) {
        return state;
      }
      return [...state, book];
    }
    case 'REMOVE_BOOK':
      return state.filter(
        (book) => String(book.id) !== String(action.payload),
      );
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

function readInitialState() {
  if (typeof window === 'undefined') return [];

  try {
    const current = window.localStorage.getItem(READING_LIST_STORAGE_KEY);
    const legacy = current == null
      ? window.localStorage.getItem(LEGACY_STORAGE_KEY)
      : null;
    const raw = current ?? legacy;
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((book) => book && book.id != null)
      : [];
  } catch {
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    readInitialState,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        READING_LIST_STORAGE_KEY,
        JSON.stringify(readingList),
      );
    } catch {
      // The reading list remains usable if storage is unavailable or full.
    }
  }, [readingList]);

  const value = useMemo(
    () => ({ readingList, dispatch }),
    [readingList],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (context === null) {
    throw new Error('useReadingList must be used inside ReadingListProvider');
  }
  return context;
}
