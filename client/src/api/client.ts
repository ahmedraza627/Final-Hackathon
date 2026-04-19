import axios, { type InternalAxiosRequestConfig } from 'axios';
import type { ApiErrorBody, ApiSuccess } from './types';

const ACCESS_STORAGE_KEY = 'helplytics_access_token';

export const defaultApiBaseUrl = 'http://localhost:5000/api';

export function getStoredAccessToken(): string | null {
  return localStorage.getItem(ACCESS_STORAGE_KEY);
}

export function setStoredAccessToken(token: string | null): void {
  if (!token) {
    localStorage.removeItem(ACCESS_STORAGE_KEY);
    return;
  }
  localStorage.setItem(ACCESS_STORAGE_KEY, token);
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? defaultApiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

type AuthAwareConfig = InternalAxiosRequestConfig & { skipAuth?: boolean; _retry?: boolean };

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = api
      .post<ApiSuccess<{ accessToken: string }>>('/v1/auth/refresh', {}, { skipAuth: true })
      .then((res) => {
        const next = res.data.data.accessToken;
        setStoredAccessToken(next);
        return next;
      })
      .catch(() => {
        setStoredAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

api.interceptors.request.use((config) => {
  const typed = config as AuthAwareConfig;
  if (typed.skipAuth) {
    return config;
  }
  const token = getStoredAccessToken();
  if (token) {
    typed.headers.Authorization = `Bearer ${token}`;
  }
  return typed;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as AuthAwareConfig | undefined;
    const status = error.response?.status as number | undefined;

    if (!original || original.skipAuth || original._retry) {
      return Promise.reject(error);
    }

    if (status === 401 && !original.url?.includes('/v1/auth/refresh')) {
      original._retry = true;
      const next = await refreshAccessToken();
      if (next) {
        original.headers.Authorization = `Bearer ${next}`;
        return api(original);
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as ApiErrorBody | undefined;
    if (data && data.success === false && data.error?.message) {
      return data.error.message;
    }
    if (typeof err.message === 'string') {
      return err.message;
    }
  }
  return 'Something went wrong';
}
