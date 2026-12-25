import { afterAll, afterEach, beforeAll } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

process.env.JWT_SECRET ??= 'test-only-access-secret';
process.env.JWT_REFRESH_SECRET ??= 'test-only-refresh-secret';
process.env.NODE_ENV = 'test';

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryReplSet.create({
        replSet: { count: 1 },
    });
    await mongoose.connect(mongoServer.getUri());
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

    if (mongoServer) {
        await mongoServer.stop();
    }
}, 60000);
