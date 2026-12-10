import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'secreto_de_prueba';

jest.unstable_mockModule('../config/db.js', () => ({
  pool: { query: jest.fn() },
}));

const { default: router } = await import('../routes/conversaciones.js');
const app = express().use(express.json(), router);

describe('Protección con verificarToken', () => {
  test('GET /usuarios/buscar sin token → 401', async () => {
    const res = await request(app).get('/usuarios/buscar?email=a@mail.com');
    expect(res.statusCode).toBe(401);
    expect(res.body.mensaje).toBe('Acceso denegado. No hay token.');
  });

  test('con token falso → 401', async () => {
    const res = await request(app)
      .get('/usuarios/buscar?email=a@mail.com')
      .set('Authorization', 'Bearer token_falso');
    expect(res.statusCode).toBe(401);
    expect(res.body.mensaje).toBe('Token inválido o expirado.');
  });

  test('con token válido → pasa el middleware', async () => {
    const token = jwt.sign({ id_usuario: 1 }, 'secreto_de_prueba');
    const res = await request(app)
      .get('/usuarios/buscar') 
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(400); 
    expect(res.body.error).toBe('Se requiere un correo');
  });
});