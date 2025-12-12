import React from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';

function Guard({ children }) {
  const { email, token } = useAuth();
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const path = window.location.pathname || '';
    // Gate all docs paths
    if (path.startsWith('/docs') && !(email && token)) {
      const redirectTo = encodeURIComponent(window.location.pathname + window.location.search + window.location.hash);
      window.location.replace(`/login?redirect=${redirectTo}`);
    }
  }, [email, token]);
  return children;
}

export default function Root({ children }) {
  return (
    <AuthProvider>
      <Guard>{children}</Guard>
    </AuthProvider>
  );
}
