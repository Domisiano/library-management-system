import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import { ReadingListProvider } from '../context/ReadingListContext.jsx';

describe('Navbar', () => {
  beforeEach(() => localStorage.clear());

  it('shows the live reading-list count from Context', () => {
    localStorage.setItem('readingList', JSON.stringify([
      { id: 1, title: 'First', author: 'A' },
      { id: 2, title: 'Second', author: 'B' },
    ]));

    render(
      <MemoryRouter>
        <ReadingListProvider>
          <Navbar />
        </ReadingListProvider>
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('2 saved books')).toBeInTheDocument();
  });

  it('clears the auth session when logging out', () => {
    localStorage.setItem('token', 'token-value');
    localStorage.setItem('access_token', 'token-value');
    localStorage.setItem('auth_user', JSON.stringify({ id: 1 }));

    render(
      <MemoryRouter>
        <ReadingListProvider>
          <Navbar />
        </ReadingListProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('auth_user')).toBeNull();
  });
});
