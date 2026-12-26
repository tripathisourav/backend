import { describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';

const userModel = mongoose.model('instaUsers');
const postModel = mongoose.model('posts');
const collectionModel = mongoose.model('collections');
const followModel = mongoose.model('follows');
const blockModel = mongoose.model('blocks');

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

async function createPost(userId, caption) {
    return postModel.create({
        caption,
        imgUrl: `https://example.test/${caption}.jpg`,
        user: userId,
    });
}

describe('Collection API', () => {
    it('returns saved posts only when their current privacy allows the owner to view them', async () => {
        const viewer = await register('collectionviewer');
        const publicAuthor = await register('publicauthor');
        const followedPrivateAuthor = await register('followedprivate');
        const privateStranger = await register('privatestranger');
        const blockedAuthor = await register('blockedauthor');

        await Promise.all([
            userModel.findByIdAndUpdate(followedPrivateAuthor.id, { isPrivate: true }),
            userModel.findByIdAndUpdate(privateStranger.id, { isPrivate: true }),
            followModel.create({
                follower: viewer.id,
                following: followedPrivateAuthor.id,
                status: 'accepted',
            }),
            blockModel.create({ blocker: viewer.id, blocked: blockedAuthor.id }),
        ]);

        const savedPosts = await Promise.all([
            createPost(publicAuthor.id, 'public-saved'),
            createPost(followedPrivateAuthor.id, 'followed-private-saved'),
            createPost(privateStranger.id, 'private-hidden'),
            createPost(blockedAuthor.id, 'blocked-hidden'),
        ]);
        const collection = await collectionModel.create({
            name: 'Reading list',
            user: viewer.id,
            postIds: savedPosts.map((post) => post._id),
        });

        const response = await request(app)
            .get(`/api/collections/${collection.id}`)
            .set('Cookie', viewer.cookie);

        expect(response.status).toBe(200);
        expect(response.body.data.collection.postIds.map((post) => post.caption)).toEqual(
            expect.arrayContaining(['public-saved', 'followed-private-saved']),
        );
        expect(response.body.data.collection.postIds).toHaveLength(2);
        expect(response.body.data.collection.postIds[0].user.isPrivate).toBeUndefined();

        const deniedSave = await request(app)
            .post(`/api/collections/${collection.id}/posts`)
            .set('Cookie', viewer.cookie)
            .send({ postId: savedPosts[2].id });
        expect(deniedSave.status).toBe(404);
    });
});
