import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  User, 
  Headphones, 
  Lock, 
  Mail, 
  Building, 
  Phone, 
  ArrowRight, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2,
  KeyRound,
  Eye,
  EyeOff,
  Zap,
  Server,
  HelpCircle,
  RefreshCw,
  Crown,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { api } from '../services/api';

export default function LoginPortal({ onLoginSuccess }) {
  // Navigation tabs: 'quick' (1-click fast login), 'manual' (standard sign-in), 'register' (customer register)
  const [activeTab, setActiveTab] = useState('quick');
  
  // Manual login form state
  const [username, setUsername] = useState('alice@acme.com');
  const [password, setPassword] = useState('customer123');
  const [selectedRole, setSelectedRole] = useState('ALL'); // 'ALL' (auto-detect) | 'CUSTOMER' | 'AGENT'
  const [showPassword, setShowPassword] = useState(false);
  
  // Register form state
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    company: '',
    phone: ''
  });
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Status and feedback states
  const [loading, setLoading] = useState(false);
  const [quickLoadingRole, setQuickLoadingRole] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [backendOnline, setBackendOnline] = useState(null); // true | false | null (checking)
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Check backend connectivity on mount
  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const checkHealth = async () => {
    setCheckingHealth(true);
    const isUp = await api.checkBackendHealth();
    setBackendOnline(isUp);
    setCheckingHealth(false);
  };

  // 1-Click Fast Login directly authenticates the user
  const handleInstantLogin = async (userKey, u, p, roleHint = null) => {
    setQuickLoadingRole(userKey);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.login({
        username: u,
        password: p,
        requiredRole: roleHint,
      });

      if (res.ok && res.data.success) {
        setSuccessMsg(`Welcome, ${res.data.fullName || u}! Logging you in...`);
        setTimeout(() => {
          onLoginSuccess(res.data);
        }, 300);
      } else {
        setError(res.data.message || 'Login failed. Please verify credentials or server status.');
      }
    } catch (err) {
      setError('Unable to reach server. Please make sure the Spring Boot backend is running on port 8080.');
    } finally {
      setQuickLoadingRole(null);
    }
  };

  // Fill form without auto-submitting
  const handlePrefill = (u, p, role = 'ALL') => {
    setUsername(u);
    setPassword(p);
    setSelectedRole(role);
    setError('');
    setActiveTab('manual');
  };

  // Manual sign in submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please provide both username/email and password.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.login({
        username: username.trim(),
        password,
        requiredRole: selectedRole === 'ALL' ? null : selectedRole,
      });

      if (res.ok && res.data.success) {
        setSuccessMsg(`Welcome, ${res.data.fullName || username}! Loading dashboard...`);
        setTimeout(() => {
          onLoginSuccess(res.data);
        }, 300);
      } else {
        setError(res.data.message || 'Invalid username or password.');
      }
    } catch (err) {
      setError('Unable to reach server. Please ensure Spring Boot backend is running on port 8080.');
    } finally {
      setLoading(false);
    }
  };

  // Register new customer
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regForm.name || !regForm.email || !regForm.password) {
      setError('Please fill in Name, Email, and Password.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.registerCustomer({
        name: regForm.name.trim(),
        email: regForm.email.trim(),
        password: regForm.password,
        company: regForm.company.trim(),
        phone: regForm.phone.trim(),
      });

      if (res.ok && res.data.success) {
        setSuccessMsg('Account registered successfully! Logging you in...');
        setTimeout(() => {
          onLoginSuccess(res.data);
        }, 500);
      } else {
        setError(res.data.message || 'Registration failed. Email might already exist.');
      }
    } catch (err) {
      setError('Network error during registration. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Demo accounts data
  const demoAccounts = [
    {
      id: 'alice',
      name: 'Alice Smith',
      username: 'alice@acme.com',
      pass: 'customer123',
      role: 'CUSTOMER',
      roleLabel: 'Customer',
      org: 'Acme Corporation',
      color: '#0284c7',
      bgGlow: 'rgba(14, 165, 233, 0.15)',
      borderColor: 'rgba(14, 165, 233, 0.35)',
      btnGrad: 'linear-gradient(135deg, #0284c7, #0ea5e9)',
      icon: User,
    },
    {
      id: 'agent_john',
      name: 'John Doe',
      username: 'agent_john',
      pass: 'agent123',
      role: 'AGENT',
      roleLabel: 'Support Agent',
      org: 'Tier-2 Support Specialist',
      color: '#6366f1',
      bgGlow: 'rgba(99, 102, 241, 0.15)',
      borderColor: 'rgba(99, 102, 241, 0.35)',
      btnGrad: 'linear-gradient(135deg, #4f46e5, #6366f1)',
      icon: Headphones,
    },
    {
      id: 'admin_alex',
      name: 'Alex Martin',
      username: 'admin_alex',
      pass: 'admin123',
      role: 'ADMIN',
      roleLabel: 'Lead Admin',
      org: 'Knowledge & System Lead',
      color: '#a855f7',
      bgGlow: 'rgba(168, 85, 247, 0.15)',
      borderColor: 'rgba(168, 85, 247, 0.35)',
      btnGrad: 'linear-gradient(135deg, #7e22ce, #9333ea)',
      icon: Crown,
    },
    {
      id: 'bob',
      name: 'Bob Brown',
      username: 'bob@globex.com',
      pass: 'customer123',
      role: 'CUSTOMER',
      roleLabel: 'Customer',
      org: 'Globex Industries',
      color: '#0ea5e9',
      bgGlow: 'rgba(56, 189, 248, 0.15)',
      borderColor: 'rgba(56, 189, 248, 0.35)',
      btnGrad: 'linear-gradient(135deg, #0369a1, #0284c7)',
      icon: Building,
    },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at top, #1e1b4b 0%, #0f172a 60%, #020617 100%)',
      padding: '24px 16px',
      color: '#ffffff',
      fontFamily: 'var(--font-sans)',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '540px',
        background: 'rgba(30, 41, 59, 0.82)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.6)',
        padding: '36px 32px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background glow effects */}
        <div style={{
          position: 'absolute',
          top: '-80px',
          right: '-80px',
          width: '200px',
          height: '200px',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-60px',
          left: '-60px',
          width: '180px',
          height: '180px',
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.2) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />

        {/* Server Health Status Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
          padding: '6px 14px',
          background: 'rgba(15, 23, 42, 0.65)',
          borderRadius: '9999px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: '0.78rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: backendOnline === true ? '#22c55e' : backendOnline === false ? '#ef4444' : '#eab308',
              boxShadow: backendOnline === true ? '0 0 10px #22c55e' : 'none',
              animation: backendOnline === true ? 'pulse 2s infinite' : 'none',
            }} />
            <span style={{ color: '#cbd5e1', fontWeight: 500 }}>
              {backendOnline === true && 'Backend Online (Port 8080)'}
              {backendOnline === false && 'Backend Offline (Spring Boot not detected)'}
              {backendOnline === null && 'Checking backend status...'}
            </span>
          </div>

          <button
            type="button"
            onClick={checkHealth}
            disabled={checkingHealth}
            title="Refresh backend status"
            style={{
              color: '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.72rem',
              padding: '2px 6px',
              borderRadius: '4px',
              background: 'rgba(255, 255, 255, 0.05)',
            }}
          >
            <RefreshCw size={11} className={checkingHealth ? 'animate-spin' : ''} />
            Check
          </button>
        </div>

        {/* Backend offline warning banner */}
        {backendOnline === false && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            borderRadius: '12px',
            padding: '12px 14px',
            marginBottom: '20px',
            fontSize: '0.8rem',
            color: '#fca5a5',
            lineHeight: 1.45,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#f87171', marginBottom: '4px' }}>
              <AlertCircle size={16} />
              Spring Boot backend server is not running!
            </div>
            <div>
              To start the backend, double-click <strong style={{ color: '#fff' }}>start-backend.bat</strong> in the project folder. Once the terminal displays <em>"Started ResolutionPlatformApplication"</em>, login will work immediately.
            </div>
          </div>
        )}

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #4f46e5, #0ea5e9)',
            boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.45)',
            marginBottom: '12px',
          }}>
            <ShieldCheck size={30} color="#fff" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff', margin: 0 }}>
            Resolution Platform
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', marginTop: '4px', marginBottom: 0 }}>
            Knowledge-Based Support & Automated Diagnostics
          </p>
        </div>

        {/* Main Mode Navigation Tabs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr 1fr',
          background: 'rgba(15, 23, 42, 0.7)',
          padding: '4px',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          marginBottom: '22px',
          gap: '4px',
        }}>
          <button
            type="button"
            id="tab-quick-login"
            onClick={() => { setActiveTab('quick'); setError(''); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '9px 10px',
              borderRadius: '10px',
              fontSize: '0.84rem',
              fontWeight: 700,
              color: activeTab === 'quick' ? '#ffffff' : '#94a3b8',
              background: activeTab === 'quick' ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'transparent',
              boxShadow: activeTab === 'quick' ? '0 4px 12px rgba(99, 102, 241, 0.35)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            <Zap size={15} color={activeTab === 'quick' ? '#fbbf24' : '#94a3b8'} />
            1-Click Login
          </button>

          <button
            type="button"
            id="tab-manual-login"
            onClick={() => { setActiveTab('manual'); setError(''); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '9px 10px',
              borderRadius: '10px',
              fontSize: '0.84rem',
              fontWeight: 700,
              color: activeTab === 'manual' ? '#ffffff' : '#94a3b8',
              background: activeTab === 'manual' ? 'linear-gradient(135deg, #0284c7, #0ea5e9)' : 'transparent',
              boxShadow: activeTab === 'manual' ? '0 4px 12px rgba(14, 165, 233, 0.35)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            <KeyRound size={15} />
            Sign In
          </button>

          <button
            type="button"
            id="tab-register"
            onClick={() => { setActiveTab('register'); setError(''); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '9px 10px',
              borderRadius: '10px',
              fontSize: '0.84rem',
              fontWeight: 700,
              color: activeTab === 'register' ? '#ffffff' : '#94a3b8',
              background: activeTab === 'register' ? 'linear-gradient(135deg, #059669, #10b981)' : 'transparent',
              boxShadow: activeTab === 'register' ? '0 4px 12px rgba(16, 185, 129, 0.35)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            <User size={15} />
            Register
          </button>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            borderRadius: '10px',
            background: 'rgba(239, 68, 68, 0.16)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#fca5a5',
            fontSize: '0.85rem',
            marginBottom: '18px',
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            borderRadius: '10px',
            background: 'rgba(16, 185, 129, 0.16)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            color: '#86efac',
            fontSize: '0.85rem',
            marginBottom: '18px',
          }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 1: 1-CLICK FAST LOGIN (THE EASIEST LOGIN POSSIBLE) */}
        {/* ======================================================== */}
        {activeTab === 'quick' && (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Select an account to log in instantly:
              </span>
              <span style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 600 }}>
                No typing required
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
              {demoAccounts.map((acc) => {
                const IconComponent = acc.icon;
                const isThisLoading = quickLoadingRole === acc.id;

                return (
                  <div
                    key={acc.id}
                    id={`quick-account-${acc.id}`}
                    style={{
                      background: 'rgba(15, 23, 42, 0.65)',
                      border: `1px solid ${acc.borderColor}`,
                      borderRadius: '14px',
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        background: acc.bgGlow,
                        border: `1px solid ${acc.borderColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <IconComponent size={20} color={acc.color} />
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#ffffff' }}>
                            {acc.name}
                          </span>
                          <span style={{
                            fontSize: '0.66rem',
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: '999px',
                            background: acc.bgGlow,
                            color: acc.color,
                            border: `1px solid ${acc.borderColor}`,
                            textTransform: 'uppercase',
                          }}>
                            {acc.roleLabel}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {acc.username} &bull; <span style={{ color: '#64748b' }}>{acc.org}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      id={`btn-instant-${acc.id}`}
                      disabled={loading || isThisLoading}
                      onClick={() => handleInstantLogin(acc.id, acc.username, acc.pass, null)}
                      style={{
                        background: acc.btnGrad,
                        color: '#ffffff',
                        padding: '9px 14px',
                        borderRadius: '9px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        flexShrink: 0,
                        boxShadow: `0 4px 12px ${acc.bgGlow}`,
                        opacity: isThisLoading ? 0.7 : 1,
                      }}
                    >
                      {isThisLoading ? (
                        <>
                          <RefreshCw size={13} className="animate-spin" />
                          Logging in...
                        </>
                      ) : (
                        <>
                          <Zap size={13} />
                          Log In
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: MANUAL SIGN IN (UNIVERSAL & EASY FORM)           */}
        {/* ======================================================== */}
        {activeTab === 'manual' && (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Quick prefill chips */}
            <div>
              <span style={{ display: 'block', fontSize: '0.74rem', fontWeight: 600, color: '#94a3b8', marginBottom: '8px' }}>
                QUICK FILL:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => handlePrefill('alice@acme.com', 'customer123')}
                  style={{
                    fontSize: '0.74rem',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    background: 'rgba(14, 165, 233, 0.12)',
                    border: '1px solid rgba(14, 165, 233, 0.3)',
                    color: '#7dd3fc',
                    fontWeight: 500,
                  }}
                >
                  Alice (Customer)
                </button>
                <button
                  type="button"
                  onClick={() => handlePrefill('agent_john', 'agent123')}
                  style={{
                    fontSize: '0.74rem',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    background: 'rgba(99, 102, 241, 0.12)',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    color: '#a5b4fc',
                    fontWeight: 500,
                  }}
                >
                  John (Agent)
                </button>
                <button
                  type="button"
                  onClick={() => handlePrefill('admin_alex', 'admin123')}
                  style={{
                    fontSize: '0.74rem',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    background: 'rgba(168, 85, 247, 0.12)',
                    border: '1px solid rgba(168, 85, 247, 0.3)',
                    color: '#d8b4fe',
                    fontWeight: 500,
                  }}
                >
                  Alex (Admin)
                </button>
              </div>
            </div>

            {/* Username field */}
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                USERNAME OR EMAIL
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                <input
                  type="text"
                  id="input-username"
                  placeholder="e.g. alice@acme.com or agent_john"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  style={{
                    width: '100%',
                    paddingLeft: '38px',
                    background: 'rgba(15, 23, 42, 0.75)',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    borderRadius: '10px',
                  }}
                  required
                />
              </div>
            </div>

            {/* Password field with show/hide toggle */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8' }}>
                  PASSWORD
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.72rem',
                    color: '#94a3b8',
                  }}
                >
                  {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="input-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{
                    width: '100%',
                    paddingLeft: '38px',
                    paddingRight: '40px',
                    background: 'rgba(15, 23, 42, 0.75)',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    borderRadius: '10px',
                  }}
                  required
                />
              </div>
            </div>

            {/* Portal Role Option (Default to Auto-detect so no 403 Forbidden!) */}
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                LOGIN ROLE MODE
              </label>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1.2fr 1fr 1fr',
                gap: '6px',
                background: 'rgba(15, 23, 42, 0.5)',
                padding: '4px',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}>
                <button
                  type="button"
                  onClick={() => setSelectedRole('ALL')}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '7px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    color: selectedRole === 'ALL' ? '#ffffff' : '#94a3b8',
                    background: selectedRole === 'ALL' ? 'rgba(99, 102, 241, 0.3)' : 'transparent',
                    border: selectedRole === 'ALL' ? '1px solid rgba(99, 102, 241, 0.5)' : '1px solid transparent',
                  }}
                >
                  ⚡ Auto-Detect (Any)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('CUSTOMER')}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '7px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    color: selectedRole === 'CUSTOMER' ? '#ffffff' : '#94a3b8',
                    background: selectedRole === 'CUSTOMER' ? 'rgba(14, 165, 233, 0.3)' : 'transparent',
                    border: selectedRole === 'CUSTOMER' ? '1px solid rgba(14, 165, 233, 0.5)' : '1px solid transparent',
                  }}
                >
                  Customer Only
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('AGENT')}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '7px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    color: selectedRole === 'AGENT' ? '#ffffff' : '#94a3b8',
                    background: selectedRole === 'AGENT' ? 'rgba(139, 92, 246, 0.3)' : 'transparent',
                    border: selectedRole === 'AGENT' ? '1px solid rgba(139, 92, 246, 0.5)' : '1px solid transparent',
                  }}
                >
                  Agent / Admin
                </button>
              </div>
              <span style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
                Auto-detect automatically routes you to Customer or Agent Dashboard based on your account.
              </span>
            </div>

            <button
              type="submit"
              id="btn-manual-submit"
              disabled={loading}
              style={{
                marginTop: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #0284c7, #4f46e5)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.94rem',
                boxShadow: '0 8px 20px -4px rgba(14, 165, 233, 0.4)',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In to Resolution Platform
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
        )}

        {/* ======================================================== */}
        {/* TAB 3: CUSTOMER SELF-REGISTRATION                       */}
        {/* ======================================================== */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', marginBottom: '5px' }}>
                FULL NAME *
              </label>
              <div style={{ position: 'relative' }}>
                <User size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                <input
                  type="text"
                  placeholder="e.g. Rachel Green"
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  style={{
                    width: '100%',
                    paddingLeft: '38px',
                    background: 'rgba(15, 23, 42, 0.75)',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    borderRadius: '10px',
                  }}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', marginBottom: '5px' }}>
                EMAIL ADDRESS (USERNAME) *
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  style={{
                    width: '100%',
                    paddingLeft: '38px',
                    background: 'rgba(15, 23, 42, 0.75)',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    borderRadius: '10px',
                  }}
                  required
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8' }}>
                  PASSWORD *
                </label>
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.72rem',
                    color: '#94a3b8',
                  }}
                >
                  {showRegPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                  {showRegPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  style={{
                    width: '100%',
                    paddingLeft: '38px',
                    background: 'rgba(15, 23, 42, 0.75)',
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    borderRadius: '10px',
                  }}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', marginBottom: '5px' }}>
                  COMPANY
                </label>
                <div style={{ position: 'relative' }}>
                  <Building size={16} color="#64748b" style={{ position: 'absolute', left: '10px', top: '13px' }} />
                  <input
                    type="text"
                    placeholder="Company name"
                    value={regForm.company}
                    onChange={(e) => setRegForm({ ...regForm, company: e.target.value })}
                    style={{
                      width: '100%',
                      paddingLeft: '32px',
                      background: 'rgba(15, 23, 42, 0.75)',
                      borderColor: 'rgba(255, 255, 255, 0.12)',
                      color: '#fff',
                      borderRadius: '10px',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', marginBottom: '5px' }}>
                  PHONE
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} color="#64748b" style={{ position: 'absolute', left: '10px', top: '13px' }} />
                  <input
                    type="text"
                    placeholder="Phone number"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    style={{
                      width: '100%',
                      paddingLeft: '32px',
                      background: 'rgba(15, 23, 42, 0.75)',
                      borderColor: 'rgba(255, 255, 255, 0.12)',
                      color: '#fff',
                      borderRadius: '10px',
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #059669, #10b981)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.94rem',
                boxShadow: '0 8px 20px -4px rgba(16, 185, 129, 0.4)',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Creating Account...' : 'Complete Customer Registration'}
              <ArrowRight size={17} />
            </button>
          </form>
        )}

        {/* Collapsible Credentials & Help Accordion */}
        <div style={{
          marginTop: '24px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          paddingTop: '16px',
        }}>
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.78rem',
              color: '#94a3b8',
              padding: '6px 4px',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <HelpCircle size={14} color="#38bdf8" />
              Demo Credentials & Troubleshooting Guide
            </span>
            {showHelp ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showHelp && (
            <div style={{
              marginTop: '12px',
              background: 'rgba(15, 23, 42, 0.7)',
              borderRadius: '12px',
              padding: '14px',
              fontSize: '0.76rem',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}>
              <div style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '8px' }}>
                Default Seed Credentials:
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '14px' }}>
                <thead>
                  <tr style={{ color: '#64748b', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <th style={{ padding: '4px' }}>Role</th>
                    <th style={{ padding: '4px' }}>Username</th>
                    <th style={{ padding: '4px' }}>Password</th>
                  </tr>
                </thead>
                <tbody style={{ color: '#cbd5e1' }}>
                  <tr>
                    <td style={{ padding: '5px 4px', color: '#38bdf8', fontWeight: 600 }}>Customer</td>
                    <td style={{ padding: '5px 4px' }}>alice@acme.com</td>
                    <td style={{ padding: '5px 4px' }}>customer123</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '5px 4px', color: '#818cf8', fontWeight: 600 }}>Support Agent</td>
                    <td style={{ padding: '5px 4px' }}>agent_john</td>
                    <td style={{ padding: '5px 4px' }}>agent123</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '5px 4px', color: '#c084fc', fontWeight: 600 }}>Platform Admin</td>
                    <td style={{ padding: '5px 4px' }}>admin_alex</td>
                    <td style={{ padding: '5px 4px' }}>admin123</td>
                  </tr>
                </tbody>
              </table>

              <div style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '6px' }}>
                Quick Startup Checklist:
              </div>
              <ul style={{ paddingLeft: '18px', color: '#94a3b8', lineHeight: 1.6 }}>
                <li>MySQL 8.0 running on port 3306 with database <code>resolution_platform_db</code>.</li>
                <li>Backend running on port 8080 (run <code>start-backend.bat</code>).</li>
                <li>Frontend running on port 5173 (run <code>start-frontend.bat</code>).</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
