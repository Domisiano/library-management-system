const TOKEN_KEY = 'token';
const LEGACY_TOKEN_KEY = 'access_token';
const USER_KEY = 'auth_user';

export function getAuthToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY)
    || window.localStorage.getItem(LEGACY_TOKEN_KEY);
}

export function storeAuthSession(accessToken, user) {
  if (!accessToken) {
    throw new Error('A valid access token is required to create a session.');
  }

  window.localStorage.setItem(TOKEN_KEY, accessToken);
  // Keep the earlier key during the transition so existing code remains compatible.
  window.localStorage.setItem(LEGACY_TOKEN_KEY, accessToken);

  if (user) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(USER_KEY);
  }
}

export function clearAuthSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(LEGACY_TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}
