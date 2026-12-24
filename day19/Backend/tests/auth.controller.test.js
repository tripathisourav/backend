// Auth controller integration tests
// Tests: register, login, getMe, refresh, logout, logout-all

import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app'; // Express app
import userModel from '../src/models/user.model';
import sessionModel from '../src/models/session.model';
import { connectToDB, teardownDB } from '../tests/setup';
import { signToken, BCRYPT_ROUNDS } from '../src/controllers/auth.controller';

let mongoServer;

beforeAll(async () => {
    await connectToDB();
});

beforeEach(async () => {
    // Clear all data between tests
    await userModel.deleteMany({});
    await sessionModel.deleteMany({});
});

afterEach(async () => {
    await userModel.deleteMany({});
    await sessionModel.deleteMany({});
});

afterAll(async () => {
    await teardownDB();
});

describe('Auth API', () => {
    const registerData = {
        username: 'testuser1',
        email: 'test1@example.com',
        password: 'Password@123',
        bio: 'Test bio',
    };

    const loginData = {
        identifier: 'testuser1',
        password: 'Password@123',
    };

    describe('POST /api/auth/register', () => {
        it('should register a new user and set cookies', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send(registerData);

            expect(response.status).toBe(201);
            expect(response.success).toBe(true);
            expect(response.data).toBeDefined();
            expect(response.data.user.username).toBe('testuser1');
            expect(response.data.user.email).toBe('test1@example.com');
            expect(response.headers['set-cookie']).toBeDefined();

            // Verify httpOnly and secure flags
            const cookieStr = response.headers['set-cookie'][0];
            expect(cookieStr).toContain('httpOnly');
        });

        it('should fail with duplicate username', async () => {
            await request(app).post('/api/auth/register').send(registerData);
            const response = await request(app)
                .post('/api/auth/register')
                .send(registerData);

            expect(response.status).toBe(409);
            expect(response.success).toBe(false);
            expect(response.error.code).toBe('CONFLICT');
        });
    });

    describe('POST /api/auth/login', () => {
        it('should login with username and set cookies', async () => {
            // First register
            await request(app).post('/api/auth/register').send(registerData);

            // Then login
            const response = await request(app)
                .post('/api/auth/login')
                .send(loginData);

            expect(response.status).toBe(200);
            expect(response.success).toBe(true);
            expect(response.data.user.username).toBe('testuser1');
            expect(response.headers['set-cookie']).toBeDefined();
        });

        it('should fail with wrong password', async => {
            await request(app).post('/api/auth/register').send(registerData);
            const wrongLogin = { ...loginData, password: 'Wrong@123' };
            const response = await request(app)
                .post('/api/auth/login')
                .send(wrongLogin);

            expect(response.status).toBe(401);
            expect(response.success).toBe(false);
            expect(response.error.code).toBe('UNAUTHORIZED');
        });
    });

    describe('GET /api/auth/get-me', () => {
        it('should return user data when logged in', async () => {
            await request(app).post('/api/auth/register').send(registerData);

            // Login to get cookies
            await request(app).post('/api/auth/login').send(loginData);

            // Then getMe
            const response = await request(app)
                .get('/api/auth/get-me')
                .set('Cookie', response.headers['set-cookie'][0]);

            expect(response.status).toBe(200);
            expect(response.success).toBe(true);
            expect(response.data.user).toBeDefined();
            expect(response.data.user.email).toBe('test1@example.com');
            // Email should not leak to others
            expect(response.data.user.password).toBeUndefined();
        });

        it('should return 401 when not logged in', async () => {
            const response = await request(app)
                .get('/api/auth/get-me');

            expect(response.status).toBe(401);
            expect(response.success).toBe(false);
        });
    });

    describe('POST /api/auth/refresh', () => {
        it('should rotate refresh token when valid', async () => {
            await request(app).post('/api/auth/register').send(registerData);

            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send(loginData);

            // Now refresh
            const refreshResponse = await request(app)
                .post('/api/auth/refresh')
                .set('Cookie', loginResponse.headers['set-cookie']);

            expect(refreshResponse.status).toBe(200);
            expect(refreshResponse.success).toBe(true);
            expect(refreshResponse.data.user).toBeDefined();
        });

        it('should fail when no refresh token', async () => {
            const response = await request(app)
                .post('/api/auth/refresh');

            expect(response.status).toBe(401);
            expect(response.success).toBe(false);
        });
    });

    describe('POST /api/auth/logout', () => {
        it('should logout and clear cookies', async () => {
            await request(app).post('/api/auth/register').send(registerData);

            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send(loginData);

            // Logout
            const logoutResponse = await request(app)
                .post('/api/auth/logout')
                .set('Cookie', loginResponse.headers['set-cookie']);

            expect(logoutResponse.status).toBe(200);
            expect(logoutResponse.success).toBe(true);
        });

        it('should fail when not logged in', async () => {
            const response = await request(app)
                .post('/api/auth/logout');

            expect(response.status).toBe(401);
            expect(response.success).toBe(false);
        });
    });

    describe('POST /api/auth/logout-all', () => {
        it('should logout from all devices', async () => {
            await request(app).post('/api/auth/register').send(registerData);

            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send(loginData);

            // Logout all
            const logoutAllResponse = await request(app)
                .post('/api/auth/logout-all')
                .set('Cookie', loginResponse.headers['set-cookie']);

            expect(logoutAllResponse.status).toBe(200);
            expect(logoutAllResponse.success).toBe(true);
        });
    });
});