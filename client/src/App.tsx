import { useState, useEffect } from 'react';
import api from './api';
import LoginPage from './pages/LoginPage';
import InboxPage from './pages/InboxPage';

export default function App() {
  const [authState, setAuthState] = useState<'loading' | 'authenticated' | 'unauthenticated'>(
    'loading'
  );

  useEffect(() => {
    api
      .get<{ authenticated: boolean }>('/auth/status')
      .then(r => setAuthState(r.data.authenticated ? 'authenticated' : 'unauthenticated'))
      .catch(() => setAuthState('unauthenticated'));
  }, []);

  if (authState === 'loading') {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (authState === 'unauthenticated') {
    return <LoginPage onLogin={() => setAuthState('authenticated')} />;
  }

  return <InboxPage onLogout={() => setAuthState('unauthenticated')} />;
}
