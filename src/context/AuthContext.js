import React from 'react';

const AuthContext = React.createContext({
  email: null,
  token: null,
  setAuth: () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [email, setEmail] = React.useState(() => (typeof window !== 'undefined' ? localStorage.getItem('dashboardEmail') : null));
  const [token, setToken] = React.useState(() => (typeof window !== 'undefined' ? localStorage.getItem('dashboardToken') : null));

  const setAuth = React.useCallback((nextEmail, nextToken) => {
    setEmail(nextEmail);
    setToken(nextToken);
    if (typeof window !== 'undefined') {
      localStorage.setItem('dashboardEmail', nextEmail || '');
      localStorage.setItem('dashboardToken', nextToken || '');
    }
  }, []);

  const logout = React.useCallback(() => {
    setEmail(null);
    setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('dashboardEmail');
      localStorage.removeItem('dashboardToken');
    }
  }, []);

  const value = React.useMemo(() => ({ email, token, setAuth, logout }), [email, token, setAuth, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return React.useContext(AuthContext);
}
