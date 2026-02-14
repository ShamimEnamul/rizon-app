// Point to your backend. Use 10.0.2.2 for Android emulator to reach host localhost.
import { Platform } from 'react-native';

const getBaseURL = () => {
  if (__DEV__) {
    return Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';
  }
  return 'https://localhost:8080';
};

export const API_BASE_URL = getBaseURL();

// Deep link from backend email: https://rizon/verify?email=...&token=...
export const AUTH_DEEPLINK_SCHEME = 'https';
export const AUTH_DEEPLINK_HOST = 'rizon';
export const AUTH_DEEPLINK_PATH = '/auth/verify';
