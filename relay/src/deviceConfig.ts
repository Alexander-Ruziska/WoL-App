import { readFile } from 'node:fs/promises';

import { z } from 'zod';

const deviceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  macAddress: z.string().min(12),
  broadcastAddress: z.string().optional(),
  port: z.number().int().positive().optional(),
});

const deviceConfigSchema = z.array(deviceSchema);

export type RelayDevice = z.infer<typeof deviceSchema>;

export const loadConfiguredDevices = async (filePath: string) => {
  try {
    const raw = await readFile(filePath, 'utf8');
    return deviceConfigSchema.parse(JSON.parse(raw));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return [] as RelayDevice[];
    }

    throw error;
  }
};