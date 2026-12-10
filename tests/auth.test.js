const bcrypt = require('bcryptjs');
const db = require('../src/db');
const { app, request, registerUser } = require('./helpers');

describe('Autenticación', () => {
  test('registra un usuario y devuelve token sin exponer el hash', async () => {
    const { res } = await registerUser();
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password_hash).toBeUndefined();
    expect(res.body.user.role).toBe('user');
  });

  test('la contraseña se guarda cifrada con bcrypt (no en texto plano)', async () => {
    const { body } = await registerUser({ email: 'hash@test.com' });
    const row = db.prepare('SELECT password_hash FROM users WHERE email = ?').get('hash@test.com');
    expect(row.password_hash).not.toBe(body.password);
    expect(await bcrypt.compare(body.password, row.password_hash)).toBe(true);
  });

  test('rechaza correo duplicado (409)', async () => {
    await registerUser({ email: 'dup@test.com' });
    const { res } = await registerUser({ email: 'dup@test.com' });
    expect(res.status).toBe(409);
  });

  test.each([
    ['contraseña corta', { password: 'a1' }],
    ['sin número', { password: 'SoloLetras' }],
    ['correo inválido', { email: 'no-es-correo' }],
    ['nombre vacío', { name: '' }],
  ])('valida datos de registro: %s (400)', async (_n, override) => {
    const { res } = await registerUser(override);
    expect(res.status).toBe(400);
    expect(res.body.detalles).toBeDefined();
  });

  test('login correcto e incorrecto', async () => {
    const { body } = await registerUser({ email: 'login@test.com' });
    const ok = await request(app).post('/api/auth/login').send({ email: body.email, password: body.password });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeDefined();

    const bad = await request(app).post('/api/auth/login').send({ email: body.email, password: 'Incorrecta1' });
    expect(bad.status).toBe(401);
  });

  test('/me exige token válido', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer falso')).status).toBe(401);
    const { token } = await registerUser();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  test('autorización por rol: usuario normal no accede a /api/admin/users, admin sí', async () => {
    const { token } = await registerUser();
    expect((await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`)).status).toBe(403);
    const admin = await registerUser({ email: 'admin@test.com' });
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
    expect(res.body.users.length).toBeGreaterThan(0);
    expect(res.body.users[0].password_hash).toBeUndefined();
  });
});
