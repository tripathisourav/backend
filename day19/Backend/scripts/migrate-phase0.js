/* eslint-disable no-console */
// Phase 0 migration (idempotent - dobara chalane se kuch bigadta nahi):
// 1. users: username/email ko trim + lowercase karo (validation/model ab lowercase expect karte hain)
// 2. posts: purane posts me createdAt/updatedAt backfill karo (_id me timestamp hoti hai)
// 3. likes: Like.user String (username ya hex id) tha -> ObjectId ref me convert karo
// 4. indexes sync karo (naye compound indexes + unique indexes)
//
// Run: npm run migrate:phase0

require('dotenv').config();
const mongoose = require('mongoose');
const connectToDB = require('../src/config/database');
const userModel = require('../src/models/user.model');
const postModel = require('../src/models/post.model');
const likeModel = require('../src/models/like.model');
const followModel = require('../src/models/follow.model');

async function normalizeUsers() {
    const users = await userModel.collection.find({}).project({ username: 1, email: 1 }).toArray();
    const skipped = [];
    let updated = 0;

    for (const user of users) {
        const username = typeof user.username === 'string' ? user.username.trim().toLowerCase() : user.username;
        const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : user.email;

        if (username === user.username && email === user.email) continue;

        // Lowercase karne se kisi dusre user se clash ho jaye to skip karo (manually dekhna padega)
        const clash = await userModel.collection.findOne({
            _id: { $ne: user._id },
            $or: [{ username }, { email }],
        });

        if (clash) {
            skipped.push({ userId: String(user._id), username, email });
            continue;
        }

        await userModel.collection.updateOne(
            { _id: user._id },
            { $set: { username, email, updatedAt: new Date() } }
        );
        updated += 1;
    }

    return { updated, skipped };
}

async function backfillPostTimestamps() {
    const cursor = postModel.collection.find({
        $or: [{ createdAt: { $exists: false } }, { updatedAt: { $exists: false } }],
    });

    let updated = 0;

    for await (const post of cursor) {
        // ObjectId ke andar creation time hoti hai, wahi purane posts ka createdAt ban jata hai
        const createdAt = post.createdAt ?? post._id.getTimestamp();
        const updatedAt = post.updatedAt ?? createdAt;

        await postModel.collection.updateOne({ _id: post._id }, { $set: { createdAt, updatedAt } });
        updated += 1;
    }

    return updated;
}

async function migrateLikes() {
    // Legacy docs me user string tha; naye docs me ObjectId hai isliye $type: 'string' filter
    const legacyLikes = await likeModel.collection.find({ user: { $type: 'string' } }).toArray();
    let converted = 0;
    let duplicatesRemoved = 0;
    let orphansRemoved = 0;

    for (const like of legacyLikes) {
        const rawUser = like.user;
        let owner = null;

        // Pehle ObjectId string maan kar dekho
        if (mongoose.isValidObjectId(rawUser)) {
            owner = await userModel.collection.findOne(
                { _id: new mongoose.Types.ObjectId(rawUser) },
                { projection: { _id: 1 } }
            );
        }

        // Nahi mila to username maan kar dekho (legacy format)
        if (!owner) {
            owner = await userModel.collection.findOne(
                { username: rawUser.trim().toLowerCase() },
                { projection: { _id: 1 } }
            );
        }

        if (!owner) {
            // User exist nahi karta -> orphan like hata do
            await likeModel.collection.deleteOne({ _id: like._id });
            orphansRemoved += 1;
            continue;
        }

        // Convert karne se pehle same (post, user) ka ObjectId wala like already hai kya?
        const existingLike = await likeModel.collection.findOne({ post: like.post, user: owner._id });

        if (existingLike && String(existingLike._id) !== String(like._id)) {
            await likeModel.collection.deleteOne({ _id: like._id });
            duplicatesRemoved += 1;
            continue;
        }

        await likeModel.collection.updateOne({ _id: like._id }, { $set: { user: owner._id } });
        converted += 1;
    }

    return { converted, duplicatesRemoved, orphansRemoved };
}

async function syncIndexes() {
    await Promise.all([userModel.init(), postModel.init(), likeModel.init(), followModel.init()]);
}

async function main() {
    await connectToDB();

    const users = await normalizeUsers();
    const posts = await backfillPostTimestamps();
    const likes = await migrateLikes();
    await syncIndexes();

    console.log(JSON.stringify({ users, posts, likes }, null, 2));
}

main()
    .then(async () => {
        await mongoose.disconnect();
        console.log('Phase 0 migration complete');
    })
    .catch(async (err) => {
        console.error('Phase 0 migration failed:', err);
        await mongoose.disconnect().catch(() => {});
        process.exitCode = 1;
    });
