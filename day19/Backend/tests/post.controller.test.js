import { describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';



const userModel = mongoose.model('instaUsers');
const postModel = mongoose.model('posts');
const likeModel = mongoose.model('likes');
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

async function createPost(userId, caption = 'A post') {
    return postModel.create({
        caption,
        imgUrl: 'https://example.test/image.jpg',
        user: userId,
    });
}

describe('Post API', () => {
    it('requires an image for post creation', async () => {
        const user = await register('poster');
        const response = await request(app)
            .post('/api/post')
            .set('Cookie', user.cookie)
            .send({ caption: 'Missing image' });

        expect(response.status).toBe(400);
        expect(response.body.error.fields.Img).toBeDefined();
    });

    it('returns only own and accepted-following posts without private user fields', async () => {
        const viewer = await register('viewer');
        const followed = await register('followed');
        const stranger = await register('stranger');

        await followModel.create({
            follower: viewer.id,
            following: followed.id,
            status: 'accepted',
        });
        await createPost(viewer.id, 'own post');
        await createPost(followed.id, 'followed post');
        await createPost(stranger.id, 'stranger post');

        const response = await request(app)
            .get('/api/post/feed')
            .set('Cookie', viewer.cookie);

        expect(response.status).toBe(200);
        expect(response.body.data.posts).toHaveLength(2);
        expect(response.body.data.posts.map((post) => post.caption)).toContain('own post');
        expect(response.body.data.posts.map((post) => post.caption)).toContain('followed post');
        expect(response.body.data.posts.map((post) => post.caption)).not.toContain('stranger post');
        expect(response.body.data.posts[0].user.email).toBeUndefined();
    });

    it('keeps likes idempotent and never decrements the count for a missing like', async () => {
        const owner = await register('owner');
        const viewer = await register('viewer');
        const post = await createPost(owner.id);

        const firstLike = await request(app)
            .post(`/api/post/like/${post.id}`)
            .set('Cookie', viewer.cookie);
        const duplicateLike = await request(app)
            .post(`/api/post/like/${post.id}`)
            .set('Cookie', viewer.cookie);

        expect(firstLike.status).toBe(201);
        expect(duplicateLike.status).toBe(200);
        expect(await likeModel.countDocuments({ post: post.id, user: viewer.id })).toBe(1);
        expect((await postModel.findById(post.id)).likesCount).toBe(1);

        const firstUnlike = await request(app)
            .post(`/api/post/unlike/${post.id}`)
            .set('Cookie', viewer.cookie);
        const repeatedUnlike = await request(app)
            .post(`/api/post/unlike/${post.id}`)
            .set('Cookie', viewer.cookie);

        expect(firstUnlike.body.data).toMatchObject({ liked: false, likesCount: 0, removed: true });
        expect(repeatedUnlike.body.data).toMatchObject({ liked: false, likesCount: 0, removed: false });
        expect((await postModel.findById(post.id)).likesCount).toBe(0);
    });

    it('rejects a viewer from reading another user’s owner-only post detail', async () => {
        const owner = await register('owner');
        const viewer = await register('viewer');
        const post = await createPost(owner.id, 'private detail');

        const response = await request(app)
            .get(`/api/post/details/${post.id}`)
            .set('Cookie', viewer.cookie);

        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('rejects malformed post IDs before querying MongoDB', async () => {
        const user = await register('viewer');
        const response = await request(app)
            .post('/api/post/like/not-an-object-id')
            .set('Cookie', user.cookie);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });
});
