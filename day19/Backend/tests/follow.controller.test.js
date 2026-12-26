import { describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';


const followModel = mongoose.model('follows');

function cookieHeader(setCookie = []) {
    return setCookie.map((cookie) => cookie.split(';', 1)[0]).join('; ');
}

async function register(username) {
    const response = await request(app)
        .post('/api/auth/register')
        .send({
            username,
            email: `${username}@example.com`,
            password: 'Password@123',
        });

    return {
        id: response.body.data.user._id,
        cookie: cookieHeader(response.headers['set-cookie']),
    };
}

describe('Follow API', () => {
    it('creates a pending follow request and lets only the recipient accept it', async () => {
        const follower = await register('follower');
        const recipient = await register('recipient');

        const created = await request(app)
            .post(`/api/users/follow/${recipient.id}`)
            .set('Cookie', follower.cookie);

        expect(created.status).toBe(201);
        expect(created.body.data.follow.status).toBe('pending');

        const followId = created.body.data.follow._id;
        const denied = await request(app)
            .patch(`/api/users/follow/accept/${followId}`)
            .set('Cookie', follower.cookie);
        expect(denied.status).toBe(404);

        const accepted = await request(app)
            .patch(`/api/users/follow/accept/${followId}`)
            .set('Cookie', recipient.cookie);
        expect(accepted.status).toBe(200);
        expect(accepted.body.data.follow.status).toBe('accepted');
    });

    it('prevents another user from rejecting someone else’s follow request', async () => {
        const follower = await register('follower');
        const recipient = await register('recipient');
        const unrelated = await register('unrelated');

        const created = await request(app)
            .post(`/api/users/follow/${recipient.id}`)
            .set('Cookie', follower.cookie);
        const followId = created.body.data.follow._id;

        const denied = await request(app)
            .patch(`/api/users/follow/reject/${followId}`)
            .set('Cookie', unrelated.cookie);
        expect(denied.status).toBe(404);

        const rejected = await request(app)
            .patch(`/api/users/follow/reject/${followId}`)
            .set('Cookie', recipient.cookie);
        expect(rejected.status).toBe(200);
        expect(rejected.body.data.follow.status).toBe('rejected');
        expect(await followModel.countDocuments({ _id: followId, status: 'pending' })).toBe(0);
    });

    it('rejects self-follow and duplicate follow requests', async () => {
        const follower = await register('follower');
        const recipient = await register('recipient');

        const selfFollow = await request(app)
            .post(`/api/users/follow/${follower.id}`)
            .set('Cookie', follower.cookie);
        expect(selfFollow.status).toBe(400);

        const first = await request(app)
            .post(`/api/users/follow/${recipient.id}`)
            .set('Cookie', follower.cookie);
        const duplicate = await request(app)
            .post(`/api/users/follow/${recipient.id}`)
            .set('Cookie', follower.cookie);

        expect(first.status).toBe(201);
        expect(duplicate.status).toBe(409);
    });
});
