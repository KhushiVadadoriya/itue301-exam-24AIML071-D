const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!response.ok) {
    throw new ApiError(result?.message || `Request failed (${response.status})`, response.status);
  }
  return result;
}

export const authApi = {
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  register: (details) => apiRequest('/auth/register', { method: 'POST', body: details }),
};

export const doctorApi = {
  list: () => apiRequest('/doctors'),
};

export const appointmentApi = {
  create: (details, token) => apiRequest('/appointments', { method: 'POST', body: details, token }),
  listMine: (token) => apiRequest('/appointments/my', { token }),
  cancel: (id, token) => apiRequest(`/appointments/${encodeURIComponent(id)}/cancel`, { method: 'PATCH', token }),
};
