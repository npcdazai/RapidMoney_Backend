const jwt = require('jsonwebtoken');
const { Token } = require('../../models');
const messages = require('../utils/messages');
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

module.exports = async function (req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(403).json({ message: messages.TOKEN_REQUIRED });
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(403).json({ message: messages.INVALID_OR_EXPIRED_TOKEN });
  
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    
    // Check if token exists in database and hasn't expired
    const tokenRecord = await Token.findOne({ 
      where: { 
        token,
        expiresAt: { [require('sequelize').Op.gt]: new Date() }
      }
    });
    
    if (!tokenRecord) {
      return res.status(403).json({ message: messages.INVALID_OR_EXPIRED_TOKEN });
    }
    
    req.user = payload;
    next();
  } catch (err) {
    return res.status(403).json({ message: messages.INVALID_OR_EXPIRED_TOKEN });
  }
}; 