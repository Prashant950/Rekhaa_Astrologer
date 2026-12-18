const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.uploadServiceImage = async (imageInput) => {
  const val = String(imageInput || '').trim();
  if (!val) return { url: '', publicId: '' };

  if (val.startsWith('data:image/')) {
    const res = await cloudinary.uploader.upload(val, {
      folder: 'acharya_rekhaa/services',
      resource_type: 'image',
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    });
    return { url: res.secure_url, publicId: res.public_id };
  }

  return { url: val, publicId: '' };
};

exports.deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('Cloudinary cleanup failed:', err.message);
  }
};
