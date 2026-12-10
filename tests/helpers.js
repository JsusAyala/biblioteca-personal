const request = require('supertest');
const app = require('../src/app');

let n = 0;
async function registerUser(overrides = {}) {
  const body = { name: 'Usuario Prueba', email: `user${++n}@test.com`, password: 'Password123', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  return { res, token: res.body.token, body };
}
module.exports = { app, request, registerUser };
