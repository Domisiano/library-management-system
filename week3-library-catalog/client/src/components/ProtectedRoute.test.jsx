import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';

describe('ProtectedRoute', () => {
  beforeEach(() => localStorage.clear());

  it('redirects visitors without a token to login', () => {
    render(
      <MemoryRouter initialEntries={['/booking']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/booking" element={<ProtectedRoute><p>Booking page</p></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('renders the protected page when a token exists', () => {
    localStorage.setItem('token', 'test-token');
    render(
      <MemoryRouter initialEntries={['/booking']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/booking" element={<ProtectedRoute><p>Booking page</p></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('Booking page')).toBeInTheDocument();
  });
});
