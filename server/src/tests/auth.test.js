const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
let mongod; let serverInstance;
beforeAll(async () => { mongod = await MongoMemoryServer.create(); await connectDB(mongod.getUri()); serverInstance = app.listen(0); });
afterAll(async () => { if (serverInstance) await serverInstance.close(); await mongoose.disconnect(); if (mongod) await mongod.stop(); });
afterEach(async () => { await User.deleteMany({}); });
describe('Auth flow', () => {
  const api = () => require('supertest')(serverInstance);
  test('registers a user', async () => {
    const res = await api().post('/api/auth/register').send({ name: 'Test', email: 't@example.com', password: 'password' }).expect(200);
    expect(res.body.token).toBeDefined();
  });
});
