const ImageKit = require('@imagekit/nodejs');
const { ApiError } = require('../common/ApiError');
const { getImageKit } = require('../config/imagekit');

/**
 * Server-side verification of a file uploaded directly by the client to ImageKit.
 * This must be called after the client completes the direct upload, before creating
 * a post/reel record. Ensures the fileId is valid, belongs to the right user/folder,
 * and meets type/size/duration requirements.
 *
 * @param {string} fileId - The ImageKit fileId uploaded by the client
 * @param {string} userId - The authenticated user's ID
 * @param {string} feature - The feature area: 'posts' or 'reels'
 * @returns {Object} Verified file metadata from ImageKit
 * @throws {ApiError} If verification fails (file deleted on failure)
 */
async function verifyUploadedFile(fileId, userId, feature) {
    const imageKit = getImageKit();

    // 1. Verify fileId starts with expected folder prefix
    // This prevents cross-user uploads and ensures proper organization
    const expectedPrefix = `specter/${userId}/${feature}`;
    if (!fileId.startsWith(expectedPrefix)) {
        // Delete the invalid file to prevent orphaned resources
        try {
            await imageKit.files.delete(fileId);
        } catch (cleanupError) {
            // Log but don't block - file may already be deleted
            logger.error({ err: cleanupError, fileId }, 'Failed to cleanup invalid fileId');
        }
        throw ApiError.badRequest('Invalid file reference', {
            fileId: 'File ID does not match expected folder structure specter/{userId}/{feature}'
        });
    }

    // 2. Retrieve file metadata from ImageKit
    let fileMeta;
    try {
        fileMeta = await imageKit.files.getDetails(fileId);
    } catch (error) {
        // File not found on ImageKit - likely already deleted or invalid
        throw ApiError.notFound('File not found on media server', { fileId: 'No file exists with this ID' });
    }

    // 3. Verify MIME type is in the allowed list for this feature
    const allowedMimes = feature === 'reels'
        ? ['video/mp4', 'video/quicktime', 'video/webm']
        : ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

    if (!allowedMimes.includes(fileMeta.fileType)) {
        // Delete the invalid file to prevent unauthorized type storage
        try {
            await imageKit.files.delete(fileId);
        } catch (cleanupError) {
            logger.error({ err: cleanupError, fileId }, 'Failed to delete invalid file type');
        }
        throw ApiError.badRequest('Invalid file type', {
            fileId: `Uploaded file type "${fileMeta.fileType}" is not allowed for ${feature}`
        });
    }

    // 4. Verify file size does not exceed the limit for this feature
    const maxSize = feature === 'reels'
        ? 100 * 1024 * 1024 // 100 MB for videos/reels
        : 10 * 1024 * 1024; // 10 MB for images

    if (fileMeta.fileSize > maxSize) {
        // Delete the oversized file
        try {
            await imageKit.files.delete(fileId);
        } catch (cleanupError) {
            logger.error({ err: cleanupError, fileId }, 'Failed to delete oversized file');
        }
        throw ApiError.badRequest('File too large', {
            fileId: `Uploaded file size ${Math.round(fileMeta.fileSize / (1024 * 1024))}MB exceeds ${Math.round(maxSize / (1024 * 1024))}MB limit for ${feature}`
        });
    }

    // 5. For videos (reels): verify duration is within allowed range (3-90 seconds)
    if (feature === 'reels' && fileMeta.duration !== undefined) {
        const minDuration = 3; // seconds
        const maxDuration = 90; // seconds

        if (fileMeta.duration < minDuration) {
            try {
                await imageKit.files.delete(fileId);
            } catch (cleanupError) {
                logger.error({ err: cleanupError, fileId }, 'Failed to delete short video');
            }
            throw ApiError.badRequest('Video too short', {
                fileId: `Video duration ${fileMeta.duration}s is below minimum ${minDuration}s for reels`
            });
        }

        if (fileMeta.duration > maxDuration) {
            try {
                await imageKit.files.delete(fileId);
            } catch (cleanupError) {
                logger.error({ err: cleanupError, fileId }, 'Failed to delete long video');
            }
            throw ApiError.badRequest('Video too long', {
                fileId: `Video duration ${fileMeta.duration}s exceeds maximum ${maxDuration}s for reels`
            });
        }
    }

    // 6. Return verified metadata for use in post/reel creation
    return {
        url: fileMeta.url,
        fileId: fileMeta.fileId,
        width: fileMeta.width,
        height: fileMeta.height,
        duration: fileMeta.duration,
        fileSize: fileMeta.fileSize,
        fileType: fileMeta.fileType,
        thumbnailUrl: fileMeta.thumbnailUrl // May be undefined for some uploads
    };
}

// Optional: Single-use token validation (if implementing one-time credentials)
// This can be extended to verify that credentials haven't been used before,
// preventing replay attacks and double-uploads.

module.exports = { verifyUploadedFile };