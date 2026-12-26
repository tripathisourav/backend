import { describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';


const userModel = mongoose.model('instaUsers');
const sessionModel = mongoose.model('sessions');

const registerData = {
    username: 'testuser',
    email: 'test@example.com',
    password: 'Password@123',
};

function cookieHeader(setCookie = []) {
    return setCookie.map((cookie) => cookie.split(';', 1)[0]).join('; ');
}

describe('Authentication API', () => {
    it('registers a user, sets HttpOnly cookies, and returns no password hash', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(registerData);

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.user.username).toBe(registerData.username);
        expect(response.body.data.user.password).toBeUndefined();
        expect(response.body.data.user.email).toBe(registerData.email);
        expect(response.headers['set-cookie']).toHaveLength(2);
        expect(response.headers['set-cookie'].every((cookie) => /httponly/i.test(cookie))).toBe(true);
    });

    it('rejects duplicate account registration', async () => {
        await request(app).post('/api/auth/register').send(registerData);

        const response = await request(app)
            .post('/api/auth/register')
            .send(registerData);

        expect(response.status).toBe(409);
        expect(response.body.error.code).toBe('CONFLICT');
    });

    it('authenticates with a username and restores the current session', async () => {
        await request(app).post('/api/auth/register').send(registerData);

        const login = await request(app)
            .post('/api/auth/login')
            .send({ identifier: registerData.username, password: registerData.password });

        expect(login.status).toBe(200);
        expect(login.body.data.user._id).toBeDefined();

        const me = await request(app)
            .get('/api/auth/get-me')
            .set('Cookie', cookieHeader(login.headers['set-cookie']));

        expect(me.status).toBe(200);
        expect(me.body.data.user.email).toBe(registerData.email);
        expect(me.body.data.user.password).toBeUndefined();
    });

    it('rejects invalid credentials without disclosing whether the account exists', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ identifier: registerData.username, password: 'wrong-password' });

        expect(response.status).toBe(401);
        expect(response.body.error.message).toMatch(/invalid/i);
    });

    it('rotates a valid refresh token and revokes the session on logout-all', async () => {
        const register = await request(app)
            .post('/api/auth/register')
            .send(registerData);
        const initialCookies = cookieHeader(register.headers['set-cookie']);
        const originalRefresh = initialCookies.match(/(?:^|;\s*)refreshToken=([^;]+)/)?.[1];

        const refresh = await request(app)
            .post('/api/auth/refresh')
            .set('Cookie', initialCookies);

        expect(refresh.status).toBe(200);
        const newRefresh = refresh.headers['set-cookie']
            .find((cookie) => cookie.startsWith('refreshToken='))
            ?.split(';', 1)[0]
            .slice('refreshToken='.length);
        expect(newRefresh).toBeDefined();
        expect(newRefresh).not.toBe(originalRefresh);

        const sessionCount = await sessionModel.countDocuments();
        expect(sessionCount).toBe(1);

        const activeCookies = cookieHeader(refresh.headers['set-cookie']);
        const logoutAll = await request(app)
            .post('/api/auth/logout-all')
            .set('Cookie', activeCookies);

        expect(logoutAll.status).toBe(200);
        expect(await sessionModel.countDocuments()).toBe(0);

        const me = await request(app)
            .get('/api/auth/get-me')
            .set('Cookie', activeCookies);
        expect(me.status).toBe(401);
        expect(await userModel.countDocuments()).toBe(1);
    });
});
