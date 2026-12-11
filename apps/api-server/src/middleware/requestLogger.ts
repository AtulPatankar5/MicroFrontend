import type { NextFunction, Request, Response } from 'express';

function sanitizeBody(body: unknown): unknown {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return body;
  }

  const record = { ...(body as Record<string, unknown>) };
  if ('password' in record) {
    record.password = '[REDACTED]';
  }
  return record;
}

function formatBlock(value: unknown): string {
  if (value === undefined) {
    return 'none';
  }
  if (typeof value === 'string') {
    return value;
  }
  try {
    return JSON.stringify(value, null, 2)
      .split('\n')
      .map((line, idx) => (idx === 0 ? line : `                  ${line}`))
      .join('\n');
  } catch {
    return String(value);
  }
}

function buildFullUrl(req: Request): string {
  const host = req.get('host');
  return host ? `${req.protocol}://${host}${req.originalUrl}` : req.originalUrl;
}

export interface RequestLoggerOptions {
  log?: (message: string) => void;
}

/**
 * Readable HTTP request & response logger for local development terminal output.
 */
export function createRequestLogger(options: RequestLoggerOptions = {}) {
  const writeLog = options.log ?? console.log;

  return (req: Request, res: Response, next: NextFunction): void => {
    const startedAt = performance.now();
    const fullUrl = buildFullUrl(req);
    let capturedResponseBody: unknown;

    const originalJson = res.json.bind(res);
    res.json = ((body?: unknown) => {
      capturedResponseBody = body;
      return originalJson(body);
    }) as Response['json'];

    const originalSend = res.send.bind(res);
    res.send = ((body?: unknown) => {
      if (capturedResponseBody === undefined) {
        capturedResponseBody = body;
      }
      return originalSend(body);
    }) as Response['send'];

    res.on('finish', () => {
      const durationMs = (performance.now() - startedAt).toFixed(1);
      const timestamp = new Date().toISOString();
      const hasBody =
        req.body !== undefined &&
        !(typeof req.body === 'object' && req.body !== null && Object.keys(req.body).length === 0);

      const lines = [
        '========================================================================',
        `[${timestamp}] ${req.method} ${fullUrl} -> ${res.statusCode} (${durationMs} ms)`,
        '------------------------------------------------------------------------',
        `Request URL     : ${fullUrl}`,
        `Request Headers : ${formatBlock(req.headers)}`,
        `Request Body    : ${hasBody ? formatBlock(sanitizeBody(req.body)) : 'none'}`,
        `Response Headers: ${formatBlock(res.getHeaders())}`,
        `Response Body   : ${formatBlock(capturedResponseBody)}`,
        '========================================================================',
      ];

      writeLog(lines.join('\n'));
    });

    next();
  };
}

export const requestLogger = createRequestLogger();
