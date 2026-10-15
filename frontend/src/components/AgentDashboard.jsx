import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  RefreshCw,
  LogOut,
  UserCheck,
  Building,
  Mail,
  Phone,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  BookOpen,
  BarChart3,
  PlusCircle,
  Edit3,
  ToggleLeft,
  ToggleRight,
  Star,
  ThumbsUp,
  ThumbsDown,
  X,
  Send,
  Eye,
  Activity,
  Layers,
  Award,
  Zap
} from 'lucide-react';
import { api } from '../services/api';

export default function AgentDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('queue'); // 'queue' | 'articles' | 'analytics'
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [toast, setToast] = useState('');

  // Queue Filters
  const [filterSearch, setFilterSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [filterAssignment, setFilterAssignment] = useState('ALL'); // 'ALL' | 'MINE' | 'UNASSIGNED'

  // Workspace Recommendations & Resolution state
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [existingResolution, setExistingResolution] = useState(null);

  // Resolution Form
  const [selectedArticleId, setSelectedArticleId] = useState('');
  const [solutionNotes, setSolutionNotes] = useState('');
  const [resolutionOutcome, setResolutionOutcome] = useState('SUCCESS');
  const [submittingResolution, setSubmittingResolution] = useState(false);

  // Article Feedback Form
  const [rating, setRating] = useState(5);
  const [isUseful, setIsUseful] = useState(true);
  const [feedbackComment, setFeedbackComment] = useState('');

  // Knowledge Base State
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(false);
  const [articleSearch, setArticleSearch] = useState('');
  const [articleCatFilter, setArticleCatFilter] = useState('');
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [articleForm, setArticleForm] = useState({
    title: '',
    categoryId: '',
    issueType: '',
    product: '',
    content: '',
    keywords: '',
    published: true,
  });

  // Analytics State
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  useEffect(() => {
    loadTickets();
    loadCategories();
  }, []);

  useEffect(() => {
    if (activeTab === 'articles') {
      loadArticles();
    } else if (activeTab === 'analytics') {
      loadAnalytics();
    }
  }, [activeTab]);

  const loadTickets = async () => {
    setLoadingTickets(true);
    try {
      const data = await api.getAllTickets();
      setTickets(data);
      if (selectedTicket) {
        // Refresh selected ticket in state
        const refreshed = data.find(t => t.id === selectedTicket.id);
        if (refreshed) setSelectedTicket(refreshed);
      }
    } catch (err) {
      console.error('Failed to load tickets', err);
    } finally {
      setLoadingTickets(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
      if (data.length > 0 && !articleForm.categoryId) {
        setArticleForm(prev => ({ ...prev, categoryId: data[0].id }));
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const loadArticles = async () => {
    setLoadingArticles(true);
    try {
      const data = await api.getArticles({
        search: articleSearch,
        categoryId: articleCatFilter ? Number(articleCatFilter) : undefined,
      });
      setArticles(data);
    } catch (err) {
      console.error('Failed to load articles', err);
    } finally {
      setLoadingArticles(false);
    }
  };

  const loadAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const data = await api.getAnalyticsSummary();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  // Select Ticket for Workspace
  const handleSelectTicket = async (ticket) => {
    setSelectedTicket(ticket);
    setSelectedArticleId('');
    setSolutionNotes('');
    setExistingResolution(null);

    // Fetch recommendations
    setLoadingRecs(true);
    try {
      const recs = await api.getRecommendations(ticket.id);
      setRecommendations(recs);
      if (recs.length > 0) {
        setSelectedArticleId(recs[0].articleId);
        setSolutionNotes(`Applied Knowledge Article "${recs[0].title}":\n${recs[0].content}`);
      }
    } catch (err) {
      console.error('Error fetching recommendations', err);
    } finally {
      setLoadingRecs(false);
    }

    // If resolved, load existing resolution
    if (ticket.status === 'RESOLVED') {
      try {
        const res = await api.getResolutionForTicket(ticket.id);
        setExistingResolution(res);
      } catch (err) {
        console.error('Error fetching resolution', err);
      }
    }
  };

  // Claim / Assign Ticket to Current Agent
  const handleClaimTicket = async (ticketId, e) => {
    if (e) e.stopPropagation();
    try {
      await api.assignTicket(ticketId, user.id);
      showToast(`Ticket #SR-${ticketId} successfully assigned to you!`);
      loadTickets();
    } catch (err) {
      showToast('Failed to assign ticket.');
    }
  };

  // Quick Status Update
  const handleUpdateStatus = async (ticketId, newStatus) => {
    try {
      await api.updateTicketStatus(ticketId, newStatus);
      showToast(`Ticket status updated to ${newStatus}.`);
      loadTickets();
    } catch (err) {
      showToast('Failed to update ticket status.');
    }
  };

  // Use a specific recommended article for resolution
  const handleUseArticle = (rec) => {
    setSelectedArticleId(rec.articleId);
    setSolutionNotes(`Verified Resolution from KB-${rec.articleId} ("${rec.title}"):\n\n${rec.content}`);
    showToast(`Article "${rec.title}" selected for resolution.`);
  };

  // Submit Resolution & Article Feedback
  const handleSubmitResolution = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    if (!solutionNotes.trim()) {
      showToast('Please provide resolution notes before submitting.');
      return;
    }

    setSubmittingResolution(true);
    try {
      // 1. Submit Resolution
      await api.resolveTicket({
        supportRequestId: selectedTicket.id,
        articleId: selectedArticleId ? Number(selectedArticleId) : null,
        agentId: user.id,
        solutionApplied: solutionNotes.trim(),
        outcome: resolutionOutcome,
      });

      // 2. Submit Feedback if an article was linked
      if (selectedArticleId) {
        await api.submitFeedback({
          articleId: Number(selectedArticleId),
          agentId: user.id,
          rating: rating,
          isUseful: isUseful,
          comments: feedbackComment.trim() || `Resolution outcome: ${resolutionOutcome}`,
        }).catch(err => console.warn('Feedback submit non-fatal warning', err));
      }

      showToast(`Ticket #SR-${selectedTicket.id} marked RESOLVED!`);
      loadTickets();
      // Reload current ticket resolution view
      const res = await api.getResolutionForTicket(selectedTicket.id);
      setExistingResolution(res);
    } catch (err) {
      showToast(err.message || 'Failed to submit resolution.');
    } finally {
      setSubmittingResolution(false);
    }
  };

  // Knowledge Article Management
  const handleOpenCreateArticle = () => {
    setEditingArticle(null);
    setArticleForm({
      title: '',
      categoryId: categories.length > 0 ? categories[0].id : '',
      issueType: '',
      product: '',
      content: '',
      keywords: '',
      published: true,
    });
    setShowArticleModal(true);
  };

  const handleOpenEditArticle = (art) => {
    setEditingArticle(art);
    setArticleForm({
      title: art.title,
      categoryId: art.category?.id || (categories.length > 0 ? categories[0].id : ''),
      issueType: art.issueType || '',
      product: art.product || '',
      content: art.content || '',
      keywords: art.keywords || '',
      published: art.published ?? true,
    });
    setShowArticleModal(true);
  };

  const handleSaveArticle = async (e) => {
    e.preventDefault();
    if (!articleForm.title.trim() || !articleForm.content.trim() || !articleForm.categoryId) {
      showToast('Title, Content, and Category are required.');
      return;
    }

    try {
      if (editingArticle) {
        await api.updateArticle(editingArticle.id, articleForm, articleForm.categoryId);
        showToast(`Article "${articleForm.title}" updated.`);
      } else {
        await api.createArticle(articleForm, articleForm.categoryId);
        showToast(`Article "${articleForm.title}" created.`);
      }
      setShowArticleModal(false);
      loadArticles();
    } catch (err) {
      showToast('Failed to save article.');
    }
  };

  const handleTogglePublish = async (artId) => {
    try {
      await api.togglePublish(artId);
      showToast('Article publish status updated.');
      loadArticles();
    } catch (err) {
      showToast('Failed to toggle publish status.');
    }
  };

  // Filtered Queue Calculation
  const filteredTickets = tickets.filter(t => {
    const searchLower = filterSearch.toLowerCase();
    const matchesSearch =
      t.title?.toLowerCase().includes(searchLower) ||
      t.description?.toLowerCase().includes(searchLower) ||
      t.customer?.name?.toLowerCase().includes(searchLower) ||
      t.customer?.company?.toLowerCase().includes(searchLower) ||
      `#sr-${t.id}`.includes(searchLower);

    const matchesStatus = filterStatus === 'ALL' || t.status === filterStatus;
    const matchesCategory = filterCategory === 'ALL' || t.category === filterCategory;
    const matchesPriority = filterPriority === 'ALL' || t.priority === filterPriority;

    let matchesAssignment = true;
    if (filterAssignment === 'MINE') {
      matchesAssignment = t.assignedAgent?.id === user.id;
    } else if (filterAssignment === 'UNASSIGNED') {
      matchesAssignment = !t.assignedAgent;
    }

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority && matchesAssignment;
  });

  // KPI Calculations
  const totalCount = tickets.length;
  const openCount = tickets.filter(t => t.status === 'OPEN').length;
  const myAssignedCount = tickets.filter(t => t.assignedAgent?.id === user.id).length;
  const inProgressCount = tickets.filter(t => t.status === 'IN_PROGRESS').length;
  const resolvedCount = tickets.filter(t => t.status === 'RESOLVED').length;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a' }}>
      {/* Top Bar */}
      <header style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '12px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 30,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
              padding: '8px',
              borderRadius: '10px',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em', color: '#0f172a' }}>
                  ResolutionOps Console
                </span>
                <span className={`badge badge-role-${user.role.toLowerCase()}`}>
                  {user.role} WORKSPACE
                </span>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Support Specialist: <strong>{user?.fullName || user?.username}</strong>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav style={{
            display: 'flex',
            background: '#f1f5f9',
            padding: '3px',
            borderRadius: '9px',
            gap: '2px',
          }}>
            <button
              onClick={() => setActiveTab('queue')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '7px',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: activeTab === 'queue' ? '#0f172a' : '#64748b',
                background: activeTab === 'queue' ? '#ffffff' : 'transparent',
                boxShadow: activeTab === 'queue' ? 'var(--shadow-sm)' : 'none',
              }}
            >
              <Layers size={15} />
              Ticket Queue & Resolution
            </button>
            <button
              onClick={() => setActiveTab('articles')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '7px',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: activeTab === 'articles' ? '#0f172a' : '#64748b',
                background: activeTab === 'articles' ? '#ffffff' : 'transparent',
                boxShadow: activeTab === 'articles' ? 'var(--shadow-sm)' : 'none',
              }}
            >
              <BookOpen size={15} />
              Knowledge Base
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '7px',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: activeTab === 'analytics' ? '#0f172a' : '#64748b',
                background: activeTab === 'analytics' ? '#ffffff' : 'transparent',
                boxShadow: activeTab === 'analytics' ? 'var(--shadow-sm)' : 'none',
              }}
            >
              <BarChart3 size={15} />
              Operations Analytics
            </button>
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={onLogout}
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

      {/* Toast Alert */}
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

      {/* Main Tab Views */}
      <main style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px' }}>
        {/* ==================================================================== */}
        {/* TAB 1: TICKET QUEUE & RESOLUTION WORKSPACE                           */}
        {/* ==================================================================== */}
        {activeTab === 'queue' && (
          <div>
            {/* KPI Cards Row */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '14px',
              marginBottom: '20px',
            }}>
              <div 
                onClick={() => { setFilterStatus('ALL'); setFilterAssignment('ALL'); }}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  border: filterStatus === 'ALL' && filterAssignment === 'ALL' ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b' }}>TOTAL TICKETS</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>{totalCount}</div>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>All customer requests</span>
              </div>

              <div 
                onClick={() => { setFilterStatus('OPEN'); setFilterAssignment('ALL'); }}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  border: filterStatus === 'OPEN' ? '2px solid #f59e0b' : '1px solid #e2e8f0',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#b45309' }}>OPEN QUEUE</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#b45309', marginTop: '4px' }}>{openCount}</div>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Awaiting initial review</span>
              </div>

              <div 
                onClick={() => { setFilterStatus('ALL'); setFilterAssignment('MINE'); }}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  border: filterAssignment === 'MINE' ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#4f46e5' }}>ASSIGNED TO ME</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#4f46e5', marginTop: '4px' }}>{myAssignedCount}</div>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Your personal workload</span>
              </div>

              <div 
                onClick={() => { setFilterStatus('IN_PROGRESS'); setFilterAssignment('ALL'); }}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  border: filterStatus === 'IN_PROGRESS' ? '2px solid #0284c7' : '1px solid #e2e8f0',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#0284c7' }}>IN PROGRESS</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0284c7', marginTop: '4px' }}>{inProgressCount}</div>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Investigating root cause</span>
              </div>

              <div 
                onClick={() => { setFilterStatus('RESOLVED'); setFilterAssignment('ALL'); }}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  border: filterStatus === 'RESOLVED' ? '2px solid #10b981' : '1px solid #e2e8f0',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#15803d' }}>RESOLVED</div>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#15803d', marginTop: '4px' }}>{resolvedCount}</div>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Closed with solution</span>
              </div>
            </div>

            {/* Filters Bar */}
            <div style={{
              background: '#ffffff',
              borderRadius: '12px',
              padding: '14px 18px',
              border: '1px solid #e2e8f0',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}>
              {/* Search */}
              <div style={{ position: 'relative', minWidth: '240px', flex: '1 1 240px' }}>
                <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '11px', top: '11px' }} />
                <input
                  type="text"
                  placeholder="Filter by title, description, customer..."
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  style={{ paddingLeft: '34px', fontSize: '0.84rem' }}
                />
              </div>

              {/* Status Selector */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ width: 'auto', fontSize: '0.84rem' }}
              >
                <option value="ALL">Status: All</option>
                <option value="OPEN">Status: OPEN</option>
                <option value="IN_PROGRESS">Status: IN PROGRESS</option>
                <option value="RESOLVED">Status: RESOLVED</option>
              </select>

              {/* Category Selector */}
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{ width: 'auto', fontSize: '0.84rem' }}
              >
                <option value="ALL">Category: All</option>
                <option value="PAYMENT">Category: PAYMENT</option>
                <option value="AUTHENTICATION">Category: AUTHENTICATION</option>
                <option value="SOFTWARE">Category: SOFTWARE</option>
                <option value="ORDER">Category: ORDER</option>
                <option value="UNCERTAIN">Category: UNCERTAIN</option>
              </select>

              {/* Priority Selector */}
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                style={{ width: 'auto', fontSize: '0.84rem' }}
              >
                <option value="ALL">Priority: All</option>
                <option value="HIGH">Priority: HIGH</option>
                <option value="MEDIUM">Priority: MEDIUM</option>
                <option value="LOW">Priority: LOW</option>
              </select>

              {/* Assignment Tabs */}
              <div style={{
                display: 'flex',
                background: '#f1f5f9',
                padding: '3px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 600,
              }}>
                <button
                  onClick={() => setFilterAssignment('ALL')}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '6px',
                    color: filterAssignment === 'ALL' ? '#0f172a' : '#64748b',
                    background: filterAssignment === 'ALL' ? '#ffffff' : 'transparent',
                    boxShadow: filterAssignment === 'ALL' ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterAssignment('MINE')}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '6px',
                    color: filterAssignment === 'MINE' ? '#4f46e5' : '#64748b',
                    background: filterAssignment === 'MINE' ? '#ffffff' : 'transparent',
                    boxShadow: filterAssignment === 'MINE' ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  Assigned to Me
                </button>
                <button
                  onClick={() => setFilterAssignment('UNASSIGNED')}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '6px',
                    color: filterAssignment === 'UNASSIGNED' ? '#b45309' : '#64748b',
                    background: filterAssignment === 'UNASSIGNED' ? '#ffffff' : 'transparent',
                    boxShadow: filterAssignment === 'UNASSIGNED' ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  Unassigned
                </button>
              </div>

              <button
                onClick={loadTickets}
                title="Refresh Tickets"
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  color: '#64748b',
                }}
              >
                <RefreshCw size={15} />
              </button>
            </div>

            {/* Split Workspace Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: '20px', alignItems: 'start' }}>
              {/* Left Column: Ticket List */}
              <div style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                boxShadow: 'var(--shadow-sm)',
                overflow: 'hidden',
                maxHeight: 'calc(100vh - 280px)',
                display: 'flex',
                flexDirection: 'column',
              }}>
                <div style={{
                  padding: '12px 18px',
                  borderBottom: '1px solid #f1f5f9',
                  background: '#fafbfc',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: '#64748b',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <span>INCOMING QUEUE ({filteredTickets.length})</span>
                  <span>CLICK TO INSPECT</span>
                </div>

                <div style={{ overflowY: 'auto', flex: 1 }}>
                  {loadingTickets ? (
                    <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                      <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite' }} />
                      <p style={{ marginTop: '6px', fontSize: '0.82rem' }}>Loading ticket queue...</p>
                    </div>
                  ) : filteredTickets.length === 0 ? (
                    <div style={{ padding: '36px 20px', textAlign: 'center', color: '#94a3b8' }}>
                      <p style={{ fontSize: '0.86rem' }}>No tickets match the selected filters.</p>
                    </div>
                  ) : (
                    filteredTickets.map(t => {
                      const isSelected = selectedTicket?.id === t.id;
                      const isAssignedToMe = t.assignedAgent?.id === user.id;

                      return (
                        <div
                          key={t.id}
                          onClick={() => handleSelectTicket(t)}
                          style={{
                            padding: '14px 18px',
                            borderBottom: '1px solid #f1f5f9',
                            cursor: 'pointer',
                            background: isSelected ? '#eff6ff' : 'transparent',
                            borderLeft: isSelected ? '4px solid #4f46e5' : '4px solid transparent',
                            transition: 'background-color 0.15s',
                          }}
                          onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                          onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'; }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#4f46e5', fontFamily: 'var(--font-mono)' }}>
                              #SR-{t.id}
                            </span>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <span className={`badge badge-${t.status.toLowerCase()}`}>
                                {t.status.replace('_', ' ')}
                              </span>
                              <span className={`badge badge-${t.priority.toLowerCase()}`}>
                                {t.priority}
                              </span>
                            </div>
                          </div>

                          <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a', marginBottom: '4px', lineHeight: '1.3' }}>
                            {t.title}
                          </div>

                          <div style={{ fontSize: '0.76rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                            <Building size={12} />
                            <span>{t.customer?.company || t.customer?.name || 'Customer'}</span>
                            <span>•</span>
                            <span>{t.product || 'Product'}</span>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', paddingTop: '6px', borderTop: '1px dashed #e2e8f0' }}>
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                              {t.assignedAgent ? (
                                isAssignedToMe ? (
                                  <strong style={{ color: '#4f46e5' }}>Assigned to You</strong>
                                ) : (
                                  `Agent: ${t.assignedAgent.fullName}`
                                )
                              ) : (
                                <span style={{ color: '#b45309', fontWeight: 600 }}>Unassigned</span>
                              )}
                            </span>

                            {!isAssignedToMe && t.status !== 'RESOLVED' && (
                              <button
                                onClick={(e) => handleClaimTicket(t.id, e)}
                                style={{
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  color: '#4f46e5',
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  background: '#e0e7ff',
                                }}
                              >
                                Claim Ticket
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Column: Ticket Workspace */}
              <div style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                boxShadow: 'var(--shadow-sm)',
                padding: '24px',
                minHeight: '600px',
              }}>
                {selectedTicket ? (
                  <div>
                    {/* Workspace Header */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      borderBottom: '1px solid #f1f5f9',
                      paddingBottom: '16px',
                      marginBottom: '18px',
                      flexWrap: 'wrap',
                      gap: '12px',
                    }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#4f46e5', fontFamily: 'var(--font-mono)' }}>
                            #SR-{selectedTicket.id}
                          </span>
                          <span className={`badge badge-${selectedTicket.status.toLowerCase()}`}>
                            {selectedTicket.status.replace('_', ' ')}
                          </span>
                          <span className={`badge badge-${selectedTicket.priority.toLowerCase()}`}>
                            {selectedTicket.priority} Priority
                          </span>
                        </div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                          {selectedTicket.title}
                        </h2>
                      </div>

                      {/* Status changer & Claim button */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {selectedTicket.assignedAgent?.id !== user.id && selectedTicket.status !== 'RESOLVED' && (
                          <button
                            onClick={() => handleClaimTicket(selectedTicket.id)}
                            style={{
                              padding: '7px 14px',
                              borderRadius: '8px',
                              background: '#e0e7ff',
                              color: '#3730a3',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                            }}
                          >
                            Claim Ticket
                          </button>
                        )}

                        <select
                          value={selectedTicket.status}
                          onChange={(e) => handleUpdateStatus(selectedTicket.id, e.target.value)}
                          style={{ width: 'auto', fontSize: '0.82rem', padding: '6px 10px', fontWeight: 600 }}
                        >
                          <option value="OPEN">Mark OPEN</option>
                          <option value="IN_PROGRESS">Mark IN PROGRESS</option>
                          <option value="RESOLVED">Mark RESOLVED</option>
                        </select>
                      </div>
                    </div>

                    {/* Customer Info Card & Classification Details */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                      gap: '14px',
                      marginBottom: '20px',
                    }}>
                      {/* Customer Card */}
                      <div style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '14px',
                      }}>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                          Customer Contact Profile
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a' }}>
                          {selectedTicket.customer?.name}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '3px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Building size={13} color="#64748b" /> {selectedTicket.customer?.company || 'Individual User'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '3px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Mail size={13} color="#64748b" /> {selectedTicket.customer?.email}
                          </span>
                        </div>
                        {selectedTicket.customer?.phone && (
                          <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '3px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <Phone size={13} color="#64748b" /> {selectedTicket.customer?.phone}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Rule-Based Classification Card */}
                      <div style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '14px',
                      }}>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                          Rule Engine Diagnostics
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '0.78rem', background: '#e0e7ff', color: '#3730a3', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                            Category: {selectedTicket.category}
                          </span>
                          <span style={{ fontSize: '0.78rem', background: '#f1f5f9', color: '#334155', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                            Issue: {selectedTicket.issueType}
                          </span>
                          <span style={{ fontSize: '0.78rem', background: '#f1f5f9', color: '#334155', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                            Product: {selectedTicket.product}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          Assigned Agent: {selectedTicket.assignedAgent ? selectedTicket.assignedAgent.fullName : 'None (Open)'}
                        </div>
                      </div>
                    </div>

                    {/* Problem Description */}
                    <div style={{ marginBottom: '22px' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                        Customer Problem Statement
                      </div>
                      <div style={{
                        background: '#fafbfc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '14px 16px',
                        fontSize: '0.9rem',
                        lineHeight: '1.6',
                        color: '#1e293b',
                      }}>
                        {selectedTicket.description}
                      </div>
                    </div>

                    {/* RECOMMENDATION ENGINE SECTION */}
                    <div style={{
                      borderTop: '2px dashed #e2e8f0',
                      paddingTop: '20px',
                      marginBottom: '24px',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Sparkles size={18} color="#4f46e5" />
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                            Diagnostic Article Recommendations
                          </h3>
                        </div>
                        <button
                          onClick={() => handleSelectTicket(selectedTicket)}
                          style={{
                            fontSize: '0.78rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: '#4f46e5',
                            fontWeight: 600,
                          }}
                        >
                          <RefreshCw size={13} />
                          Re-run Scoring Engine
                        </button>
                      </div>

                      {loadingRecs ? (
                        <div style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                          <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite' }} />
                          <p style={{ marginTop: '6px', fontSize: '0.84rem' }}>Calculating Viva algorithm relevance scores...</p>
                        </div>
                      ) : recommendations.length === 0 ? (
                        <div style={{
                          padding: '18px',
                          background: '#f8fafc',
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          color: '#64748b',
                          fontSize: '0.84rem',
                        }}>
                          No published knowledge articles exceeded the relevance threshold (score &ge; 10) for this ticket.
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {recommendations.map((rec, index) => {
                            const isMatchHigh = rec.score >= 80;
                            return (
                              <div
                                key={rec.articleId}
                                style={{
                                  background: '#ffffff',
                                  border: isMatchHigh ? '1px solid #c7d2fe' : '1px solid #e2e8f0',
                                  borderRadius: '12px',
                                  padding: '16px',
                                  boxShadow: 'var(--shadow-sm)',
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                                  <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span style={{
                                        fontSize: '0.72rem',
                                        fontWeight: 800,
                                        background: index === 0 ? '#4f46e5' : '#64748b',
                                        color: '#ffffff',
                                        padding: '2px 8px',
                                        borderRadius: '9999px',
                                      }}>
                                        #{index + 1} Best Match
                                      </span>
                                      <span style={{ fontWeight: 700, fontSize: '0.94rem', color: '#0f172a' }}>
                                        {rec.title}
                                      </span>
                                    </div>
                                    <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '4px' }}>
                                      Category: <strong>{rec.category}</strong> • Issue Type: <strong>{rec.issueType}</strong> • Product: <strong>{rec.product}</strong>
                                    </div>
                                  </div>

                                  {/* Score Pill & Progress Bar */}
                                  <div style={{ textAlign: 'right' }}>
                                    <div style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      background: isMatchHigh ? '#e0e7ff' : '#f1f5f9',
                                      color: isMatchHigh ? '#3730a3' : '#475569',
                                      padding: '3px 10px',
                                      borderRadius: '9999px',
                                      fontWeight: 800,
                                      fontSize: '0.82rem',
                                    }}>
                                      Relevance Score: {rec.score}/100
                                    </div>
                                    <div style={{
                                      width: '120px',
                                      height: '6px',
                                      background: '#e2e8f0',
                                      borderRadius: '3px',
                                      marginTop: '5px',
                                      overflow: 'hidden',
                                    }}>
                                      <div style={{
                                        width: `${rec.score}%`,
                                        height: '100%',
                                        background: isMatchHigh ? 'linear-gradient(90deg, #4f46e5, #06b6d4)' : '#64748b',
                                        borderRadius: '3px',
                                      }} />
                                    </div>
                                  </div>
                                </div>

                                {/* Viva Breakdown explanation */}
                                <div style={{
                                  marginTop: '8px',
                                  fontSize: '0.73rem',
                                  color: '#475569',
                                  background: '#f8fafc',
                                  padding: '4px 10px',
                                  borderRadius: '6px',
                                  display: 'inline-block',
                                  fontFamily: 'var(--font-mono)',
                                }}>
                                  Breakdown: {rec.scoreBreakdown}
                                </div>

                                <p style={{ fontSize: '0.84rem', color: '#334155', marginTop: '8px', lineHeight: '1.5' }}>
                                  {rec.content}
                                </p>

                                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                                  <button
                                    onClick={() => handleUseArticle(rec)}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      padding: '6px 14px',
                                      borderRadius: '7px',
                                      background: '#4f46e5',
                                      color: '#ffffff',
                                      fontSize: '0.8rem',
                                      fontWeight: 600,
                                    }}
                                  >
                                    <CheckCircle2 size={14} />
                                    Select for Resolution
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* RESOLUTION & FEEDBACK FORM OR DETAILS */}
                    {selectedTicket.status === 'RESOLVED' && existingResolution ? (
                      <div style={{
                        background: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        borderRadius: '12px',
                        padding: '20px',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <span style={{
                            fontSize: '0.8rem',
                            fontWeight: 800,
                            color: '#15803d',
                            textTransform: 'uppercase',
                          }}>
                            Official Resolution Submitted ✓
                          </span>
                          <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                            Resolved on {new Date(existingResolution.resolvedAt).toLocaleString()}
                          </span>
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <strong style={{ fontSize: '0.84rem', color: '#166534' }}>Solution Applied:</strong>
                          <p style={{ fontSize: '0.88rem', color: '#14532d', whiteSpace: 'pre-line', marginTop: '4px' }}>
                            {existingResolution.solutionApplied}
                          </p>
                        </div>

                        <div style={{ fontSize: '0.8rem', color: '#166534' }}>
                          Outcome: <strong>{existingResolution.resolutionOutcome || existingResolution.outcome}</strong> • Resolved by: <strong>{(existingResolution.agent || existingResolution.resolvedBy)?.fullName || 'Support Specialist'}</strong>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitResolution} style={{
                        borderTop: '2px dashed #e2e8f0',
                        paddingTop: '20px',
                      }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <FileText size={18} color="#4f46e5" />
                          Apply Resolution & Submit Article Feedback
                        </h3>

                        {/* Selected Article */}
                        <div style={{ marginBottom: '14px' }}>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                            LINKED KNOWLEDGE ARTICLE
                          </label>
                          <select
                            value={selectedArticleId}
                            onChange={(e) => setSelectedArticleId(e.target.value)}
                            style={{ width: '100%' }}
                          >
                            <option value="">No article linked / Custom solution</option>
                            {recommendations.map(r => (
                              <option key={r.articleId} value={r.articleId}>
                                [Score {r.score}] {r.title} ({r.category})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Solution Notes */}
                        <div style={{ marginBottom: '14px' }}>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                            SOLUTION APPLIED & STEPS FOR CUSTOMER *
                          </label>
                          <textarea
                            rows={4}
                            placeholder="Detail the steps taken to resolve this customer ticket..."
                            value={solutionNotes}
                            onChange={(e) => setSolutionNotes(e.target.value)}
                            style={{ width: '100%' }}
                            required
                          />
                        </div>

                        {/* Outcome */}
                        <div style={{ marginBottom: '18px' }}>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                            RESOLUTION OUTCOME *
                          </label>
                          <select
                            value={resolutionOutcome}
                            onChange={(e) => setResolutionOutcome(e.target.value)}
                            style={{ width: '100%' }}
                          >
                            <option value="SUCCESS">SUCCESS (Completely solved customer issue)</option>
                            <option value="PARTIAL">PARTIAL (Partially resolved / pending client action)</option>
                            <option value="WORKAROUND">WORKAROUND (Temporary bypass provided)</option>
                            <option value="UNRESOLVED">UNRESOLVED (Requires third-party escalation)</option>
                          </select>
                        </div>

                        {/* Article Feedback Card */}
                        {selectedArticleId && (
                          <div style={{
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '10px',
                            padding: '16px',
                            marginBottom: '20px',
                          }}>
                            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', marginBottom: '10px' }}>
                              Article Effectiveness Feedback (Saved to MySQL)
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '12px', flexWrap: 'wrap' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '0.76rem', color: '#64748b', marginBottom: '4px' }}>
                                  Rating (1 - 5 Stars)
                                </label>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                  {[1, 2, 3, 4, 5].map(starVal => (
                                    <button
                                      key={starVal}
                                      type="button"
                                      onClick={() => setRating(starVal)}
                                      style={{ padding: '2px' }}
                                    >
                                      <Star
                                        size={18}
                                        color={starVal <= rating ? '#f59e0b' : '#cbd5e1'}
                                        fill={starVal <= rating ? '#f59e0b' : 'none'}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px' }}>
                                <input
                                  type="checkbox"
                                  id="isUsefulCheck"
                                  checked={isUseful}
                                  onChange={(e) => setIsUseful(e.target.checked)}
                                  style={{ width: '16px', height: '16px' }}
                                />
                                <label htmlFor="isUsefulCheck" style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                                  This article was helpful in solving this ticket
                                </label>
                              </div>
                            </div>

                            <div>
                              <input
                                type="text"
                                placeholder="Optional article feedback comment..."
                                value={feedbackComment}
                                onChange={(e) => setFeedbackComment(e.target.value)}
                                style={{ fontSize: '0.82rem' }}
                              />
                            </div>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={submittingResolution}
                          style={{
                            width: '100%',
                            padding: '13px',
                            borderRadius: '10px',
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.94rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                            opacity: submittingResolution ? 0.7 : 1,
                          }}
                        >
                          <CheckCircle2 size={18} />
                          {submittingResolution ? 'Submitting Resolution...' : 'Submit Resolution & Mark Ticket RESOLVED'}
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <div style={{ padding: '60px 20px', textAlign: 'center', color: '#94a3b8' }}>
                    <Layers size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#475569' }}>
                      No Ticket Selected
                    </h3>
                    <p style={{ fontSize: '0.84rem', marginTop: '4px', maxWidth: '340px', margin: '4px auto 0' }}>
                      Select any support request from the queue on the left to run diagnostic scoring, review customer details, and apply a verified resolution.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 2: KNOWLEDGE BASE MANAGEMENT                                     */}
        {/* ==================================================================== */}
        {activeTab === 'articles' && (
          <div>
            <div style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '18px 24px',
              border: '1px solid #e2e8f0',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                  Knowledge Base Directory
                </h2>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Manage articles used by the scoring engine for automatic ticket recommendations
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', width: '220px' }}>
                  <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '11px' }} />
                  <input
                    type="text"
                    placeholder="Search articles..."
                    value={articleSearch}
                    onChange={(e) => setArticleSearch(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') loadArticles(); }}
                    style={{ paddingLeft: '32px', fontSize: '0.82rem' }}
                  />
                </div>

                <select
                  value={articleCatFilter}
                  onChange={(e) => { setArticleCatFilter(e.target.value); }}
                  style={{ width: 'auto', fontSize: '0.82rem' }}
                >
                  <option value="">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <button
                  onClick={loadArticles}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#64748b' }}
                >
                  <RefreshCw size={15} />
                </button>

                <button
                  onClick={handleOpenCreateArticle}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    background: '#4f46e5',
                    color: '#ffffff',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                  }}
                >
                  <PlusCircle size={16} />
                  New Article
                </button>
              </div>
            </div>

            {/* Articles Grid */}
            {loadingArticles ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ marginTop: '8px', fontSize: '0.84rem' }}>Loading knowledge articles...</p>
              </div>
            ) : articles.length === 0 ? (
              <div style={{ padding: '50px 20px', textAlign: 'center', background: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                <BookOpen size={36} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#334155' }}>No Articles Found</h4>
                <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px' }}>Try modifying your search or create a new article.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px' }}>
                {articles.map(art => (
                  <div
                    key={art.id}
                    style={{
                      background: '#ffffff',
                      borderRadius: '14px',
                      border: '1px solid #e2e8f0',
                      boxShadow: 'var(--shadow-sm)',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          background: art.published ? '#dcfce7' : '#fee2e2',
                          color: art.published ? '#15803d' : '#b91c1c',
                          padding: '3px 8px',
                          borderRadius: '9999px',
                        }}>
                          {art.published ? 'PUBLISHED' : 'RETIRED'}
                        </span>

                        <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
                          KB-{art.id}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
                        {art.title}
                      </h3>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                        <span style={{ fontSize: '0.74rem', background: '#e0e7ff', color: '#3730a3', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                          {art.category?.name}
                        </span>
                        <span style={{ fontSize: '0.74rem', background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px' }}>
                          {art.issueType}
                        </span>
                        <span style={{ fontSize: '0.74rem', background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px' }}>
                          {art.product}
                        </span>
                      </div>

                      <p style={{
                        fontSize: '0.84rem',
                        color: '#475569',
                        lineHeight: '1.5',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        marginBottom: '12px',
                      }}>
                        {art.content}
                      </p>

                      {art.keywords && (
                        <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginBottom: '14px' }}>
                          Keywords: <em>{art.keywords}</em>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                      <button
                        onClick={() => handleTogglePublish(art.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.78rem',
                          color: art.published ? '#b45309' : '#15803d',
                          fontWeight: 600,
                        }}
                      >
                        {art.published ? <ToggleRight size={18} color="#10b981" /> : <ToggleLeft size={18} color="#94a3b8" />}
                        {art.published ? 'Retire Article' : 'Publish Article'}
                      </button>

                      <button
                        onClick={() => handleOpenEditArticle(art)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.78rem',
                          color: '#4f46e5',
                          fontWeight: 600,
                          padding: '5px 10px',
                          borderRadius: '6px',
                          background: '#f1f5f9',
                        }}
                      >
                        <Edit3 size={13} />
                        Edit Article
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Create/Edit Modal */}
            {showArticleModal && (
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
                  maxWidth: '600px',
                  width: '100%',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  boxShadow: 'var(--shadow-xl)',
                  animation: 'fadeIn 0.2s ease-out',
                }}>
                  <div style={{
                    padding: '18px 24px',
                    borderBottom: '1px solid #f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                      {editingArticle ? `Edit Article (KB-${editingArticle.id})` : 'Create Knowledge Article'}
                    </h3>
                    <button onClick={() => setShowArticleModal(false)} style={{ color: '#94a3b8' }}>
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveArticle} style={{ padding: '24px' }}>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                        ARTICLE TITLE *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Resolving Failed Payment Deductions"
                        value={articleForm.title}
                        onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                        required
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                          CATEGORY *
                        </label>
                        <select
                          value={articleForm.categoryId}
                          onChange={(e) => setArticleForm({ ...articleForm, categoryId: e.target.value })}
                          required
                        >
                          {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                          ISSUE TYPE *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. PAYMENT_FAILURE"
                          value={articleForm.issueType}
                          onChange={(e) => setArticleForm({ ...articleForm, issueType: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                          PRODUCT *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Checkout Portal"
                          value={articleForm.product}
                          onChange={(e) => setArticleForm({ ...articleForm, product: e.target.value })}
                          required
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                          KEYWORDS (COMMA-SEPARATED)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. stripe, refund, gateway"
                          value={articleForm.keywords}
                          onChange={(e) => setArticleForm({ ...articleForm, keywords: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                        SOLUTION / TROUBLESHOOTING CONTENT *
                      </label>
                      <textarea
                        rows={5}
                        placeholder="Step-by-step resolution steps for support agents to apply..."
                        value={articleForm.content}
                        onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                      <input
                        type="checkbox"
                        id="publishedArticleCheck"
                        checked={articleForm.published}
                        onChange={(e) => setArticleForm({ ...articleForm, published: e.target.checked })}
                        style={{ width: '16px', height: '16px' }}
                      />
                      <label htmlFor="publishedArticleCheck" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
                        Publish immediately (Available for AI/Rule recommendation scoring)
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => setShowArticleModal(false)}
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
                        style={{
                          padding: '9px 20px',
                          borderRadius: '8px',
                          background: '#4f46e5',
                          color: '#ffffff',
                          fontSize: '0.86rem',
                          fontWeight: 700,
                        }}
                      >
                        {editingArticle ? 'Save Changes' : 'Create Article'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 3: OPERATIONS ANALYTICS                                          */}
        {/* ==================================================================== */}
        {activeTab === 'analytics' && (
          <div>
            <div style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '18px 24px',
              border: '1px solid #e2e8f0',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                  Operational Analytics & System Metrics
                </h2>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Live metrics calculated directly from database records (resolutions, feedback ratings, article usage)
                </p>
              </div>

              <button
                onClick={loadAnalytics}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  color: '#475569',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                <RefreshCw size={14} />
                Refresh Analytics
              </button>
            </div>

            {loadingAnalytics ? (
              <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
                <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ marginTop: '8px', fontSize: '0.88rem' }}>Querying database analytics...</p>
              </div>
            ) : analytics ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Metric Summary Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  <div style={{ background: '#ffffff', borderRadius: '12px', padding: '18px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b' }}>RESOLUTION SUCCESS RATE</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10b981', marginTop: '6px' }}>
                      {(analytics.resolutionRate != null ? analytics.resolutionRate : (analytics.totalTickets > 0 ? (analytics.resolvedTickets / analytics.totalTickets) * 100 : 0)).toFixed(1)}%
                    </div>
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                      {analytics.resolvedTickets} of {analytics.totalTickets} tickets resolved
                    </span>
                  </div>

                  <div style={{ background: '#ffffff', borderRadius: '12px', padding: '18px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b' }}>AVG RESOLUTION TIME</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4f46e5', marginTop: '6px' }}>
                      {analytics.averageResolutionTimeMinutes > 0 ? `${analytics.averageResolutionTimeMinutes} min` : '< 1 min'}
                    </div>
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                      Based on ticket resolution timestamps
                    </span>
                  </div>

                  <div style={{ background: '#ffffff', borderRadius: '12px', padding: '18px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b' }}>KB ARTICLE EFFECTIVENESS</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0ea5e9', marginTop: '6px' }}>
                      {(analytics.articleEffectivenessPercentage != null ? analytics.articleEffectivenessPercentage : (analytics.articleUsefulnessRate || 0)).toFixed(1)}%
                    </div>
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                      Average rating: {analytics.averageRating ? `${analytics.averageRating.toFixed(1)} / 5 ★` : 'N/A'}
                    </span>
                  </div>

                  <div style={{ background: '#ffffff', borderRadius: '12px', padding: '18px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b' }}>ACTIVE WORKFLOWS</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f59e0b', marginTop: '6px' }}>
                      {analytics.openTickets} Open
                    </div>
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                      {analytics.inProgressTickets} in progress across team
                    </span>
                  </div>
                </div>

                {/* Category Breakdown & Top Articles */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
                  {/* Category Distribution */}
                  <div style={{ background: '#ffffff', borderRadius: '14px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Activity size={18} color="#4f46e5" />
                      Ticket Category Distribution
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {analytics.categoryDistribution && Object.entries(analytics.categoryDistribution).map(([cat, count]) => {
                        const pct = analytics.totalTickets > 0 ? (count / analytics.totalTickets) * 100 : 0;
                        return (
                          <div key={cat}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
                              <span style={{ fontWeight: 600, color: '#334155' }}>{cat}</span>
                              <span style={{ color: '#64748b' }}>{count} ({pct.toFixed(0)}%)</span>
                            </div>
                            <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                              <div style={{
                                width: `${pct}%`,
                                height: '100%',
                                background: cat === 'PAYMENT' ? '#4f46e5' : cat === 'AUTHENTICATION' ? '#0ea5e9' : cat === 'ORDER' ? '#f59e0b' : '#10b981',
                                borderRadius: '4px',
                              }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top Applied Articles */}
                  <div style={{ background: '#ffffff', borderRadius: '14px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Award size={18} color="#10b981" />
                      Most Applied Knowledge Articles
                    </h3>

                    {(analytics.frequentlyUsedArticles || analytics.topUsedArticles) && (analytics.frequentlyUsedArticles || analytics.topUsedArticles).length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {(analytics.frequentlyUsedArticles || analytics.topUsedArticles).map((art, idx) => (
                          <div key={idx} style={{
                            padding: '10px 12px',
                            background: '#f8fafc',
                            borderRadius: '8px',
                            border: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}>
                            <div>
                              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                                {art.title}
                              </div>
                              <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{art.category ? `Category: ${art.category}` : 'Knowledge Base'}</span>
                            </div>
                            <span style={{
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              background: '#dcfce7',
                              color: '#15803d',
                              padding: '2px 8px',
                              borderRadius: '6px',
                            }}>
                              Applied {art.usageCount || art.count}x
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ fontSize: '0.84rem', color: '#94a3b8' }}>No articles applied in resolutions yet.</p>
                    )}
                  </div>
                </div>

                {/* Most Recommended Articles */}
                <div style={{ background: '#ffffff', borderRadius: '14px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={18} color="#f59e0b" />
                    Top Recommended Articles by Scoring Engine
                  </h3>

                  {(analytics.frequentlyRecommendedArticles || analytics.topRecommendedArticles) && (analytics.frequentlyRecommendedArticles || analytics.topRecommendedArticles).length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
                      {(analytics.frequentlyRecommendedArticles || analytics.topRecommendedArticles).map((art, idx) => (
                        <div key={idx} style={{
                          padding: '12px',
                          background: '#f8fafc',
                          borderRadius: '8px',
                          border: '1px solid #f1f5f9',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}>
                          <div>
                            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                              {art.title}
                            </div>
                            <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{art.category ? `Category: ${art.category}` : 'Relevance Match'}</span>
                          </div>
                          <span style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            background: '#fef3c7',
                            color: '#b45309',
                            padding: '2px 8px',
                            borderRadius: '6px',
                          }}>
                            {art.recommendCount || art.count} Recommendations
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '0.84rem', color: '#94a3b8' }}>Scoring engine recommendations will appear here as tickets are inspected.</p>
                  )}
                </div>
              </div>
            ) : (
              <p style={{ color: '#94a3b8' }}>Failed to load analytics.</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
