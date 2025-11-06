const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
let mongod; let serverInstance; let api;
beforeAll(async () => { mongod = await MongoMemoryServer.create(); await connectDB(mongod.getUri()); serverInstance = app.listen(0); api = () => require('supertest')(serverInstance); });
afterAll(async () => { if (serverInstance) await serverInstance.close(); await mongoose.disconnect(); if (mongod) await mongod.stop(); });
afterEach(async () => { await User.deleteMany({}); });
test('ai grammar mock', async () => {
  const reg = await api().post('/api/auth/register').send({ name: 'AI', email: 'ai@example.com', password: 'password' });
  const cookie = reg.headers['set-cookie'];
  const res = await api().post('/api/ai/grammar').set('Cookie', cookie).send({ text: 'Bad grammar' }).expect(200);
  expect(res.body.output).toBeDefined();
});
