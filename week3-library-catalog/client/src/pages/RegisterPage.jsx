import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api.js';
import { getErrorMessage } from '../lib/books.js';
import { storeAuthSession } from '../lib/auth.js';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await api.post('/auth/register', formData);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setSubmitting(false);
      return;
    }

    // Registration succeeds without issuing a JWT in the current API.
    // Authenticate separately; if that second step fails, let the user log in.
    try {
      const loginResponse = await api.post('/auth/login', {
        email: formData.email,
        password: formData.password,
      });

      const { access_token: accessToken, user } = loginResponse.data || {};
      if (!accessToken) {
        navigate('/login', {
          replace: true,
          state: { notice: 'Your account was created. Please log in to continue.' },
        });
        return;
      }

      storeAuthSession(accessToken, user);
      navigate('/', { replace: true });
    } catch {
      navigate('/login', {
        replace: true,
        state: { notice: 'Your account was created. Please log in to continue.' },
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="week4-auth-panel">
      <p className="eyebrow">Join the library</p>
      <h1>Create your account</h1>
      <p className="week4-intro">Register as a patron to use protected library features.</p>

      <form onSubmit={handleSubmit} className="week4-form">
        <label htmlFor="register-name">Full name</label>
        <input
          id="register-name"
          name="name"
          type="text"
          autoComplete="name"
          value={formData.name}
          onChange={handleChange}
          minLength={2}
          required
        />

        <label htmlFor="register-email">Email address</label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={formData.password}
          onChange={handleChange}
          minLength={8}
          required
        />

        {error && <p className="week4-error" role="alert">{error}</p>}

        <button className="button button-primary" type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="week4-auth-switch">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}
