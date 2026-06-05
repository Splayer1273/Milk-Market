import { apiGet, apiPatch, apiPost } from './api/client';

export const authService = {
  login: (credentials) => apiPost('/auth/login', credentials),
  logout: (refreshToken) => apiPost('/auth/logout', { refreshToken }),
  refresh: (refreshToken) => apiPost('/auth/refresh', { refreshToken }),
  forgotPassword: (mobile) => apiPost('/auth/forgot-password', { mobile }),
  resetPassword: (payload) => apiPost('/auth/reset-password', payload),
  getProfile: () => apiGet('/auth/profile'),
  updatePreferences: (prefs) => apiPatch('/auth/preferences', prefs),
};
