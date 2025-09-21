import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import StudioPage from './pages/StudioPage';
import { SpinnerIcon } from './components/icons';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  );
};

const Router: React.FC = () => {
  const [route, setRoute] = useState(window.location.hash);
  const { session, loading } = useAuth();

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    
    // Ensure there's a default hash
    if (!window.location.hash) {
      window.location.hash = '#/';
    }

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
        <SpinnerIcon className="h-16 w-16 animate-spin text-indigo-400" />
      </div>
    );
  }

  const protectedRoute = route.startsWith('#/app');
  
  if (protectedRoute && !session) {
    window.location.hash = '#/login';
    return <LoginPage />;
  }

  if ((route === '#/login' || route === '#/signup') && session) {
    window.location.hash = '#/app';
    return <StudioPage />;
  }

  switch (route) {
    case '#/login':
      return <LoginPage />;
    case '#/signup':
      return <SignupPage />;
    case '#/app':
      return <StudioPage />;
    default:
      return <LandingPage />;
  }
};

export default App;
