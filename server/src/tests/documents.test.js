const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
const Document = require('../models/Document');
let mongod; let serverInstance; let api;
beforeAll(async () => { mongod = await MongoMemoryServer.create(); await connectDB(mongod.getUri()); serverInstance = app.listen(0); api = () => require('supertest')(serverInstance); });
afterAll(async () => { if (serverInstance) await serverInstance.close(); await mongoose.disconnect(); if (mongod) await mongod.stop(); });
afterEach(async () => { await User.deleteMany({}); await Document.deleteMany({}); });
test('create and delete doc', async () => {
  const reg = await api().post('/api/auth/register').send({ name: 'A', email: 'a@example.com', password: 'password' });
  const cookie = reg.headers['set-cookie'];
  const create = await api().post('/api/documents').set('Cookie', cookie).send({ title: 'X' }).expect(201);
  const id = create.body._id;
  await api().delete(`/api/documents/${id}`).set('Cookie', cookie).expect(200);
});
