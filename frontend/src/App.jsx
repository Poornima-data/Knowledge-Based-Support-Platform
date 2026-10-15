import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import LoginPortal from './components/LoginPortal';
import CustomerDashboard from './components/CustomerDashboard';
import AgentDashboard from './components/AgentDashboard';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // Check saved session
    const token = api.getToken();
    const user = api.getUser();

    if (token && user) {
      setCurrentUser(user);
      // Validate session with server in background
      api.getCurrentUser()
        .then(validatedUser => {
          if (validatedUser) {
            setCurrentUser(prev => ({
              ...prev,
              fullName: validatedUser.fullName,
              role: validatedUser.role,
              email: validatedUser.email,
              company: validatedUser.company,
              customerId: validatedUser.customerId,
            }));
          }
        })
        .catch(() => {
          // If token invalid, api.request handles 401
        })
        .finally(() => {
          setInitializing(false);
        });
    } else {
      setInitializing(false);
    }

    const handleUnauthorized = () => {
      setCurrentUser(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  const handleLoginSuccess = (loginData) => {
    const user = {
      id: loginData.userId,
      username: loginData.username,
      fullName: loginData.fullName,
      role: loginData.role,
      customerId: loginData.customerId,
      email: loginData.email,
      company: loginData.company,
    };
    setCurrentUser(user);
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
  };

  if (initializing) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0f172a',
        color: '#ffffff',
        fontFamily: 'var(--font-sans)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '36px',
            height: '36px',
            border: '3px solid rgba(255,255,255,0.2)',
            borderTopColor: '#38bdf8',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 14px',
          }} />
          <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>Loading Resolution Platform...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginPortal onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentUser.role === 'CUSTOMER') {
    return <CustomerDashboard user={currentUser} onLogout={handleLogout} />;
  }

  // AGENT or ADMIN
  return <AgentDashboard user={currentUser} onLogout={handleLogout} />;
}
