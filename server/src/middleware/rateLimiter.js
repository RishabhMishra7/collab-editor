const rateLimit = require('express-rate-limit');
const { rateWindow, rateMax } = require('../config/index');
module.exports = rateLimit({
  windowMs: rateWindow,
  max: rateMax,
  standardHeaders: true,
  legacyHeaders: false
});
