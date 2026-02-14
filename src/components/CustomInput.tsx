import React from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

type CustomInputProps = TextInputProps & {
  containerStyle?: object;
};

export function CustomInput({ containerStyle, style, ...props }: CustomInputProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor="#999"
        multiline
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    backgroundColor: '#f9f9f9',
    minHeight: 120,
  },
  input: {
    padding: 16,
    fontSize: 16,
    color: '#111',
    textAlignVertical: 'top',
  },
});
