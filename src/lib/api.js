const TOKEN_KEY = 'portfolio_admin_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(url, options = {}) {
  const token = getAuthToken();
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  getPortfolio: () => request('/api/portfolio'),
  sendContactMessage: (payload) =>
    request('/api/messages', { method: 'POST', body: JSON.stringify(payload) }),

  login: (password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ password }) }),
  verifyAuth: () => request('/api/auth/verify'),
  changePassword: (payload) =>
    request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProfile: (payload) =>
    request('/api/admin/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  uploadFile: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/api/admin/upload', { method: 'POST', body: form });
  },

  createItem: (resource, payload) =>
    request(`/api/admin/${resource}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateItem: (resource, id, payload) =>
    request(`/api/admin/${resource}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteItem: (resource, id) =>
    request(`/api/admin/${resource}/${id}`, { method: 'DELETE' }),

  getMessages: () => request('/api/admin/messages'),
  markMessageRead: (id, isRead) =>
    request(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isRead }),
    }),
  deleteMessage: (id) =>
    request(`/api/admin/messages/${id}`, { method: 'DELETE' }),

  resetSeed: () => request('/api/admin/reset-seed', { method: 'POST' }),
};
