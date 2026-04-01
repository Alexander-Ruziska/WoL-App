import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Device } from '../types/device';

const STORAGE_KEY = 'wol-relay/devices';

export const loadDevices = async () => {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [] as Device[];
  }

  try {
    const parsed = JSON.parse(raw) as Device[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [] as Device[];
  }
};

export const persistDevices = async (devices: Device[]) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
};