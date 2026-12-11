import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { disconnectDatabase } from '../database/prisma.js';

const app = createApp();

describe('API Server Integration Tests', () => {
  let createdUserId: number | null = null;
  const testEmail = `vitest.user.${Date.now()}@example.com`;

  afterAll(async () => {
    if (createdUserId !== null) {
      await request(app).delete(`/api/users/${createdUserId}`);
    }
    await disconnectDatabase();
  });

  it('GET /api/health returns database connected status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
  });

  it('POST /api/auth/login succeeds with demo credentials admin / admin123', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.authenticated).toBe(true);
    expect(res.body.data.user.username).toBe('admin');
  });

  it('POST /api/auth/login rejects invalid credentials with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('GET /api/users returns seeded dummy users and supports search', async () => {
    const allRes = await request(app).get('/api/users');
    expect(allRes.status).toBe(200);
    expect(allRes.body.success).toBe(true);
    const names = allRes.body.data.map((u: { name: string }) => u.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'Rahul Sharma',
        'Priya Patel',
        'Amit Verma',
        'Neha Joshi',
        'Karan Mehta',
      ]),
    );

    const searchRes = await request(app).get('/api/users').query({ search: 'Priya' });
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.some((u: { name: string }) => u.name === 'Priya Patel')).toBe(true);
  });

  it('supports full user CRUD lifecycle persisted in SQLite', async () => {
    // Create
    const createRes = await request(app).post('/api/users').send({
      name: 'Vitest Temp User',
      email: testEmail,
      role: 'Manager',
    });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.name).toBe('Vitest Temp User');
    createdUserId = createRes.body.data.id;

    // Duplicate email rejected with 409
    const dupRes = await request(app).post('/api/users').send({
      name: 'Duplicate User',
      email: testEmail,
      role: 'User',
    });
    expect(dupRes.status).toBe(409);

    // Get by ID
    const getRes = await request(app).get(`/api/users/${createdUserId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.email).toBe(testEmail);

    // Update
    const updateRes = await request(app).put(`/api/users/${createdUserId}`).send({
      name: 'Vitest Updated User',
      role: 'Admin',
    });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.name).toBe('Vitest Updated User');
    expect(updateRes.body.data.role).toBe('Admin');

    // Delete
    const deleteRes = await request(app).delete(`/api/users/${createdUserId}`);
    expect(deleteRes.status).toBe(200);
    createdUserId = null;

    // Confirm deleted
    const missingRes = await request(app).get(`/api/users/${deleteRes.body.data.id}`);
    expect(missingRes.status).toBe(404);
  });
});
