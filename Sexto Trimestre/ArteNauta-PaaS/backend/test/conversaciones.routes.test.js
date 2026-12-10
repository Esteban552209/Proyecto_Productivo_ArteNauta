import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

const query = jest.fn();

jest.unstable_mockModule('../config/db.js', () => ({ pool: { query } }));
jest.unstable_mockModule('../middlewares/verificarToken.js', () => ({
  verificarToken: (req, res, next) => next(),
}));

const { default: router } = await import('../routes/conversaciones.js');
const app = express().use(express.json(), router);

// Simula la respuesta de pg: { rows, rowCount }
const ok = (rows = []) => ({ rows, rowCount: rows.length });

beforeEach(() => query.mockReset());
afterEach(() => jest.restoreAllMocks());

describe('GET /usuarios/buscar', () => {
  test('sin email ni correo → 400', async () => {
    const res = await request(app).get('/usuarios/buscar');
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Se requiere un correo');
    expect(query).not.toHaveBeenCalled();
  });

  test.each(['email', 'correo'])('?%s=... → 200 con el usuario', async (param) => {
    const usuario = { id_usuario: 3, nombre: 'Ana', apellido: 'Ruiz', email: 'a@mail.com' };
    query.mockResolvedValueOnce(ok([usuario]));
    const res = await request(app).get(`/usuarios/buscar?${param}=a@mail.com`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(usuario);
    expect(query.mock.calls[0][1]).toEqual(['a@mail.com']);
  });

  test('correo inexistente → 200 con null', async () => {
    query.mockResolvedValueOnce(ok([]));
    const res = await request(app).get('/usuarios/buscar?email=no@mail.com');
    expect(res.statusCode).toBe(200);
    expect(res.text).toBe('null');
  });

  test('→ 500 si la BD falla', async () => {
    query.mockRejectedValueOnce(new Error('conexión caída'));
    const res = await request(app).get('/usuarios/buscar?email=a@mail.com');
    expect(res.statusCode).toBe(500);
    expect(res.body.error).toBe('conexión caída');
  });
});

describe('GET /conversaciones/usuario/:id_usuario', () => {
  test('id no numérico → 400', async () => {
    const res = await request(app).get('/conversaciones/usuario/abc');
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('id_usuario inválido');
    expect(query).not.toHaveBeenCalled();
  });

  test('→ 200 con nombre_otro armado', async () => {
    query.mockResolvedValueOnce(ok([
      { id_conversacion: 1, id_usuario_otro: 7, nombre: 'Ana', apellido: 'Ruiz' },
    ]));
    const res = await request(app).get('/conversaciones/usuario/6');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([{ id_conversacion: 1, id_usuario_otro: 7, nombre_otro: 'Ana Ruiz' }]);
    expect(query.mock.calls[0][1]).toEqual([6]);
  });

  test('sin nombre → "Usuario"', async () => {
    query.mockResolvedValueOnce(ok([
      { id_conversacion: 1, id_usuario_otro: 7, nombre: null, apellido: null },
    ]));
    const res = await request(app).get('/conversaciones/usuario/6');
    expect(res.body[0].nombre_otro).toBe('Usuario');
  });

  test('sin apellido → solo el nombre, sin espacio sobrante', async () => {
    query.mockResolvedValueOnce(ok([
      { id_conversacion: 1, id_usuario_otro: 7, nombre: 'Ana', apellido: null },
    ]));
    const res = await request(app).get('/conversaciones/usuario/6');
    expect(res.body[0].nombre_otro).toBe('Ana');
  });

  test('→ 500 si la BD falla', async () => {
    query.mockRejectedValueOnce(new Error('fallo'));
    const res = await request(app).get('/conversaciones/usuario/6');
    expect(res.statusCode).toBe(500);
  });
});

describe('POST /conversaciones', () => {
  const body = { id_usuario_1: 1, id_usuario_2: 2 };

  test('falta un id → 400', async () => {
    const res = await request(app).post('/conversaciones').send({ id_usuario_1: 1 });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Faltan campos');
    expect(query).not.toHaveBeenCalled();
  });

  test('ya existe → 200 con existe: true (1 sola consulta)', async () => {
    query.mockResolvedValueOnce(ok([{ id_conversacion: 5 }]));
    const res = await request(app).post('/conversaciones').send(body);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ id_conversacion: 5, existe: true });
    expect(query).toHaveBeenCalledTimes(1);
  });

  test('no existe → 201 con existe: false (3 consultas)', async () => {
    query
      .mockResolvedValueOnce(ok())                          
      .mockResolvedValueOnce(ok([{ id_conversacion: 9 }]))  
      .mockResolvedValueOnce(ok());                         
    const res = await request(app).post('/conversaciones').send(body);
    expect(res.statusCode).toBe(201);
    expect(res.body).toEqual({ id_conversacion: 9, existe: false });
    expect(query).toHaveBeenCalledTimes(3);
  });

  test('→ 500 si la BD falla', async () => {
    query.mockRejectedValueOnce(new Error('fallo'));
    const res = await request(app).post('/conversaciones').send(body);
    expect(res.statusCode).toBe(500);
  });
});

