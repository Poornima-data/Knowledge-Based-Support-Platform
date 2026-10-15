import React, { useState, useEffect } from 'react';
import {
  LifeBuoy,
  PlusCircle,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Search,
  ExternalLink,
  Building,
  Mail,
  ShieldAlert,
  Sparkles,
  HelpCircle,
  RefreshCw,
  X,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { api } from '../services/api';

export default function CustomerDashboard({ user, onLogout }) {
  const [summary, setSummary] = useState({ totalTickets: 0, openTickets: 0, inProgressTickets: 0, resolvedTickets: 0 });
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // New ticket modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newProduct, setNewProduct] = useState('Checkout Portal');

  // Selected ticket for viewing details / resolution
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketResolution, setTicketResolution] = useState(null);
  const [loadingResolution, setLoadingResolution] = useState(false);

  // Toast
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  useEffect(() => {
    loadCustomerData();
  }, []);

  const loadCustomerData = async () => {
    setLoading(true);
    try {
      const [sumData, tixData] = await Promise.all([
        api.getMySummary().catch(() => ({ totalTickets: 0, openTickets: 0, inProgressTickets: 0, resolvedTickets: 0 })),
        api.getMyTickets().catch(() => []),
      ]);
      setSummary(sumData);
      setTickets(tixData);
    } catch (err) {
      console.error('Error loading customer dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  // Live Auto-Classification logic for client-side preview
  const getClientClassification = (title, desc) => {
    const text = `${title} ${desc}`.toLowerCase();
    if (text.includes('deduct') || text.includes('debit') || text.includes('charged') || text.includes('payment') || text.includes('refund') || text.includes('transaction')) {
      if (text.includes('fail') || text.includes('not created') || text.includes('deducted but')) {
        return { category: 'PAYMENT', issueType: 'PAYMENT_FAILURE', priority: 'HIGH', label: 'Payment Deducted / Order Failed' };
      }
      return { category: 'PAYMENT', issueType: 'PAYMENT_PENDING', priority: 'HIGH', label: 'Payment Stuck / Pending' };
    }
    if (text.includes('login') || text.includes('password') || text.includes('2fa') || text.includes('otp') || text.includes('authenticator')) {
      if (text.includes('2fa') || text.includes('otp')) {
        return { category: 'AUTHENTICATION', issueType: 'LOGIN_2FA_ISSUE', priority: 'HIGH', label: '2FA Verification OTP Failure' };
      }
      return { category: 'AUTHENTICATION', issueType: 'PASSWORD_RESET', priority: 'MEDIUM', label: 'Password Reset / Account Access' };
    }
    if (text.includes('shipping') || text.includes('delivery') || text.includes('courier') || text.includes('track') || text.includes('delay') || text.includes('package')) {
      return { category: 'ORDER', issueType: 'SHIPPING_DELAY', priority: 'MEDIUM', label: 'Package Delivery & Tracking Delay' };
    }
    if (text.includes('crash') || text.includes('freeze') || text.includes('error code') || text.includes('500') || text.includes('bug')) {
      return { category: 'SOFTWARE', issueType: 'APP_CRASH', priority: 'HIGH', label: 'Application Crash / Unhandled Error' };
    }
    return { category: 'UNCERTAIN', issueType: 'GENERAL_INQUIRY', priority: 'MEDIUM', label: 'General Technical Inquiry' };
  };

  const currentClassification = getClientClassification(newTitle, newDesc);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) {
      showToast('Please provide both a title and description.');
      return;
    }

    setCreateLoading(true);
    try {
      await api.createTicket({
        title: newTitle.trim(),
        description: newDesc.trim(),
        product: newProduct.trim() || 'General Support',
      });
      showToast('Support ticket created successfully!');
      setShowCreateModal(false);
      setNewTitle('');
      setNewDesc('');
      loadCustomerData();
    } catch (err) {
      showToast(err.message || 'Failed to submit support request');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleOpenTicketDetails = async (ticket) => {
    setSelectedTicket(ticket);
    setTicketResolution(null);

    if (ticket.status === 'RESOLVED') {
      setLoadingResolution(true);
      try {
        const res = await api.getResolutionForTicket(ticket.id);
        setTicketResolution(res);
      } catch (err) {
        console.error('Failed to load resolution details', err);
      } finally {
        setLoadingResolution(false);
      }
    }
  };

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `#sr-${t.id}`.includes(searchQuery.toLowerCase());
    
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && t.status === statusFilter;
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a' }}>
      {/* Top Navigation */}
      <header style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '14px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
            padding: '8px',
            borderRadius: '10px',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <LifeBuoy size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em', color: '#0f172a' }}>
                Customer Service Portal
              </span>
              <span className="badge badge-role-customer">
                Customer Account
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{user?.fullName || 'Valued Customer'}</span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Building size={12} /> {user?.company || 'Personal Account'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #0284c7, #0ea5e9)',
              color: '#ffffff',
              fontSize: '0.86rem',
              fontWeight: 600,
              boxShadow: '0 4px 10px -2px rgba(14, 165, 233, 0.4)',
            }}
          >
            <PlusCircle size={16} />
            New Support Request
          </button>

          <button
            onClick={onLogout}
            title="Sign out of customer portal"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              color: '#475569',
              fontSize: '0.84rem',
              fontWeight: 500,
              background: '#ffffff',
            }}
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          top: '76px',
          right: '24px',
          zIndex: 50,
          background: '#0f172a',
          color: '#ffffff',
          padding: '12px 18px',
          borderRadius: '10px',
          boxShadow: 'var(--shadow-lg)',
          fontSize: '0.86rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'slideDown 0.2s ease-out',
        }}>
          <CheckCircle2 size={16} color="#10b981" />
          {toast}
        </div>
      )}

      {/* Main Content Area */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '28px 24px' }}>
        {/* Welcome Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          borderRadius: '16px',
          padding: '24px 28px',
          color: '#ffffff',
          marginBottom: '24px',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}>
          <div>
            <span style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#38bdf8',
            }}>
              Knowledge-Assisted Support Platform
            </span>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '4px' }}>
              Welcome back, {user?.fullName || 'Customer'}
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginTop: '4px', maxWidth: '600px' }}>
              Submit tickets with automatic rule-based diagnostics and track real-time resolution details provided by our support engineers.
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              padding: '11px 20px',
              borderRadius: '10px',
              background: '#38bdf8',
              color: '#0f172a',
              fontWeight: 700,
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(56, 189, 248, 0.3)',
            }}
          >
            <PlusCircle size={17} />
            Submit New Ticket
          </button>
        </div>

        {/* Metric Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '28px',
        }}>
          <div 
            onClick={() => setStatusFilter('ALL')}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '18px 20px',
              border: statusFilter === 'ALL' ? '2px solid #0284c7' : '1px solid #e2e8f0',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
              transition: 'transform 0.15s',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>TOTAL TICKETS</span>
              <FileText size={18} color="#0284c7" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginTop: '6px' }}>
              {summary.totalTickets}
            </div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Submitted by your account</span>
          </div>

          <div 
            onClick={() => setStatusFilter('OPEN')}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '18px 20px',
              border: statusFilter === 'OPEN' ? '2px solid #f59e0b' : '1px solid #e2e8f0',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
              transition: 'transform 0.15s',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#b45309' }}>OPEN</span>
              <AlertCircle size={18} color="#f59e0b" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#b45309', marginTop: '6px' }}>
              {summary.openTickets}
            </div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Awaiting agent assignment</span>
          </div>

          <div 
            onClick={() => setStatusFilter('IN_PROGRESS')}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '18px 20px',
              border: statusFilter === 'IN_PROGRESS' ? '2px solid #0284c7' : '1px solid #e2e8f0',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
              transition: 'transform 0.15s',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0369a1' }}>IN PROGRESS</span>
              <Clock size={18} color="#0284c7" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0369a1', marginTop: '6px' }}>
              {summary.inProgressTickets}
            </div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Under investigation</span>
          </div>

          <div 
            onClick={() => setStatusFilter('RESOLVED')}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '18px 20px',
              border: statusFilter === 'RESOLVED' ? '2px solid #10b981' : '1px solid #e2e8f0',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
              transition: 'transform 0.15s',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#15803d' }}>RESOLVED</span>
              <CheckCircle2 size={18} color="#10b981" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#15803d', marginTop: '6px' }}>
              {summary.resolvedTickets}
            </div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Verified solutions available</span>
          </div>
        </div>

        {/* Tickets Section */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden',
        }}>
          {/* Section Toolbar */}
          <div style={{
            padding: '16px 22px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                My Support Requests
              </h3>
              <p style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Showing {filteredTickets.length} of {tickets.length} tickets
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {/* Status Tabs */}
              <div style={{
                display: 'flex',
                background: '#f1f5f9',
                padding: '3px',
                borderRadius: '8px',
                fontSize: '0.78rem',
                fontWeight: 600,
              }}>
                {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map(st => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '6px',
                      color: statusFilter === st ? '#0f172a' : '#64748b',
                      background: statusFilter === st ? '#ffffff' : 'transparent',
                      boxShadow: statusFilter === st ? 'var(--shadow-sm)' : 'none',
                    }}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div style={{ position: 'relative', width: '220px' }}>
                <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '11px' }} />
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    paddingLeft: '32px',
                    paddingTop: '7px',
                    paddingBottom: '7px',
                    fontSize: '0.82rem',
                    background: '#f8fafc',
                  }}
                />
              </div>

              <button
                onClick={loadCustomerData}
                title="Refresh Tickets"
                style={{
                  padding: '7px 10px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  color: '#64748b',
                }}
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>

          {/* Tickets List */}
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
              <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
              <p style={{ marginTop: '8px', fontSize: '0.88rem' }}>Loading support tickets...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div style={{ padding: '48px 20px', textAlign: 'center' }}>
              <FileText size={36} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
              <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#334155' }}>
                No support tickets found
              </h4>
              <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px', maxWidth: '380px', margin: '4px auto 16px' }}>
                {searchQuery || statusFilter !== 'ALL'
                  ? 'No tickets match your search filters.'
                  : 'You have not submitted any support tickets yet. Click the button below to get started.'}
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: '#0284c7',
                  color: '#fff',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                Create Support Request
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {filteredTickets.map((t, idx) => {
                const isResolved = t.status === 'RESOLVED';
                return (
                  <div
                    key={t.id}
                    onClick={() => handleOpenTicketDetails(t)}
                    style={{
                      padding: '16px 22px',
                      borderBottom: idx < filteredTickets.length - 1 ? '1px solid #f1f5f9' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', maxWidth: '75%' }}>
                      <div style={{
                        marginTop: '3px',
                        padding: '6px',
                        borderRadius: '8px',
                        background: isResolved ? '#ecfdf5' : '#e0f2fe',
                        color: isResolved ? '#10b981' : '#0284c7',
                      }}>
                        {isResolved ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0284c7', fontFamily: 'var(--font-mono)' }}>
                            #SR-{t.id}
                          </span>
                          <span style={{ fontWeight: 700, fontSize: '0.94rem', color: '#0f172a' }}>
                            {t.title}
                          </span>
                          <span className={`badge badge-${t.status.toLowerCase()}`}>
                            {t.status.replace('_', ' ')}
                          </span>
                          <span className={`badge badge-${t.priority.toLowerCase()}`}>
                            {t.priority}
                          </span>
                        </div>
                        <p style={{
                          fontSize: '0.82rem',
                          color: '#64748b',
                          marginTop: '4px',
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}>
                          {t.description}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px', fontSize: '0.74rem', color: '#94a3b8' }}>
                          <span>Product: <strong style={{ color: '#475569' }}>{t.product || 'N/A'}</strong></span>
                          <span>•</span>
                          <span>Category: <strong style={{ color: '#475569' }}>{t.category}</strong></span>
                          <span>•</span>
                          <span>Created: {new Date(t.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {isResolved ? (
                        <span style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#15803d',
                          background: '#dcfce7',
                          padding: '4px 10px',
                          borderRadius: '6px',
                        }}>
                          Resolution Ready ✓
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {t.assignedAgent ? `Assigned to ${t.assignedAgent.fullName}` : 'Awaiting Agent'}
                        </span>
                      )}
                      <ChevronRight size={18} color="#94a3b8" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Ticket Create Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px',
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            maxWidth: '560px',
            width: '100%',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden',
            animation: 'fadeIn 0.2s ease-out',
          }}>
            <div style={{
              padding: '18px 24px',
              borderBottom: '1px solid #f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <PlusCircle size={20} color="#0284c7" />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  Create Support Request
                </h3>
              </div>
              <button onClick={() => setShowCreateModal(false)} style={{ color: '#94a3b8' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} style={{ padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  AFFECTED PRODUCT / APPLICATION *
                </label>
                <select
                  value={newProduct}
                  onChange={(e) => setNewProduct(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value="Checkout Portal">Checkout Portal (Payments & Invoicing)</option>
                  <option value="User Account">User Account (Login, 2FA, Profile)</option>
                  <option value="Logistics Platform">Logistics Platform (Shipments & Tracking)</option>
                  <option value="Mobile App">Mobile App (iOS / Android)</option>
                  <option value="General Support">General Support & Other Services</option>
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  TICKET TITLE *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Payment deducted but order was not generated"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  style={{ width: '100%' }}
                  required
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  DETAILED PROBLEM STATEMENT *
                </label>
                <textarea
                  rows={4}
                  placeholder="Please describe the steps you took, error messages received, and the exact issue..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  style={{ width: '100%' }}
                  required
                />
              </div>

              {/* Dynamic Auto-Classification Box */}
              {(newTitle.trim() || newDesc.trim()) && (
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  marginBottom: '20px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>
                    <Sparkles size={14} />
                    Live System Diagnostics
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                    <span style={{ fontSize: '0.76rem', background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                      Category: {currentClassification.category}
                    </span>
                    <span style={{ fontSize: '0.76rem', background: '#f1f5f9', color: '#475569', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                      Type: {currentClassification.issueType}
                    </span>
                    <span className={`badge badge-${currentClassification.priority.toLowerCase()}`}>
                      {currentClassification.priority} Priority
                    </span>
                  </div>
                  <p style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '6px' }}>
                    Auto-classified as <em>{currentClassification.label}</em>.
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    color: '#64748b',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  style={{
                    padding: '9px 20px',
                    borderRadius: '8px',
                    background: '#0284c7',
                    color: '#fff',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    opacity: createLoading ? 0.7 : 1,
                  }}
                >
                  {createLoading ? 'Submitting...' : 'Submit Support Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Details & Resolution Modal */}
      {selectedTicket && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px',
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            maxWidth: '680px',
            width: '100%',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden',
            animation: 'fadeIn 0.2s ease-out',
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '18px 24px',
              borderBottom: '1px solid #f1f5f9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0284c7', fontFamily: 'var(--font-mono)' }}>
                  #SR-{selectedTicket.id}
                </span>
                <span className={`badge badge-${selectedTicket.status.toLowerCase()}`}>
                  {selectedTicket.status.replace('_', ' ')}
                </span>
              </div>
              <button onClick={() => setSelectedTicket(null)} style={{ color: '#94a3b8' }}>
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
                {selectedTicket.title}
              </h3>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                <span style={{ fontSize: '0.78rem', background: '#f1f5f9', color: '#475569', padding: '3px 10px', borderRadius: '6px' }}>
                  Product: <strong>{selectedTicket.product}</strong>
                </span>
                <span style={{ fontSize: '0.78rem', background: '#f1f5f9', color: '#475569', padding: '3px 10px', borderRadius: '6px' }}>
                  Category: <strong>{selectedTicket.category}</strong>
                </span>
                <span style={{ fontSize: '0.78rem', background: '#f1f5f9', color: '#475569', padding: '3px 10px', borderRadius: '6px' }}>
                  Type: <strong>{selectedTicket.issueType}</strong>
                </span>
                <span className={`badge badge-${selectedTicket.priority.toLowerCase()}`}>
                  {selectedTicket.priority}
                </span>
              </div>

              {/* Description */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Your Submitted Description
                </h4>
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '14px 16px',
                  fontSize: '0.9rem',
                  lineHeight: '1.6',
                  color: '#334155',
                }}>
                  {selectedTicket.description}
                </div>
              </div>

              {/* Status Section */}
              {selectedTicket.status === 'RESOLVED' ? (
                <div>
                  <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={16} />
                    Official Resolution Details
                  </h4>

                  {loadingResolution ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                      <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite' }} />
                      <p style={{ marginTop: '6px', fontSize: '0.84rem' }}>Loading resolution notes...</p>
                    </div>
                  ) : ticketResolution ? (
                    <div style={{
                      background: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      borderRadius: '12px',
                      padding: '18px 20px',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#15803d',
                            background: '#dcfce7',
                            padding: '3px 10px',
                            borderRadius: '9999px',
                          }}>
                            OUTCOME: {ticketResolution.resolutionOutcome || ticketResolution.outcome || 'SUCCESS'}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            Resolved by {(ticketResolution.agent || ticketResolution.resolvedBy)?.fullName || 'Support Specialist'}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {new Date(ticketResolution.resolvedAt).toLocaleString()}
                        </span>
                      </div>

                      <div style={{ marginBottom: '14px' }}>
                        <strong style={{ display: 'block', fontSize: '0.82rem', color: '#166534', marginBottom: '4px' }}>
                          Solution Applied:
                        </strong>
                        <p style={{ fontSize: '0.88rem', color: '#14532d', whiteSpace: 'pre-line' }}>
                          {ticketResolution.solutionApplied}
                        </p>
                      </div>

                      {(ticketResolution.article || ticketResolution.appliedArticle) && (
                        <div style={{
                          background: '#ffffff',
                          border: '1px solid #dcfce7',
                          borderRadius: '8px',
                          padding: '12px 14px',
                        }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase' }}>
                            Knowledge Base Reference
                          </span>
                          <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', marginTop: '2px' }}>
                            {(ticketResolution.article || ticketResolution.appliedArticle).title}
                          </div>
                          <p style={{ fontSize: '0.82rem', color: '#475569', marginTop: '4px' }}>
                            {(ticketResolution.article || ticketResolution.appliedArticle).content}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '10px', color: '#64748b', fontSize: '0.86rem' }}>
                      Ticket marked resolved.
                    </div>
                  )}
                </div>
              ) : (
                <div style={{
                  background: '#f0f9ff',
                  border: '1px solid #bae6fd',
                  borderRadius: '12px',
                  padding: '18px 20px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0369a1', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
                    <Clock size={18} />
                    Active Support Investigation
                  </div>
                  <p style={{ fontSize: '0.84rem', color: '#0c4a6e', lineHeight: '1.5' }}>
                    Your ticket is currently under review by our support engineering team.
                    {selectedTicket.assignedAgent 
                      ? ` Agent ${selectedTicket.assignedAgent.fullName} is currently assigned.`
                      : ' An agent will be assigned shortly.'}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '14px 24px',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              justifyContent: 'flex-end',
            }}>
              <button
                onClick={() => setSelectedTicket(null)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: '#0f172a',
                  color: '#fff',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
