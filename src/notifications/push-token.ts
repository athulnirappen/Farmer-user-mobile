import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Device from 'expo-device';
import {
  AndroidImportance,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { Platform } from 'react-native';

import { api } from '@/api/client';

// Expo Go can't receive pushes on Android, and emulators have no push service
const canUsePush = () =>
  Device.isDevice && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

// The token this phone registered, so sign-out can remove exactly that one
let registeredToken: string | null = null;

export const registerForPush = async () => {
  if (!canUsePush()) return;

  if (Platform.OS === 'android') {
    // Same id the server sends with, so order alerts arrive as high-priority with sound
    await setNotificationChannelAsync('orders', {
      name: 'Orders',
      importance: AndroidImportance.HIGH,
      sound: 'default',
    });
  }

  let { status } = await getPermissionsAsync();
  if (status !== 'granted') ({ status } = await requestPermissionsAsync());
  // Refusing is fine: the badges inside the app still show new orders
  if (status !== 'granted') return;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const { data: token } = await getExpoPushTokenAsync({ projectId });
  await api('/users/me/push-tokens', { method: 'POST', body: { token } });
  registeredToken = token;
};

// Called before signing out, while the session can still prove whose token it is
export const unregisterPush = async () => {
  if (!registeredToken) return;
  const token = registeredToken;
  registeredToken = null;
  await api('/users/me/push-tokens', { method: 'DELETE', body: { token } }).catch(() => undefined);
};
