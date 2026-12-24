/**
 * Database Seed Script - Phase 11
 *
 * Seeds the database with initial data for development and testing.
 * Run with: node Backend/seed.js
 *
 * This script creates:
 * - Admin user
 * - Sample users
 * - Sample posts
 * - Sample collections
 * - Sample hidden words
 */

const mongoose = require('mongoose');
const User = require('./Backend/src/models/user.model');
const Post = require('./Backend/src/models/post.model');
const Collection = require('./Backend/src/models/collection.model');
const HiddenWord = require('./Backend/src/models/hiddenWord.model');
const bcrypt = require('bcrypt');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/specter';

const saltRounds = 10;

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - comment out to append)
    await User.deleteMany({});
    await Post.deleteMany({});
    await Collection.deleteMany({});
    await HiddenWord.deleteMany({});
    console.log('🧹 Cleared existing collections');

    // 1. Create admin user
    const adminPassword = await bcrypt.hash('admin123', saltRounds);
    const adminUser = new User({
      username: 'admin',
      email: 'admin@specter.com',
      password: adminPassword,
      role: 'admin',
      isVerified: true,
      settings: {
        whoCanComment: 'everyone',
        whoCanMessage: 'followers',
        showActivityStatus: true,
        allowStoryReplies: 'followers',
        allowStorySharing: true,
        hiddenWords: [],
      },
    });
    await adminUser.save();
    console.log('✅ Admin user created');

    // 2. Create sample users
    const users = [];
    for (let i = 1; i <= 5; i++) {
      const password = await bcrypt.hash(`password${i}`, saltRounds);
      const user = new User({
        username: `user${i}`,
        email: `user${i}@example.com`,
        password,
        isVerified: i <= 3,
        settings: {
          whoCanComment: i % 2 === 0 ? 'followers' : 'everyone',
          whoCanMessage: 'everyone',
          showActivityStatus: i <= 3,
          allowStoryReplies: 'followers',
          allowStorySharing: true,
          hiddenWords: [],
        },
      });
      await user.save();
      users.push(user);
    }
    console.log('✅ Created 5 sample users');

    // 3. Create sample hidden words
    const sampleHiddenWords = ['spam', 'hate', 'scam', 'fake', 'fraud'];
    for (const word of sampleHiddenWords) {
      const hw = new HiddenWord({
        word,
        user: users[0]._id, // user-specific word
        isGlobal: false,
      });
      await hw.save();
    }
    console.log('✅ Created sample hidden words');

    // 4. Create sample collections
    const collection1 = new Collection({
      name: 'Photography',
      description: 'My favorite photography posts',
      user: users[0]._id,
      isPrivate: false,
      postIds: [],
    });
    await collection1.save();

    const collection2 = new Collection({
      name: 'Travel',
      description: 'Travel memories and places',
      user: users[1]._id,
      isPrivate: true,
      postIds: [],
    });
    await collection2.save();
    console.log('✅ Created sample collections');

    // 5. Create sample posts for each user
    const sampleImages = [
      'https://ik.imagekit.io/yotm0kiwn/sunset-mountain.webp',
      'https://ik.imagekit.io/yotm0kiwn/beach-sunset.webp',
      'https://ik.imagekit.io/yotm0kiwn/city-scape.webp',
      'https://ik.imagekit.io/yotm0kiwn/forest-path.webp',
    ];

    for (let i = 0; i < users.length; i++) {
      const postCount = 3 + i; // user0: 3 posts, user1: 4 posts, etc.
      for (let j = 0; j < postCount; j++) {
        const post = new Post({
          author: users[i]._id,
          imageUrl: sampleImages[j % sampleImages.length],
          caption: `Sample post ${j + 1} from ${users[i].username}`,
          likes: [],
          comments: [],
        });
        await post.save();
      }
    }
    console.log('✅ Created sample posts');

    console.log('\n🌱 Database seeding complete!');
    console.log('Admin credentials:');
    console.log('  Email: admin@specter.com');
    console.log('  Password: admin123');
    console.log('\nSample users:');
    users.forEach((u, idx) => {
      console.log(`  user${idx + 1}: user${idx + 1}@example.com / password${idx + 1}`);
    });

    await mongoose.connection.close();
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();