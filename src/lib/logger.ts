import 'server-only';

function describe(err: unknown): unknown {
  return err instanceof Error ? { name: err.name, message: err.message, stack: err.stack } : err;
}

export const logger = {
  info(msg: string, meta?: unknown): void {
    console.info(msg, ...(meta === undefined ? [] : [meta]));
  },
  warn(msg: string, meta?: unknown): void {
    console.warn(msg, ...(meta === undefined ? [] : [meta]));
  },
  error(msg: string, err?: unknown): void {
    console.error(msg, ...(err === undefined ? [] : [describe(err)]));
  },
};
