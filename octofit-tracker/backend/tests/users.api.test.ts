import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { User } from '../src/models/index.js';

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 60_000);
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  await User.deleteMany({});
});

describe('GET /api/users', () => {
  it('lists users by name so clients can show names instead of ids', async () => {
    await User.create([
      { name: 'Mona', email: 'mona@example.com', fitnessGoal: 'endurance' },
      { name: 'Hubot', email: 'hubot@example.com', fitnessGoal: 'strength' },
    ]);
    const response = await request(app).get('/api/users');
    expect(response.status).toBe(200);
    expect(response.body.users.map((user: { name: string }) => user.name)).toEqual(['Hubot', 'Mona']);
    expect(response.body.users[0]).toMatchObject({ email: 'hubot@example.com', fitnessGoal: 'strength' });
  });
});
