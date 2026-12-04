import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../lib/api.js';
import { getErrorMessage } from '../lib/books.js';
import { storeAuthSession } from '../lib/auth.js';

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const notice = location.state?.notice || '';

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await api.post('/auth/login', formData);
      const { access_token: accessToken, user } = response.data || {};

      if (!accessToken) {
        throw new Error('The server response did not include an access token.');
      }

      storeAuthSession(accessToken, user);
      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="week4-auth-panel">
      <p className="eyebrow">Welcome back</p>
      <h1>Log in to Open Shelf</h1>
      <p className="week4-intro">Sign in to access protected library features.</p>

      <form onSubmit={handleSubmit} className="week4-form">
        <label htmlFor="login-email">Email address</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          minLength={8}
          required
        />

        {notice && <p className="week4-notice" role="status">{notice}</p>}
        {error && <p className="week4-error" role="alert">{error}</p>}

        <button className="button button-primary" type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Log in'}
        </button>
      </form>

      <p className="week4-auth-switch">
        New to Open Shelf? <Link to="/register">Create an account</Link>
      </p>
    </section>
  );
}
