import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { authApi } from '../api/auth';

type LoginScreenProps = {
  onLinkSent: (email: string) => void;
};

export function LoginScreen({ onLinkSent }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleRequestLink = useCallback(async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError('Please enter your email');
      return;
    }
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await authApi.requestLink(trimmed);
      setMessage(res.message || 'Check your email for the login link.');
      if (res.dev_link) {
        setMessage((m) => `${m} (Dev: ${res.dev_link})`);
      }
      onLinkSent(trimmed);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send link');
    } finally {
      setLoading(false);
    }
  }, [email, onLinkSent]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Sign in</Text>
        <Text style={styles.subtitle}>
          Enter your email and we'll send you a login link.
        </Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <View style={styles.buttonWrap}>
          {loading ? (
            <ActivityIndicator size="small" color="#2563eb" />
          ) : (
            <Text
              style={[styles.button, message && styles.buttonSecondary]}
              onPress={handleRequestLink}
            >
              {message ? 'Resend link' : 'Send login link'}
            </Text>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  content: {
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111',
    marginBottom: 16,
    backgroundColor: '#f9f9f9',
  },
  error: {
    color: '#dc2626',
    fontSize: 14,
    marginBottom: 12,
  },
  message: {
    color: '#059669',
    fontSize: 14,
    marginBottom: 12,
  },
  buttonWrap: {
    marginTop: 8,
    minHeight: 48,
    justifyContent: 'center',
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb',
    textAlign: 'center',
  },
  buttonSecondary: {
    color: '#059669',
  },
});
