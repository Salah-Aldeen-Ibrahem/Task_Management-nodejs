const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');

process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-bytes';

const state = { users: [], tasks: [], nextUserId: 1, nextTaskId: 1 };
const prismaPath = require.resolve('../src/config/prisma');
const notFound = () => Object.assign(new Error('Record not found'), { code: 'P2025' });

const prisma = {
  user: {
    create: async ({ data }) => {
      if (state.users.some((user) => user.email === data.email)) {
        throw Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
      }
      const user = { id: state.nextUserId++, ...data };
      state.users.push(user);
      return { id: user.id, email: user.email };
    },
    findUnique: async ({ where }) =>
      state.users.find((user) => user.email === where.email) || null
  },
  task: {
    create: async ({ data }) => {
      const task = { id: state.nextTaskId++, ...data };
      state.tasks.push(task);
      return task;
    },
    findMany: async ({ where }) =>
      state.tasks.filter((task) => task.userId === where.userId),
    findFirst: async ({ where }) =>
      state.tasks.find((task) => task.id === where.id && task.userId === where.userId) || null,
    update: async ({ where, data }) => {
      const task = state.tasks.find(
        (item) => item.id === where.id && item.userId === where.userId
      );
      if (!task) throw notFound();
      Object.assign(task, data);
      return task;
    },
    delete: async ({ where }) => {
      const index = state.tasks.findIndex(
        (task) => task.id === where.id && task.userId === where.userId
      );
      if (index < 0) throw notFound();
      return state.tasks.splice(index, 1)[0];
    }
  },
  $queryRaw: async () => 1
};

require.cache[prismaPath] = {
  id: prismaPath,
  filename: prismaPath,
  loaded: true,
  exports: prisma
};

const app = require('../src/app');
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('authenticates users and isolates task CRUD by owner', async () => {
  const request = (path, method, token, body) =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body ? { 'content-type': 'application/json' } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });

  const unauthenticated = await request('/api/tasks', 'GET');
  assert.equal(unauthenticated.status, 401);

  const registration = await request('/api/auth/register', 'POST', null, {
    email: 'owner@example.com',
    password: 'correct-horse-battery'
  });
  assert.equal(registration.status, 201);
  const ownerAuth = (await registration.json()).data;
  assert.notEqual(state.users[0].passwordHash, 'correct-horse-battery');

  const create = await request('/api/tasks', 'POST', ownerAuth.token, {
    title: 'Private task'
  });
  assert.equal(create.status, 201);
  const taskId = (await create.json()).data.id;

  const invalidPut = await request(
    '/api/tasks/0',
    'PUT',
    ownerAuth.token,
    { title: 'Invalid ID' }
  );
  assert.equal(invalidPut.status, 400);

  const updated = await request(`/api/tasks/${taskId}`, 'PUT', ownerAuth.token, {
    title: 'Updated private task'
  });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).data.title, 'Updated private task');

  const secondRegistration = await request('/api/auth/register', 'POST', null, {
    email: 'other@example.com',
    password: 'another-correct-password'
  });
  assert.equal(secondRegistration.status, 201);
  const otherToken = (await secondRegistration.json()).data.token;

  const hiddenTasks = await request('/api/tasks', 'GET', otherToken);
  assert.deepEqual((await hiddenTasks.json()).data, []);

  const inaccessibleTask = await request(`/api/tasks/${taskId}`, 'GET', otherToken);
  assert.equal(inaccessibleTask.status, 404);

  const invalidTaskData = await request('/api/tasks', 'POST', ownerAuth.token, {
    title: '',
    userId: 2
  });
  assert.equal(invalidTaskData.status, 400);

  const login = await request('/api/auth/login', 'POST', null, {
    email: 'owner@example.com',
    password: 'correct-horse-battery'
  });
  assert.equal(login.status, 200);

  const deleted = await request(`/api/tasks/${taskId}`, 'DELETE', ownerAuth.token);
  assert.equal(deleted.status, 204);
});
