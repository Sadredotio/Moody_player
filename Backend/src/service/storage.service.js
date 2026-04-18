const ImageKit = require("imagekit");
const mongoose = require("mongoose");

let imagekit = null;

// Initialize ImageKit only if credentials are provided
try {
    if (process.env.IMAGEKIT_PUBLIC_KEY && process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_URL) {
        imagekit = new ImageKit({
            publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
            privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
            urlEndpoint: process.env.IMAGEKIT_URL
        });
        console.log('✓ ImageKit initialized successfully');
    } else {
        console.warn('⚠ ImageKit credentials not configured - file uploads will be skipped');
    }
} catch (error) {
    console.warn('⚠ ImageKit initialization failed:', error.message);
}

function uploadFile(file) {
    return new Promise((resolve, reject) => {
        if (!imagekit) {
            // Return a mock URL if ImageKit is not available
            const mockUrl = `data:audio/mpeg;base64,mock_${Date.now()}`;
            resolve({ url: mockUrl, fileId: 'mock_' + mongoose.Types.ObjectId() });
            return;
        }

        imagekit.upload({
            file: file.buffer,
            fileName: (new mongoose.Types.ObjectId()).toString(),
            folder: "moody-audio"
        }, (error, result) => {
            if (error) {
                reject(error);
            } else {
                resolve(result);
            }
        })
    })
}

module.exports = uploadFile;
