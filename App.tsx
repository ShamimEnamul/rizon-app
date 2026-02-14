/**
 * Rizon App – Email link auth, onboarding, feedback, store redirect.
 *
 * WHICH SCREEN WHEN (simple order; first match wins):
 * 1. Session not restored yet        → Loading "Loading…"
 * 2. Deep link in progress            → Loading "Signing you in…"
 * 3. Waiting for initial URL, no user → Loading "Loading…"
 * 4. Logged in (token + user)         → Home (+ onboarding once per user)
 * 5. Else                             → Login
 * @format
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OnboardingFlow } from './src/components/bottomSheets/OnboardingFlow';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { useDeepLink } from './src/hooks/useDeepLink';
import { useOnboardingDone } from './src/hooks/useOnboardingDone';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';

function LoadingScreen({ message }: { message: string }) {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#2563eb" />
      <Text style={styles.loadingText}>{message}</Text>
    </View>
  );
}

function AppContent() {
  const { token, user, setSession, isRestored } = useAuth();
  const { isOnboardingDone, isLoading: onboardingLoading, markDone } = useOnboardingDone(user?.id ?? null);
  const [pendingOnboardingAfterLogin, setPendingOnboardingAfterLogin] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // When deep link verify returns JWT + user, save session and show onboarding.
  const handleSession = useCallback(
    async (data: { token: string; user: { id: string; email: string } }) => {
      await setSession(data);
      setPendingOnboardingAfterLogin(true);
    },
    [setSession]
  );

  const { isProcessingAuthLink, hasCheckedInitialUrl } = useDeepLink(handleSession);

  // Show onboarding only once per user per device: when they just logged in via magic link
  // and we've confirmed they haven't completed it on this device (persisted in AsyncStorage).
  const showOnboarding =
    Boolean(
      pendingOnboardingAfterLogin &&
        user &&
        token &&
        !onboardingLoading &&
        !isOnboardingDone
    );

  // Clear pending flag when we discover user already completed onboarding (e.g. after
  // app restart or second magic-link login on same device).
  useEffect(() => {
    if (pendingOnboardingAfterLogin && user && !onboardingLoading && isOnboardingDone) {
      setPendingOnboardingAfterLogin(false);
    }
  }, [pendingOnboardingAfterLogin, user, onboardingLoading, isOnboardingDone]);

  const handleOnboardingComplete = useCallback(() => {
    markDone();
    setPendingOnboardingAfterLogin(false);
  }, [markDone]);

  // —— Which screen to show (see comment at top of file) ——
  if (!isRestored) return <LoadingScreen message="Loading…" />;
  if (isProcessingAuthLink) return <LoadingScreen message="Signing you in…" />;
  if (!hasCheckedInitialUrl && !token) return <LoadingScreen message="Loading…" />;

  if (token && user) {
    return (
      <View style={styles.container}>
        <HomeScreen />
        {showOnboarding && (
          <OnboardingFlow
            visible={showOnboarding}
            token={token}
            onComplete={handleOnboardingComplete}
            onFeedbackSubmitted={() => setToastMessage('Thanks for the feedback')}
          />
        )}
        {toastMessage ? (
          <View style={styles.toast}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LoginScreen onLinkSent={() => {}} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  toast: {
    position: 'absolute',
    bottom: 48,
    left: 24,
    right: 24,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#555',
  },
});

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
