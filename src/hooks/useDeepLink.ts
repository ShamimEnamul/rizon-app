/**
 * DEEP LINK FLOW (matches backend rizon-api):
 * 1. User requests link: POST v1/auth/request-link { email } → backend emails link.
 * 2. Link is myapp://rizon/verify?email=...&token=... (user opens it → app opens).
 * 3. We parse email and token from the URL, get device_id from app storage.
 * 4. We call POST auth/verify { token, email, device_id } → backend returns JWT + user.
 * 5. We save session and show Home (+ onboarding if first time).
 *
 * This hook: listens for the URL, parses token+email, calls verifyToken, then onSession(data).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { authApi } from '../api/auth';
import { AUTH_DEEPLINK_SCHEME, AUTH_DEEPLINK_HOST, AUTH_DEEPLINK_PATH } from '../config';
import { getDeviceId } from '../utils/deviceId';

export type AuthParamsFromUrl = { token: string; email: string };

function parseQueryOrFragment(str: string): Record<string, string> {
  const params: Record<string, string> = {};
  str.split('&').forEach((pair) => {
    const i = pair.indexOf('=');
    if (i === -1) return;
    const key = decodeURIComponent(pair.slice(0, i).trim());
    const value = decodeURIComponent(pair.slice(i + 1).trim());
    if (key) params[key] = value;
  });
  return params;
}

/**
 * Parse token and email from deep link URL.
 * Supports:
 * - myapp://rizon/verify?token=...&email=... (email must be encoded: %40 for @)
 * - myapp://rizon/verify?token=...#email=... (fragment avoids Android truncation)
 */
export function parseAuthParamsFromUrl(url: string): AuthParamsFromUrl | null {
  try {
    let decodedUrl = decodeURIComponent(url);
    console.warn('heree url', decodeURIComponent(url));
    if (!decodedUrl || typeof decodedUrl !== 'string') return null;
    const normalized = decodedUrl.trim();
    const basePrefix = `${AUTH_DEEPLINK_SCHEME}://${AUTH_DEEPLINK_HOST}${AUTH_DEEPLINK_PATH}`;
    if (!normalized.startsWith(basePrefix)) return null;
    const rest = normalized.slice(basePrefix.length);
    if (!rest.startsWith('?') && !rest.startsWith('#')) return null;

    const params: Record<string, string> = {};
    const hashIndex = rest.indexOf('#');
    if (hashIndex === -1) {
      const query = rest.startsWith('?') ? rest.slice(1) : rest;
      Object.assign(params, parseQueryOrFragment(query));
    } else {
      const query = rest.slice(1, hashIndex);
      const fragment = rest.slice(hashIndex + 1);
      Object.assign(params, parseQueryOrFragment(query), parseQueryOrFragment(fragment));
    }
    const token = params.token?.trim();
    const email = params.email?.trim();
    if (!token || !email) return null;
    return { token, email };
  } catch {
    return null;
  }
}

export function useDeepLink(onSession: (data: { token: string; user: { id: string; email: string } }) => void) {
  const onSessionRef = useRef(onSession);
  onSessionRef.current = onSession;
  const [isProcessingAuthLink, setIsProcessingAuthLink] = useState(false);
  const [hasCheckedInitialUrl, setHasCheckedInitialUrl] = useState(false);

  const handleUrl = useCallback((url: string | null) => {
    console.warn('urlddd', url);
    if (!url) return;
    const params = parseAuthParamsFromUrl(url);
    if (!params) return;
    setIsProcessingAuthLink(true);
    getDeviceId()
      .then((deviceId) => authApi.verifyToken(params.token, params.email, deviceId))
      .then((data) => onSessionRef.current(data))
      .catch(() => {})
      .finally(() => setIsProcessingAuthLink(false));
  }, []);

  useEffect(() => {
    Linking.getInitialURL().then((url) => {
      console.warn('urlsssss', url);
      handleUrl(url);
      setHasCheckedInitialUrl(true);
    });
    const sub = Linking.addEventListener('url', (e) => handleUrl(e.url));
    return () => sub.remove();
  }, [handleUrl]);

  return { isProcessingAuthLink, hasCheckedInitialUrl };
}
