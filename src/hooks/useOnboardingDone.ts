import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Persisted per user (key includes userId); AsyncStorage is device-local, so effectively once per user per device. */
const PREFIX = '@rizon_onboarding_done_';

export function useOnboardingDone(userId: string | null) {
  const [done, setDone] = useState<boolean | null>(null);

  const key = userId ? `${PREFIX}${userId}` : null;

  useEffect(() => {
    if (!key) {
      setDone(null);
      return;
    }
    let cancelled = false;
    AsyncStorage.getItem(key)
      .then((v) => {
        if (!cancelled) setDone(v === '1');
      })
      .catch(() => {
        if (!cancelled) setDone(false);
      });
    return () => { cancelled = true; };
  }, [key]);

  const markDone = useCallback(async () => {
    if (!key) return;
    await AsyncStorage.setItem(key, '1');
    setDone(true);
  }, [key]);

  return { isOnboardingDone: done === true, isLoading: done === null, markDone };
}
