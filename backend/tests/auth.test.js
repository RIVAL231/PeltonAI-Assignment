import request from 'supertest';
import app from '../src/server.js';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongo;
beforeAll(async ()=>{
  process.env.JWT_SECRET='testsecret';
  process.env.NODE_ENV='test';
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

describe('Auth & Project/Task API', ()=>{
  it('registers, creates project, creates task', async ()=>{
    const email = `user${Date.now()}@test.com`;
    const reg = await request(app).post('/api/auth/register').send({ name:'Test', email, password:'password123'});
    expect(reg.status).toBe(201);
    const token = reg.body.token;
    const proj = await request(app).post('/api/projects').set('Authorization', `Bearer ${token}`).send({ name:'Proj 1' });
    expect(proj.status).toBe(201);
    const task = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).field('project', proj.body._id).field('title','Task A');
    expect(task.status).toBe(201);
    const list = await request(app).get(`/api/tasks/project/${proj.body._id}`).set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
  });
});

afterAll(async ()=>{
  await mongoose.connection.close();
  if(mongo) await mongo.stop();
});
