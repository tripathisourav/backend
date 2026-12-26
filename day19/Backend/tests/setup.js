// import { afterAll, afterEach, beforeAll } from 'vitest';
// import mongoose from 'mongoose';
// import { MongoMemoryReplSet } from 'mongodb-memory-server';

// process.env.JWT_SECRET ??= 'test-only-access-secret';
// process.env.JWT_REFRESH_SECRET ??= 'test-only-refresh-secret';
// process.env.NODE_ENV = 'test';



// let mongoServer;

// beforeAll(async () => {
//     mongoServer = await MongoMemoryReplSet.create({
//         replSet: { count: 1 },
//     });
//     await mongoose.connect(mongoServer.getUri());
// }, 60000);

// afterEach(async () => {
//     if (!mongoose.connection.db) return;

//     const collections = await mongoose.connection.db.collections();
//     await Promise.all(collections.map((collection) => collection.deleteMany({})));
// });

// afterAll(async () => {
//     if (mongoose.connection.readyState !== 0) {
//         await mongoose.disconnect();
//     }

//     if (mongoServer) {
//         await mongoose.connection.close();
//     }
// }, 60000);

import 'dotenv/config';
import { afterAll, afterEach, beforeAll } from 'vitest';
import mongoose from 'mongoose';

process.env.JWT_SECRET ??= 'test-only-access-secret';
process.env.JWT_REFRESH_SECRET ??= 'test-only-refresh-secret';
process.env.NODE_ENV = 'test';

beforeAll(async () => {
    const uri = process.env.MONGO_URI_TEST;
    if (!uri) {
        throw new Error('MONGO_URI_TEST is missing in your .env file');
    }

    await mongoose.connect(uri);
}, 60000);

afterEach(async () => {
    if (!mongoose.connection.db) return;

    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}, 60000);