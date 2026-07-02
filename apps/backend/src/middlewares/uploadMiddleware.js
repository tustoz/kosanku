const multer = require('multer');
const { error } = require('../utils/apiResponse');

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipe file tidak didukung. Gunakan JPG, PNG, atau WEBP.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE },
});

const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return error(res, 'Ukuran file terlalu besar. Maksimal 10MB.', 400, 'FILE_TOO_LARGE');
    }
    return error(res, err.message, 400, 'UPLOAD_ERROR');
  }
  if (err) {
    return error(res, err.message, 400, 'UPLOAD_ERROR');
  }
  next();
};

module.exports = { upload, handleMulterError };
