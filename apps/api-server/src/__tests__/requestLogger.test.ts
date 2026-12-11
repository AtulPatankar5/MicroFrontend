import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createRequestLogger } from '../middleware/requestLogger.js';

describe('requestLogger middleware', () => {
  it('logs readable request URL, headers, body, response headers, and response body', async () => {
    const loggedMessages: string[] = [];
    const app = express();
    app.use(express.json());
    app.use(createRequestLogger({ log: (msg) => loggedMessages.push(msg) }));
    app.post('/api/test', (req, res) => {
      res.setHeader('X-Demo-Header', 'poc-ok');
      res.status(200).json({ ok: true, receivedUser: req.body.username });
    });

    await request(app)
      .post('/api/test?foo=bar')
      .set('X-Custom-Request', 'hello')
      .send({ username: 'admin', password: 'secret' });

    expect(loggedMessages).toHaveLength(1);
    const output = loggedMessages[0];
    expect(output).toContain('POST http://');
    expect(output).toContain('/api/test?foo=bar -> 200');
    expect(output).toContain('Request URL');
    expect(output).toContain('Request Headers');
    expect(output).toContain('"x-custom-request": "hello"');
    expect(output).toContain('Request Body');
    expect(output).toContain('"password": "[REDACTED]"');
    expect(output).toContain('Response Headers');
    expect(output).toContain('"x-demo-header": "poc-ok"');
    expect(output).toContain('Response Body');
    expect(output).toContain('"receivedUser": "admin"');
  });
});
