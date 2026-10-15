const API_BASE = '/api';

export const api = {
  getToken() {
    return localStorage.getItem('token');
  },

  setToken(token) {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  },

  getUser() {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  },

  setUser(user) {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (res.status === 401) {
      // Unauthorized: remove stale token
      this.logout();
      window.dispatchEvent(new Event('auth:unauthorized'));
    }

    return res;
  },

  async checkBackendHealth() {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${API_BASE}/articles`, { signal: controller.signal });
      clearTimeout(id);
      return res.ok;
    } catch {
      return false;
    }
  },

  // Auth Endpoints
  async login({ username, password, requiredRole }) {
    const payload = { username, password };
    if (requiredRole && requiredRole !== 'ALL' && requiredRole !== 'ANY') {
      payload.requiredRole = requiredRole;
    }
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success && data.token) {
      this.setToken(data.token);
      this.setUser({
        id: data.userId,
        username: data.username,
        fullName: data.fullName,
        role: data.role,
        customerId: data.customerId,
        email: data.email,
        company: data.company,
      });
    }
    return { ok: res.ok, status: res.status, data };
  },

  async registerCustomer({ name, email, password, company, phone }) {
    const res = await fetch(`${API_BASE}/auth/register-customer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, company, phone }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success && data.token) {
      this.setToken(data.token);
      this.setUser({
        id: data.userId,
        username: data.username,
        fullName: data.fullName,
        role: data.role,
        customerId: data.customerId,
        email: data.email,
        company: data.company,
      });
    }
    return { ok: res.ok, status: res.status, data };
  },

  async getCurrentUser() {
    const res = await this.request('/auth/me');
    if (res.ok) {
      return await res.json();
    }
    return null;
  },

  // Tickets
  async getAllTickets(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'ALL') params.append('status', filters.status);
    if (filters.category && filters.category !== 'ALL') params.append('category', filters.category);
    if (filters.priority && filters.priority !== 'ALL') params.append('priority', filters.priority);
    if (filters.assignment && filters.assignment !== 'ALL') params.append('assignment', filters.assignment);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const res = await this.request(`/tickets${queryString}`);
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch tickets');
  },

  async getMyTickets() {
    const res = await this.request('/tickets/my-tickets');
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch customer tickets');
  },

  async getMySummary() {
    const res = await this.request('/tickets/my-summary');
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch customer summary');
  },

  async getTicketById(id) {
    const res = await this.request(`/tickets/${id}`);
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch ticket');
  },

  async createTicket(ticketData) {
    const res = await this.request('/tickets', {
      method: 'POST',
      body: JSON.stringify(ticketData),
    });
    if (res.ok) return await res.json();
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to create ticket');
  },

  async assignTicket(id, agentId = null) {
    const query = agentId ? `?agentId=${agentId}` : '';
    const res = await this.request(`/tickets/${id}/assign${query}`, {
      method: 'PATCH',
    });
    if (res.ok) return await res.json();
    throw new Error('Failed to assign ticket');
  },

  async updateTicketStatus(id, status) {
    const res = await this.request(`/tickets/${id}/status?status=${encodeURIComponent(status)}`, {
      method: 'PATCH',
    });
    if (res.ok) return await res.json();
    throw new Error('Failed to update ticket status');
  },

  // Recommendations
  async getRecommendations(ticketId) {
    const res = await this.request(`/tickets/${ticketId}/recommendations`);
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch recommendations');
  },

  // Resolutions & Feedback
  async resolveTicket(resolutionData) {
    const res = await this.request('/resolutions', {
      method: 'POST',
      body: JSON.stringify(resolutionData),
    });
    if (res.ok) return await res.json();
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to resolve ticket');
  },

  async getResolutionForTicket(ticketId) {
    const res = await this.request(`/resolutions/ticket/${ticketId}`);
    if (res.status === 204) return null;
    if (res.ok) return await res.json();
    return null;
  },

  async submitFeedback(feedbackData) {
    const res = await this.request('/resolutions/feedback', {
      method: 'POST',
      body: JSON.stringify(feedbackData),
    });
    if (res.ok) return await res.json();
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to submit feedback');
  },

  // Knowledge Articles
  async getArticles(params = {}) {
    const urlParams = new URLSearchParams();
    if (params.search) urlParams.append('search', params.search);
    if (params.categoryId) urlParams.append('categoryId', params.categoryId);
    if (params.publishedOnly !== undefined) urlParams.append('publishedOnly', params.publishedOnly);

    const queryString = urlParams.toString() ? `?${urlParams.toString()}` : '';
    const res = await this.request(`/articles${queryString}`);
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch articles');
  },

  async getArticleById(id) {
    const res = await this.request(`/articles/${id}`);
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch article');
  },

  async createArticle(article, categoryId) {
    const res = await this.request(`/articles?categoryId=${categoryId}`, {
      method: 'POST',
      body: JSON.stringify(article),
    });
    if (res.ok) return await res.json();
    throw new Error('Failed to create article');
  },

  async updateArticle(id, article, categoryId = null) {
    const query = categoryId ? `?categoryId=${categoryId}` : '';
    const res = await this.request(`/articles/${id}${query}`, {
      method: 'PUT',
      body: JSON.stringify(article),
    });
    if (res.ok) return await res.json();
    throw new Error('Failed to update article');
  },

  async togglePublish(id) {
    const res = await this.request(`/articles/${id}/publish`, {
      method: 'PATCH',
    });
    if (res.ok) return await res.json();
    throw new Error('Failed to toggle article publish status');
  },

  async getCategories() {
    const res = await this.request('/articles/categories');
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch categories');
  },

  // Analytics
  async getAnalyticsSummary() {
    const res = await this.request('/analytics/summary');
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch analytics summary');
  },

  // Customers
  async getCustomers() {
    const res = await this.request('/customers');
    if (res.ok) return await res.json();
    throw new Error('Failed to fetch customers');
  },
};
