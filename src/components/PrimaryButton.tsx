import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';

type PrimaryButtonProps = TouchableOpacityProps & {
  title: string;
  loading?: boolean;
  /** 'primary' = blue (default), 'dark' = black, 'outline' = white with border */
  variant?: 'primary' | 'dark' | 'outline';
};

export function PrimaryButton({
  title,
  loading,
  disabled,
  variant = 'primary',
  style,
  ...props
}: PrimaryButtonProps) {
  const isOutline = variant === 'outline';
  const isDark = variant === 'dark';
  const buttonStyle = [
    styles.button,
    isDark && styles.buttonDark,
    isOutline && styles.buttonOutline,
    (disabled || loading) && styles.buttonDisabled,
  ];
  const textStyle = [
    styles.title,
    isOutline && styles.titleOutline,
  ];

  return (
    <TouchableOpacity
      style={[buttonStyle, style]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? '#111' : '#fff'} />
      ) : (
        <Text style={textStyle}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonDark: {
    backgroundColor: '#111',
  },
  buttonOutline: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#d1d5db',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  titleOutline: {
    color: '#111',
  },
});
