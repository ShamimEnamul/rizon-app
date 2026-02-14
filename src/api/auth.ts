import { get, post } from './client';

export type RequestLinkResponse = { success: boolean; message: string; dev_link?: string };
export type VerifyTokenResponse = {
  token: string;
  user: { id: string; email: string };
  first_time_user?: boolean;
};

/**
 * 1. Request magic link: POST api/v1/auth/request-link { "email": "..." }
 * 2. User opens link (e.g. https://rizon/verify?email=...&token=...)
 * 3. App calls POST api/v1/auth/verify { "token", "email", "device_id" } → returns JWT + user.
 */
function logResponse<T>(label: string, data: T): T {
  if (__DEV__) console.log(`[Auth] ${label}`, data);
  return data;
}

export const authApi = {
  requestLink: (email: string) =>
    post<RequestLinkResponse>('auth/request-link', { email }).then((res) => logResponse('requestLink', res)),

  /** POST auth/verify with token from link, email from link, and device_id from app. Returns JWT + user. */
  verifyToken: (token: string, email: string, deviceId: string) =>
    post<VerifyTokenResponse>('auth/verify', { token, email, device_id: deviceId }).then((res) => logResponse('verifyToken', res)),

  me: (token: string) =>
    get<{ user: { id: string; email: string } }>('auth/me', token).then((res) => logResponse('me', res)),
};
