// Vitest setup for backend tests
// Connect to in-memory MongoDB for testing before all tests

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongoServer;

export async function setupDB() {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    await mongoose.connect(uri);
    logger.info('Connected to test MongoDB');
}

export async function teardownDB() {
    if (mongoServer) {
        await mongoose.connection.close();
        await mongoServer.stop();
    }
}