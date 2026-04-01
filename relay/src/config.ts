import path from 'node:path';

import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default('0.0.0.0'),
  BROADCAST_ADDRESS: z.string().default('255.255.255.255'),
  WOL_PORT: z.coerce.number().int().positive().default(9),
  WOL_PACKET_COUNT: z.coerce.number().int().positive().default(3),
  WOL_INTERVAL_MS: z.coerce.number().int().positive().default(100),
  ALLOWED_ORIGIN: z.string().default('*'),
  DEVICE_CONFIG_PATH: z.string().default(path.join(process.cwd(), 'config', 'devices.json')),
});

const parsedEnv = envSchema.parse(process.env);

export const relayConfig = {
  port: parsedEnv.PORT,
  host: parsedEnv.HOST,
  defaultBroadcastAddress: parsedEnv.BROADCAST_ADDRESS,
  defaultPort: parsedEnv.WOL_PORT,
  packetCount: parsedEnv.WOL_PACKET_COUNT,
  intervalMs: parsedEnv.WOL_INTERVAL_MS,
  allowedOrigin: parsedEnv.ALLOWED_ORIGIN,
  deviceConfigPath: parsedEnv.DEVICE_CONFIG_PATH,
};