const mongoose = require('mongoose');
async function connectDB(mongoUri) {
  if (!mongoUri) throw new Error('MONGO_URI is required');
  const opts = {
    autoIndex: true,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000
  };
  await mongoose.connect(mongoUri, opts);
  return mongoose;
}
module.exports = connectDB;
