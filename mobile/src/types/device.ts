export type Device = {
  id: string;
  name: string;
  macAddress: string;
  relayUrl: string;
  statusIp?: string;
  createdAt: string;
  updatedAt: string;
};

export type DeviceFormValues = {
  name: string;
  macAddress: string;
  relayUrl: string;
  statusIp?: string;
};