import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { z } from 'zod';
import { wake } from 'wake_on_lan';

import { relayConfig } from './config';
import { loadConfiguredDevices } from './deviceConfig';

const app = express();

const macAddressSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/-/g, ':').toUpperCase())
  .refine((value) => /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(value), {
    message: 'Invalid MAC address.',
  });

const wakeRequestSchema = z
  .object({
    mac: z.string().optional(),
    id: z.string().optional(),
  })
  .refine((value) => Boolean(value.mac || value.id), {
    message: 'Provide either mac or id.',
  });

app.use(cors({ origin: relayConfig.allowedOrigin }));
app.use(express.json());
app.use(morgan('tiny'));

app.get('/health', async (_request, response, next) => {
  try {
    const configuredDevices = await loadConfiguredDevices(relayConfig.deviceConfigPath);

    response.json({
      ok: true,
      service: 'wol-relay',
      configuredDeviceCount: configuredDevices.length,
    });
  } catch (error) {
    next(error);
  }
});

app.get('/devices', async (_request, response, next) => {
  try {
    const configuredDevices = await loadConfiguredDevices(relayConfig.deviceConfigPath);
    response.json({ ok: true, devices: configuredDevices });
  } catch (error) {
    next(error);
  }
});

app.get('/wake', async (request, response, next) => {
  try {
    const parsedRequest = wakeRequestSchema.parse(request.query);
    const configuredDevices = await loadConfiguredDevices(relayConfig.deviceConfigPath);

    const configuredDevice = parsedRequest.id
      ? configuredDevices.find((device) => device.id === parsedRequest.id)
      : undefined;

    const macAddress = macAddressSchema.parse(parsedRequest.mac ?? configuredDevice?.macAddress);
    const broadcastAddress = configuredDevice?.broadcastAddress ?? relayConfig.defaultBroadcastAddress;
    const port = configuredDevice?.port ?? relayConfig.defaultPort;

    await new Promise<void>((resolve, reject) => {
      wake(
        macAddress,
        {
          address: broadcastAddress,
          port,
          num_packets: relayConfig.packetCount,
          interval: relayConfig.intervalMs,
        },
        (error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        },
      );
    });

    response.json({
      ok: true,
      message: `Wake packet sent to ${macAddress} via ${broadcastAddress}:${port}.`,
      macAddress,
      broadcastAddress,
      port,
    });
  } catch (error) {
    next(error);
  }
});

app.post('/shutdown', (_request, response) => {
  response.status(501).json({
    ok: false,
    message: 'Shutdown is reserved for a future relay release.',
  });
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  const message = error instanceof z.ZodError ? error.issues[0]?.message : error instanceof Error ? error.message : 'Internal server error.';
  const statusCode = error instanceof z.ZodError ? 400 : 500;

  response.status(statusCode).json({
    ok: false,
    message,
  });
});

app.listen(relayConfig.port, relayConfig.host, () => {
  console.log(`WoL relay listening on http://${relayConfig.host}:${relayConfig.port}`);
});