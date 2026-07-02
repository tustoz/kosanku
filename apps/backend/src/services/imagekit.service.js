const imagekit = require('../config/imagekit');
const logger = require('../utils/logger');

const uploadFile = async ({ buffer, fileName, folder = '/kosanku' }) => {
  try {
    const response = await imagekit.upload({
      file: buffer.toString('base64'),
      fileName,
      folder,
      useUniqueFileName: true,
    });
    return { success: true, url: response.url, fileId: response.fileId };
  } catch (err) {
    logger.error('ImageKit upload error:', err.message);
    return { success: false, error: err.message };
  }
};

const deleteFile = async (fileId) => {
  try {
    await imagekit.deleteFile(fileId);
    return { success: true };
  } catch (err) {
    logger.error('ImageKit delete error:', err.message);
    return { success: false, error: err.message };
  }
};

module.exports = { uploadFile, deleteFile };
