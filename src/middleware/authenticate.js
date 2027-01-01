const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/jwt');

const authenticate = (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);

  if (!match) {
    return res.status(401).json({ message: 'Authentication token is required' });
  }

  const secret = getJwtSecret();
  let payload;

  try {
    payload = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: 'Invalid or expired authentication token' });
    }
    return next(error);
  }

  const userId = Number(payload && typeof payload === 'object' ? payload.sub : NaN);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return res.status(401).json({ message: 'Invalid authentication token' });
  }

  req.user = { id: userId };
  return next();
};

module.exports = { authenticate };
