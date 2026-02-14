import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { API_BASE_URL } from '../config';

/** Backend response wrapper: { data, message, success } */
type ApiWrapper<T> = { data: T; message?: string; success?: boolean };

const BASE_URL = `${API_BASE_URL.replace(/\/$/, '')}/api/v1`;

/** Shared axios instance; all API calls use this. */
export const axiosClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.response.use(
  (res: AxiosResponse<ApiWrapper<unknown>>) => {
    if (__DEV__) {
      console.log('[API]', res.config.method?.toUpperCase(), res.config.url, res.status, res.data);
    }
    return res;
  },
  (err: AxiosError<ApiWrapper<{ error?: string }> & { message?: string }>) => {
    if (__DEV__) {
      console.log('[API]', err.config?.method?.toUpperCase(), err.config?.url, err.response?.status, err.response?.data);
    }
    const body = err.response?.data;
    const message =
      (body && typeof (body as { message?: string }).message === 'string' ? (body as { message: string }).message : null) ||
      (body?.data?.error && typeof body.data.error === 'string' ? body.data.error : null) ||
      err.message ||
      'Request failed';
    return Promise.reject(new Error(message));
  }
);

function path(p: string) {
  return p.replace(/^\//, '');
}

/** Auth header for protected routes. */
export function authHeader(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

/** Unwrap backend { data, success, message } and return data; throw on success === false. */
function unwrap<T>(res: AxiosResponse<ApiWrapper<T>>): T {
  const body = res.data;
  if (body && typeof (body as ApiWrapper<T>).success === 'boolean' && !(body as ApiWrapper<T>).success) {
    const msg = (body as { message?: string }).message || 'Request failed';
    throw new Error(msg);
  }
  if (body && typeof (body as ApiWrapper<T>).data !== 'undefined') {
    return (body as ApiWrapper<T>).data;
  }
  return res.data as unknown as T;
}

/** GET request; returns unwrapped response data. */
export async function get<T>(url: string, token?: string): Promise<T> {
  const res = await axiosClient.get<ApiWrapper<T>>(path(url), token ? authHeader(token) : {});
  return unwrap(res);
}

/** POST request; returns unwrapped response data. */
export async function post<T>(url: string, body: object, token?: string): Promise<T> {
  const res = await axiosClient.post<ApiWrapper<T>>(path(url), body, token ? authHeader(token) : {});
  return unwrap(res);
}

/** Legacy api object (uses axios under the hood). */
export const api = {
  get: <T>(url: string, token?: string) => get<T>(url, token),
  post: <T>(url: string, body: object, token?: string) => post<T>(url, body, token),
};
