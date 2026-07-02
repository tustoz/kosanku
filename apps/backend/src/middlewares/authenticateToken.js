const { verifyAccessToken } = require('../utils/generateToken');
const { error } = require('../utils/apiResponse');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return error(res, 'Token akses diperlukan.', 401, 'UNAUTHORIZED');
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 'Token sudah kadaluarsa. Silakan refresh token Anda.', 401, 'TOKEN_EXPIRED');
    }
    return error(res, 'Token tidak valid.', 401, 'INVALID_TOKEN');
  }
};

module.exports = authenticateToken;
