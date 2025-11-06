const jwt = require('jsonwebtoken');
const { shareSecret } = require('../config/index');
const secret = shareSecret || 'fallback_share_secret';
function generateShareToken(docId, expiresInSeconds = 3600) {
  const payload = { docId };
  return jwt.sign(payload, secret, { expiresIn: expiresInSeconds });
}
function verifyShareToken(token) {
  try { return jwt.verify(token, secret); } catch (err) { return null; }
}
module.exports = { generateShareToken, verifyShareToken };
