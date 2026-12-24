const mongoose = require('mongoose');

const hiddenWordSchema = new mongoose.Schema({
    word: {
        type: String,
        required: [true, 'Hidden word is required'],
        trim: true,
        lowercase: true,
        minlength: [1, 'Hidden word must be at least 1 character'],
        maxlength: [50, 'Hidden word must be at most 50 characters'],
    },
    // User-specific hidden words (null = global)
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'instaUsers',
    },
    // Whether this is a global word (applies to all users) or user-specific
    isGlobal: {
        type: Boolean,
        default: false,
    },
    // Count of how many times this word has been triggered
    triggerCount: {
        type: Number,
        default: 0,
    },
    // Timestamps
}, { timestamps: true });

// Index for fast lookup
hiddenWordSchema.index({ word: 1, user: 1 }, { unique: true, sparse: true });

// Method to increment trigger count
hiddenWordSchema.methods.incrementTrigger = async function() {
    this.triggerCount += 1;
    await this.save();
    return this.triggerCount;
};

// Static method to get hidden words for a user
hiddenWordSchema.statics.getHiddenWords = async function(userId, onlyGlobal = false) {
    const query = onlyGlobal ? { user: null, isGlobal: true } : {};

    if (userId && !onlyGlobal) {
        // Get user-specific words OR global words
        const userWords = await this.find({ user: userId });
        const globalWords = await this.find({ user: null, isGlobal: true });

        // Combine and return unique words
        const allWords = [];
        userWords.forEach(w => allWords.push({ word: w.word, isGlobal: w.isGlobal }));
        globalWords.forEach(w => {
            if (!allWords.some(a => a.word === w.word)) {
                allWords.push({ word: w.word, isGlobal: w.isGlobal });
            }
        });
        return allWords;
    }

    return await this.find(query).select('word isGlobal triggerCount');
};

// Static method to check if content contains hidden words
hiddenWordSchema.statics.checkContent = async function(content, userId) {
    if (!content || typeof content !== 'string') {
        return { containsHidden: false, foundWords: [] };
    }

    const lowercaseContent = content.toLowerCase();

    // Get relevant hidden words (user-specific + global)
    const hiddenWords = await this.getHiddenWords(userId, false);

    const foundWords = [];

    hiddenWords.forEach(hw => {
        const regex = new RegExp(hw.word, 'i');
        if (regex.test(lowercaseContent)) {
            foundWords.push(hw.word);
        }
    });

    return {
        containsHidden: foundWords.length > 0,
        foundWords: [...new Set(foundWords)], // Remove duplicates
    };
};

const hiddenWordModel = mongoose.model('hiddenWords', hiddenWordSchema);

module.exports = hiddenWordModel;