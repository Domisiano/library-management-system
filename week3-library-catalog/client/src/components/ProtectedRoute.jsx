import { Navigate, useLocation } from 'react-router-dom';
import { getAuthToken } from '../lib/auth.js';

export default function ProtectedRoute({ children }) {
  const location = useLocation();

  if (!getAuthToken()) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}
