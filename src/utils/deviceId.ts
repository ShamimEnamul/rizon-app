import AsyncStorage from '@react-native-async-storage/async-storage';

const DEVICE_ID_KEY = '@rizon_device_id';

/** Returns a persistent device id (UUID), same for this app install. */
export async function getDeviceId(): Promise<string> {
  let id = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = 'device-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
    await AsyncStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}
