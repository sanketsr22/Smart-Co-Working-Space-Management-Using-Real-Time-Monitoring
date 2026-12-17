const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const TOKEN_KEY = 'workatlas_jwt_token';

export function getApiBase() {
  return API_BASE;
}

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getOAuthUrl(provider) {
  return `${API_BASE}/api/auth/${provider}`;
}

async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  health: () => apiRequest('/api/health'),
  getSpaces: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)) {
        qs.set(k, Array.isArray(v) ? v.join(',') : String(v));
      }
    });
    const q = qs.toString();
    return apiRequest(`/api/spaces${q ? `?${q}` : ''}`);
  },
  getSpaceDetail: (id) => apiRequest(`/api/spaces/${encodeURIComponent(id)}`),
  getSpaceAvailability: (id) => apiRequest(`/api/spaces/${encodeURIComponent(id)}/availability`),
  submitSpaceReview: (id, payload) =>
    apiRequest(`/api/spaces/${encodeURIComponent(id)}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),
  updateSpaceSchedule: (id, payload) =>
    apiRequest(`/api/spaces/${encodeURIComponent(id)}/schedule`, { method: 'PATCH', body: JSON.stringify(payload) }),
  smartMatchSpaces: (profile) =>
    apiRequest('/api/spaces/match', { method: 'POST', body: JSON.stringify(profile) }),
  getKpis: () => apiRequest('/api/spaces/kpis'),
  logSearch: (payload) =>
    apiRequest('/api/spaces/search-log', { method: 'POST', body: JSON.stringify(payload) }),
  createSpace: (payload) =>
    apiRequest('/api/spaces', { method: 'POST', body: JSON.stringify(payload) }),
  updateSpace: (id, payload) =>
    apiRequest(`/api/spaces/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSpace: (id) =>
    apiRequest(`/api/spaces/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  updateSpaceAvailability: (id, payload) =>
    apiRequest(`/api/spaces/${encodeURIComponent(id)}/availability`, { method: 'PATCH', body: JSON.stringify(payload) }),

  register: (payload) =>
    apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => apiRequest('/api/auth/me'),
  updateProfile: (payload) =>
    apiRequest('/api/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  savePreferences: (prefs) =>
    apiRequest('/api/auth/preferences', { method: 'PUT', body: JSON.stringify(prefs) }),

  getMyBookings: () => apiRequest('/api/bookings/mine'),
  getProviderBookings: () => apiRequest('/api/bookings/provider'),
  createBooking: (payload) =>
    apiRequest('/api/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateBookingStatus: (id, status, providerResponse) =>
    apiRequest(`/api/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, providerResponse })
    }),
  respondToBooking: (id, providerResponse) =>
    apiRequest(`/api/bookings/${encodeURIComponent(id)}/respond`, { method: 'PATCH', body: JSON.stringify({ providerResponse }) }),
  cancelBooking: (id) =>
    apiRequest(`/api/bookings/${encodeURIComponent(id)}/cancel`, { method: 'PATCH' }),

  getMyInquiries: () => apiRequest('/api/inquiries/mine'),
  getProviderInquiries: () => apiRequest('/api/inquiries/provider'),
  createInquiry: (payload) =>
    apiRequest('/api/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  updateInquiry: (id, payload) =>
    apiRequest(`/api/inquiries/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getDirectory: () => apiRequest('/api/connections/directory'),
  getConnections: () => apiRequest('/api/connections'),
  createConnection: (payload) =>
    apiRequest('/api/connections', { method: 'POST', body: JSON.stringify(payload) }),
  updateConnection: (id, payload) =>
    apiRequest(`/api/connections/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getMyNotifications: () => apiRequest('/api/notifications/mine'),

  getMySupportTickets: () => apiRequest('/api/support/tickets/mine'),
  createSupportTicket: (payload) =>
    apiRequest('/api/support/tickets', { method: 'POST', body: JSON.stringify(payload) }),
  updateSupportTicket: (id, payload) =>
    apiRequest(`/api/support/tickets/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getAdminOverview: () => apiRequest('/api/admin/overview'),
  adminUpdateUser: (id, payload) =>
    apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminVerifySpace: (id, verified) =>
    apiRequest(`/api/admin/spaces/${encodeURIComponent(id)}/verify`, { method: 'PATCH', body: JSON.stringify({ verified }) }),
  adminDeleteSpace: (id) =>
    apiRequest(`/api/admin/spaces/${encodeURIComponent(id)}`, { method: 'DELETE' })
};
