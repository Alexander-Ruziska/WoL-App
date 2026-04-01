import { useEffect, useState } from 'react';

import { loadDevices, persistDevices } from '../services/deviceStorage';
import type { Device, DeviceFormValues } from '../types/device';
import { normalizeMacAddress, validateDevice } from '../utils/deviceValidation';

const createDeviceFromValues = (values: DeviceFormValues, existingId?: string): Device => {
  const now = new Date().toISOString();

  return {
    id: existingId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: values.name.trim(),
    macAddress: normalizeMacAddress(values.macAddress),
    relayUrl: values.relayUrl.trim(),
    statusIp: values.statusIp?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };
};

export const useDevices = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    loadDevices()
      .then((storedDevices) => {
        if (isMounted) {
          setDevices(storedDevices);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const saveDevice = async (values: DeviceFormValues, existingId?: string) => {
    const validationMessage = validateDevice(values);
    if (validationMessage) {
      throw new Error(validationMessage);
    }

    const nextDevices = (() => {
      if (!existingId) {
        return [createDeviceFromValues(values), ...devices];
      }

      return devices.map((device) => {
        if (device.id !== existingId) {
          return device;
        }

        return {
          ...device,
          name: values.name.trim(),
          macAddress: normalizeMacAddress(values.macAddress),
          relayUrl: values.relayUrl.trim(),
          statusIp: values.statusIp?.trim() || undefined,
          updatedAt: new Date().toISOString(),
        };
      });
    })();

    setDevices(nextDevices);
    await persistDevices(nextDevices);
  };

  const removeDevice = async (id: string) => {
    const nextDevices = devices.filter((device) => device.id !== id);
    setDevices(nextDevices);
    await persistDevices(nextDevices);
  };

  return {
    devices,
    isLoading,
    saveDevice,
    removeDevice,
  };
};