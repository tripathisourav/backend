const ImageKit = require('@imagekit/nodejs');
const { ApiError } = require('../common/ApiError');

let client = null;

// Client lazily banta hai: missing env par server boot na toote, sirf upload/delete fail ho.
// Private key sirf server par rehti hai, client ko kabhi nahi jati.
function getImageKit() {
    if (!process.env.IMAGEKIT_PRIVATE_KEY) {
        throw ApiError.internal('Media storage is not configured');
    }

    if (!client) {
        client = new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });
    }

    return client;
}

module.exports = { getImageKit };
