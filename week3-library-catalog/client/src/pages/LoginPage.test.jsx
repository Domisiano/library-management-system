import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LoginPage from './LoginPage.jsx';
import api from '../lib/api.js';

vi.mock('../lib/api.js', () => ({
  default: { post: vi.fn() },
}));

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('submits controlled credentials, stores JWT and navigates to the requested page', async () => {
    api.post.mockResolvedValue({
      data: { access_token: 'jwt-test', user: { id: 1, name: 'Test User' } },
    });

    render(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: { pathname: '/booking' } } }]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/booking" element={<p>Booking destination</p>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'person@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => expect(screen.getByText('Booking destination')).toBeInTheDocument());
    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'person@example.com',
      password: 'password123',
    });
    expect(localStorage.getItem('token')).toBe('jwt-test');
  });

  it('shows an API error instead of silently failing', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Invalid credentials' } } });

    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'person@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });
});
