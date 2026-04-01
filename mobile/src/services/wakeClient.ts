import type { Device } from '../types/device';

type WakeResponse = {
  ok?: boolean;
  message?: string;
};

const buildWakeUrl = (device: Device) => {
  const relayUrl = new URL(device.relayUrl);
  relayUrl.searchParams.set('mac', device.macAddress);
  return relayUrl.toString();
};

export const wakeDeviceThroughRelay = async (device: Device) => {
  const response = await fetch(buildWakeUrl(device), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  let payload: WakeResponse | null = null;

  try {
    payload = (await response.json()) as WakeResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(payload?.message || 'The relay rejected the wake request.');
  }

  return payload || { ok: true, message: `${device.name} wake request sent.` };
};