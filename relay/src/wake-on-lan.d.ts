declare module 'wake_on_lan' {
  export function wake(
    macAddress: string,
    options:
      | {
          address?: string;
          num_packets?: number;
          interval?: number;
          port?: number;
        }
      | undefined,
    callback?: (error?: Error | null) => void,
  ): void;
}