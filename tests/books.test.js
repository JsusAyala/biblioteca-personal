const { app, request, registerUser } = require('./helpers');

const auth = (t) => ({ Authorization: `Bearer ${t}` });

describe('API REST de libros', () => {
  let token;
  beforeAll(async () => { ({ token } = await registerUser()); });

  test('requiere autenticación', async () => {
    expect((await request(app).get('/api/books')).status).toBe(401);
  });

  test('CRUD completo', async () => {
    const created = await request(app).post('/api/books').set(auth(token)).send({ title: 'Cien años de soledad', author: 'Gabriel García Márquez', year: 1967 });
    expect(created.status).toBe(201);
    const id = created.body.book.id;
    expect(created.body.book.status).toBe('por_leer');

    const list = await request(app).get('/api/books').set(auth(token));
    expect(list.body.books.map((b) => b.id)).toContain(id);

    const updated = await request(app).put(`/api/books/${id}`).set(auth(token)).send({ status: 'leido', rating: 5 });
    expect(updated.status).toBe(200);
    expect(updated.body.book).toMatchObject({ status: 'leido', rating: 5, title: 'Cien años de soledad' });

    expect((await request(app).get(`/api/books/${id}`).set(auth(token))).status).toBe(200);
    expect((await request(app).delete(`/api/books/${id}`).set(auth(token))).status).toBe(204);
    expect((await request(app).get(`/api/books/${id}`).set(auth(token))).status).toBe(404);
  });

  test('filtra por estado y por texto', async () => {
    await request(app).post('/api/books').set(auth(token)).send({ title: 'Pedro Páramo', author: 'Juan Rulfo', status: 'leyendo' });
    const byStatus = await request(app).get('/api/books?status=leyendo').set(auth(token));
    expect(byStatus.body.books.every((b) => b.status === 'leyendo')).toBe(true);
    const byText = await request(app).get('/api/books?q=rulfo').set(auth(token));
    expect(byText.body.books).toHaveLength(1);
  });

  test('valida datos (400)', async () => {
    const r1 = await request(app).post('/api/books').set(auth(token)).send({ author: 'sin título' });
    expect(r1.status).toBe(400);
    const r2 = await request(app).post('/api/books').set(auth(token)).send({ title: 'x', rating: 9 });
    expect(r2.status).toBe(400);
    const r3 = await request(app).post('/api/books').set(auth(token)).send({ title: 'x', status: 'inventado' });
    expect(r3.status).toBe(400);
    expect((await request(app).get('/api/books/abc').set(auth(token))).status).toBe(400);
  });

  test('aislamiento: un usuario no puede ver ni modificar libros de otro', async () => {
    const other = await registerUser();
    const { body } = await request(app).post('/api/books').set(auth(token)).send({ title: 'Privado' });
    const id = body.book.id;
    expect((await request(app).get(`/api/books/${id}`).set(auth(other.token))).status).toBe(404);
    expect((await request(app).put(`/api/books/${id}`).set(auth(other.token)).send({ title: 'hack' })).status).toBe(404);
    expect((await request(app).delete(`/api/books/${id}`).set(auth(other.token))).status).toBe(404);
  });

  test('resiste inyección SQL en el filtro de búsqueda', async () => {
    const res = await request(app).get("/api/books?q=' OR 1=1 --").set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.books).toHaveLength(0);
  });
});

describe('Integración con servicio externo (Open Library)', () => {
  let token;
  const realFetch = global.fetch;
  beforeAll(async () => { ({ token } = await registerUser()); });
  afterEach(() => { global.fetch = realFetch; });

  test('transforma la respuesta de Open Library', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ docs: [{ key: '/works/OL1W', title: 'Don Quijote', author_name: ['Cervantes'], first_publish_year: 1605, cover_i: 123 }] }),
    });
    const res = await request(app).get('/api/search?q=quijote').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.results[0]).toEqual({
      olid: '/works/OL1W', title: 'Don Quijote', author: 'Cervantes', year: 1605,
      coverUrl: 'https://covers.openlibrary.org/b/id/123-M.jpg',
    });
    expect(String(global.fetch.mock.calls[0][0])).toContain('q=quijote');
  });

  test('devuelve 502 si el servicio externo falla', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('network'));
    const res = await request(app).get('/api/search?q=quijote').set(auth(token));
    expect(res.status).toBe(502);
  });

  test('valida el parámetro q y exige sesión', async () => {
    expect((await request(app).get('/api/search?q=a').set(auth(token))).status).toBe(400);
    expect((await request(app).get('/api/search?q=quijote')).status).toBe(401);
  });
});

describe('Seguridad general', () => {
  test('envía cabeceras de seguridad (helmet) y oculta x-powered-by', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeDefined();
  });
  test('ruta inexistente devuelve 404 JSON', async () => {
    const res = await request(app).get('/api/nada');
    expect(res.status).toBe(404);
  });
});
