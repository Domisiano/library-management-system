import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RegisterPage from './RegisterPage.jsx';
import api from '../lib/api.js';

vi.mock('../lib/api.js', () => ({
  default: { post: vi.fn() },
}));

describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('registers, then logs in because registration does not return a JWT', async () => {
    api.post
      .mockResolvedValueOnce({ data: { message: 'Registration successful', user: { id: 1 } } })
      .mockResolvedValueOnce({ data: { access_token: 'new-jwt', user: { id: 1, name: 'New Patron' } } });

    render(
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'New Patron' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => expect(screen.getByText('Home page')).toBeInTheDocument());
    expect(api.post).toHaveBeenNthCalledWith(1, '/auth/register', {
      name: 'New Patron',
      email: 'new@example.com',
      password: 'password123',
    });
    expect(api.post).toHaveBeenNthCalledWith(2, '/auth/login', {
      email: 'new@example.com',
      password: 'password123',
    });
    expect(localStorage.getItem('token')).toBe('new-jwt');
  });
});
