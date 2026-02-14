import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CustomInput } from '../CustomInput';
import { PrimaryButton } from '../PrimaryButton';

type FeedbackSheetProps = {
  onSubmit: (text: string) => Promise<void>;
  onSuccess: () => void;
};

export function FeedbackSheet({ onSubmit, onSuccess }: FeedbackSheetProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setError(null);
    setLoading(true);
    try {
      await onSubmit(trimmed);
      setLoading(false);
      onSuccess();
    } catch (e) {
      setLoading(false);
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    }
  }, [text, onSubmit, onSuccess]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Help us improve Rizon</Text>
      <Text style={styles.subtitle}>
        Tell us what didn't feel right, we read every message.
      </Text>
      <CustomInput
        value={text}
        onChangeText={setText}
        placeholder="Type your feedback here..."
        editable={!loading}
        containerStyle={styles.inputWrap}
        placeholderTextColor="#9ca3af"
      />
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}
      <PrimaryButton
        title="Send feedback"
        variant="dark"
        loading={loading}
        disabled={!text.trim() || loading}
        onPress={handleSubmit}
        style={styles.sendButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    paddingBottom: 34,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 20,
    lineHeight: 24,
    textAlign: 'center',
  },
  inputWrap: {
    marginBottom: 20,
    backgroundColor: '#fff',
    borderColor: '#e5e7eb',
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 120,
  },
  error: {
    color: '#dc2626',
    fontSize: 14,
    marginBottom: 12,
  },
  sendButton: {
    borderRadius: 14,
  },
});
