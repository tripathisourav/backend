const mongoose = require('mongoose');

const storySchema = new mongoose.Schema({
    // User who created the story
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
        required: [true, 'User is required'],
    },
    // Media URL (video or image from ImageKit)
    mediaUrl: {
        type: String,
        required: [true, 'Media URL is required'],
    },
    fileId: {
        type: String,
        default: '',
    },
    // Media type (video or image)
    mediaType: {
        type: String,
        enum: ['image', 'video'],
        default: 'image',
    },
    // Caption for the story (optional)
    caption: {
        type: String,
        trim: true,
        default: '',
    },
    // Whether the story is muted/archived
    isMuted: {
        type: Boolean,
        default: false,
    },
    // Story expires after 24 hours (ephemeral content)
    isEphemeral: {
        type: Boolean,
        default: true,
    },
    expiresAt: {
        type: Date,
    },
    title: {
        type: String,
        trim: true,
        maxlength: 50,
    },
    storyIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'stories',
    }],
    // View count
    viewsCount: {
        type: Number,
        default: 0,
    },
    // Who can view this story (public, followers, or specific users)
    viewPrivacy: {
        type: String,
        enum: ['public', 'followers', 'close_friends'],
        default: 'public',
    },
    // Close friends list (if viewPrivacy is 'close_friends')
    closeFriends: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'instaUsers',
        },
    ],
    // Story text content
    text: {
        type: String,
        trim: true,
        maxlength: 200,
    },
    // Story stickers (reactions, GIFs, etc.)
    stickers: [{
        type: String, // sticker ID/uri from ImageKit or custom
        kind: {
            type: String,
            enum: ['poll', 'quiz', 'emoji', 'gif', 'music'],
        },
        position: {
            type: {
                x: { type: Number, min: 0, max: 1 },
                y: { type: Number, min: 0, max: 1 },
            },
            default: { x: 0.5, y: 0.5 },
        },
    }],
    // Timestamps
}, { timestamps: true });

// Indexes
storySchema.index({ user: 1, createdAt: -1 });
storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Method to increment view count
storySchema.methods.incrementViews = async function() {
    this.viewsCount += 1;
    await this.save();
    return this.viewsCount;
};

// Static method to get stories for a user with pagination
storySchema.statics.getStories = async function(userId, { limit = 10, cursor } = {}) {
    const query = { user: userId, isEphemeral: true };

    if (cursor) {
        const { createdAt, _id } = cursor;
        query.$and = [
            ...(query.$and || []),
            { $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }] },
        ];
    }

    const stories = await this.find(query)
        .sort({ createdAt: -1 })
        .limit(limit + 1)
        .lean();

    const hasMore = stories.length > limit;
    const data = hasMore ? stories.slice(0, limit) : stories;

    const lastStory = data[data.length - 1];

    return {
        stories: data.map(s => ({
            ...s,
            user: {
                username: s.user.username,
                profileImage: s.user.profileImage,
            },
        })),
        nextCursor: hasMore && lastStory ? { createdAt: lastStory.createdAt, _id: lastStory._id } : null,
    };
};

// Static method to get highlights for a user
storySchema.statics.getHighlights = async function(userId, { limit = 10 } = {}) {
    return this.find({ user: userId, isEphemeral: false })
        .sort({ title: 1, _id: 1 })
        .limit(limit)
        .populate({
            path: 'storyIds',
            match: { isEphemeral: true, expiresAt: { $gt: new Date() } },
            select: 'mediaUrl mediaType caption expiresAt',
        })
        .lean();
};

const storyModel = mongoose.model('stories', storySchema);

module.exports = storyModel;