describe('GET /mensajes/:id_conversacion', () => {
  test('→ 200 con la lista', async () => {
    const filas = [{ id_mensaje: 1, contenido: 'Hola' }];
    query.mockResolvedValueOnce(ok(filas));
    const res = await request(app).get('/mensajes/5');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(filas);
  });

  test('sin mensajes → 200 con []', async () => {
    query.mockResolvedValueOnce(ok());
    const res = await request(app).get('/mensajes/5');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('→ 500 si la BD falla', async () => {
    query.mockRejectedValueOnce(new Error('fallo'));
    const res = await request(app).get('/mensajes/5');
    expect(res.statusCode).toBe(500);
  });
});

describe('POST /mensajes', () => {
  const body = { id_conversacion: 5, id_usuario: 1, contenido: 'Hola' };

  test.each(['id_conversacion', 'id_usuario', 'contenido'])(
    'sin %s → 400', async (campo) => {
      const incompleto = { ...body };
      delete incompleto[campo];
      const res = await request(app).post('/mensajes').send(incompleto);
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Datos incompletos');
      expect(query).not.toHaveBeenCalled();
    });

  test('→ 201, guarda mensaje y crea notificación (3 consultas)', async () => {
    const mensaje = { id_mensaje: 1, contenido: 'Hola' };
    query
      .mockResolvedValueOnce(ok([mensaje]))        
      .mockResolvedValueOnce(ok([{ id_usuario: 7 }])) 
      .mockResolvedValueOnce(ok());                
    const res = await request(app).post('/mensajes').send(body);
    expect(res.statusCode).toBe(201);
    expect(res.body).toEqual(mensaje);
    expect(query).toHaveBeenCalledTimes(3);
  });

  test('sin receptor → 201 sin notificación (2 consultas)', async () => {
    query
      .mockResolvedValueOnce(ok([{ id_mensaje: 1 }]))
      .mockResolvedValueOnce(ok());
    const res = await request(app).post('/mensajes').send(body);
    expect(res.statusCode).toBe(201);
    expect(query).toHaveBeenCalledTimes(2);
  });

  test('si falla la notificación, igual responde 201', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    query
      .mockResolvedValueOnce(ok([{ id_mensaje: 1 }]))
      .mockResolvedValueOnce(ok([{ id_usuario: 7 }]))
      .mockRejectedValueOnce(new Error('invalid input value for enum'));
    const res = await request(app).post('/mensajes').send(body);
    expect(res.statusCode).toBe(201);
    expect(console.error).toHaveBeenCalled();
  });

  test('si falla el INSERT del mensaje → 500', async () => {
    query.mockRejectedValueOnce(new Error('fallo'));
    const res = await request(app).post('/mensajes').send(body);
    expect(res.statusCode).toBe(500);
  });
});