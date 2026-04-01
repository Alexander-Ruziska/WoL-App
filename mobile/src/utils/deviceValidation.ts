import type { DeviceFormValues } from '../types/device';

const MAC_ADDRESS_PATTERN = /^([0-9a-fA-F]{2}[:-]){5}[0-9a-fA-F]{2}$/;

export const normalizeMacAddress = (value: string) =>
  value
    .trim()
    .replace(/-/g, ':')
    .toUpperCase();

export const validateDevice = (values: DeviceFormValues) => {
  if (!values.name.trim()) {
    return 'Device name is required.';
  }

  const normalizedMacAddress = normalizeMacAddress(values.macAddress);
  if (!MAC_ADDRESS_PATTERN.test(normalizedMacAddress)) {
    return 'Use a valid MAC address such as 00:11:22:33:44:55.';
  }

  try {
    const relayUrl = new URL(values.relayUrl.trim());
    if (!['http:', 'https:'].includes(relayUrl.protocol)) {
      return 'Relay URL must start with http:// or https://.';
    }
  } catch {
    return 'Relay URL must be a valid URL.';
  }

  if (values.statusIp?.trim()) {
    const statusIp = values.statusIp.trim();
    const ipPattern = /^(localhost|\d{1,3}(?:\.\d{1,3}){3})$/;
    if (!ipPattern.test(statusIp)) {
      return 'Optional status IP should be an IPv4 address or localhost.';
    }
  }

  return null;
};