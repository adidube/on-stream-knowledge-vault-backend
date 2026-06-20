const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Configure Cloudinary only if the necessary variables are present
const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log('☁️ Cloudinary configured successfully');
} else {
  console.warn('⚠️ Cloudinary keys not found. Falling back to local storage simulator.');
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
};
