// Dual-mode client:
// - Platform mode (default — VITE_API_URL not set): the official Base44 SDK.
//   Auth, users, entities and functions all run on the Base44 platform
//   (platform login + platform database). Used by the builder preview and
//   the published app.
// - Local mode (VITE_API_URL set in .env, e.g. http://localhost:4000): the
//   self-hosted Express + MongoDB server (the local standalone version).

import { createClient } from '@base44/sdk';

const IS_LOCAL = Boolean(import.meta.env.VITE_API_URL);
export const IS_PLATFORM = !IS_LOCAL;

/* ============ Local standalone client (Express + MongoDB) ============ */

const API = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'inv_access_token';

export const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
export const setToken = (t) => {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* ignore */ }
};

class ApiError extends Error {
  constructor(status, data) {
    super(data?.error || data?.message || `Request failed (${status})`);
    this.status = status;
    this.response = { data };
  }
}

async function req(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  let res;
  try {
    res = await fetch(`${API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch (e) {
    throw new ApiError(0, { error: 'تعذر الاتصال بالخادم', message: e.message });
  }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { error: text }; }
  if (!res.ok) throw new ApiError(res.status, data || { error: res.statusText });
  return data;
}

const localClient = {
  auth: {
    setToken,
    getToken,
    loginViaEmailPassword: async (email, password) => {
      const r = await req('/auth/login', { method: 'POST', body: { email, password }, auth: false });
      if (r?.access_token) setToken(r.access_token);
      return r;
    },
    register: async ({ email, password }) =>
      req('/auth/register', { method: 'POST', body: { email, password }, auth: false }),
    verifyOtp: async ({ email, otpCode }) => {
      const r = await req('/auth/verify-otp', { method: 'POST', body: { email, otpCode }, auth: false });
      if (r?.access_token) setToken(r.access_token);
      return r;
    },
    resendOtp: async (email) =>
      req('/auth/resend-otp', { method: 'POST', body: { email }, auth: false }),
    me: async () => req('/auth/me'),
    isAuthenticated: async () => {
      try {
        if (!getToken()) return false;
        await req('/auth/me');
        return true;
      } catch {
        return false;
      }
    },
    logout: (redirectUrl) => {
      setToken(null);
      if (redirectUrl) window.location.href = redirectUrl;
    },
    redirectToLogin: (nextUrl) => {
      const q = nextUrl && nextUrl !== '/' ? `?returnTo=${encodeURIComponent(nextUrl)}` : '';
      window.location.href = `/login${q}`;
    },
    resetPasswordRequest: async (email) =>
      req('/auth/forgot-password', { method: 'POST', body: { email }, auth: false }),
    resetPassword: async ({ resetToken, newPassword }) =>
      req('/auth/reset-password', { method: 'POST', body: { resetToken, newPassword }, auth: false }),
    changePassword: async ({ userId, currentPassword, newPassword }) =>
      req('/auth/change-password', { method: 'POST', body: { userId, currentPassword, newPassword } }),
    loginWithProvider: (provider, fromUrl) => {
      const q = fromUrl && fromUrl !== '/' ? `?returnTo=${encodeURIComponent(fromUrl)}` : '';
      window.location.href = `/login${q}`;
    },
  },
  entities: {
    User: {
      list: async () => req('/users'),
      get: async (id) => req(`/users/${id}`),
      update: async (id, data) => req(`/users/${id}`, { method: 'PUT', body: data }),
      create: async (data) => req('/users', { method: 'POST', body: data }),
      delete: async (id) => req(`/users/${id}`, { method: 'DELETE' }),
    },
  },
  users: {
    inviteUser: async (email, role) =>
      req('/users/invite', { method: 'POST', body: { email, role } }),
    pending: async () => req('/users/pending'),
    disable: async (id) => req(`/users/${encodeURIComponent(id)}/disable`, { method: 'POST' }),
    enable: async (id) => req(`/users/${encodeURIComponent(id)}/enable`, { method: 'POST' }),
    approve: async (id, data) =>
      req(`/users/${id}/approve`, { method: 'POST', body: data || {} }),
    reject: async (id, reason) =>
      req(`/users/${id}/reject`, { method: 'POST', body: { reason } }),
  },
  functions: {
    invoke: async (name, payload) => {
      const r = await req(`/functions/${name}`, { method: 'POST', body: payload || {} });
      return { data: r };
    },
  },
  analytics: { track: () => {} },
};

/* ================= Platform client (Base44 SDK) ================= */

const platform = IS_LOCAL ? null : createClient({ appId: import.meta.env.VITE_BASE44_APP_ID });

const platformClient = {
  auth: {
    setToken: (t) => platform.auth.setToken(t),
    getToken: () => {
      try { return localStorage.getItem('base44_access_token') || localStorage.getItem('token'); } catch { return null; }
    },
    loginViaEmailPassword: (email, password) => platform.auth.loginViaEmailPassword(email, password),
    register: (params) => platform.auth.register(params),
    verifyOtp: (params) => platform.auth.verifyOtp(params),
    resendOtp: (email) => platform.auth.resendOtp(email),
    me: () => platform.auth.me(),
    isAuthenticated: () => platform.auth.isAuthenticated(),
    logout: (redirectUrl) => platform.auth.logout(redirectUrl),
    redirectToLogin: (nextUrl) => {
      const q = nextUrl && nextUrl !== '/' ? `?returnTo=${encodeURIComponent(nextUrl)}` : '';
      window.location.href = `/login${q}`;
    },
    resetPasswordRequest: (email) => platform.auth.resetPasswordRequest(email),
    resetPassword: (params) => platform.auth.resetPassword(params),
    changePassword: ({ currentPassword, newPassword }) =>
      platform.auth.changePassword({ currentPassword, newPassword }),
    loginWithProvider: (provider, fromUrl) => platform.auth.loginWithProvider(provider, fromUrl),
  },
  entities: platform ? platform.entities : {},
  users: {
    inviteUser: (email, role) => platform.users.inviteUser(email, role),
    // Pending approvals only exist on the local standalone server.
    pending: async () => [],
      disable: async () => { throw new Error('إيقاف الحساب غير متاح في وضع المنصة'); },
      enable: async () => { throw new Error('تفعيل الحساب غير متاح في وضع المنصة'); },
    approve: async () => { throw new Error('غير متاح على المنصة'); },
    reject: async () => { throw new Error('غير متاح على المنصة'); },
  },
  functions: {
    invoke: (name, payload) => platform.functions.invoke(name, payload),
  },
  analytics: {
    track: (event) => platform.analytics.track(event),
  },
};

export const base44 = IS_LOCAL ? localClient : platformClient;
export default base44;