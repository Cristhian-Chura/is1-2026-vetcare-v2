const request = require('supertest');
const { CITA_VALIDA, crearAppDeContrato } = require('./apoyo');
const { logger } = require('../../src/shared/logger');

// Repositorio que simula la base de datos caída: toda operación falla.
function repositorioCaido() {
  const fallo = () => Promise.reject(new Error('conexión rechazada'));
  return { guardar: fallo, buscarPorId: fallo, listar: fallo };
}

describe('Contrato: 500 ErrorInterno en las operaciones de citas', () => {
  let espiaError;

  beforeEach(() => {
    espiaError = jest.spyOn(logger, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    espiaError.mockRestore();
  });

  test.each([
    ['GET /citas', (app) => request(app).get('/api/v1/citas')],
    ['POST /citas', (app) => request(app).post('/api/v1/citas').send(CITA_VALIDA)],
    ['GET /citas/{citaId}', (app) => request(app).get('/api/v1/citas/cita-1')],
    ['DELETE /citas/{citaId}', (app) => request(app).delete('/api/v1/citas/cita-1')],
  ])(
    '500: %s con el repositorio caído responde con el esquema Error y deja el fallo en el registro',
    async (_operacion, peticion) => {
      const respuesta = await peticion(crearAppDeContrato(repositorioCaido()));

      expect(respuesta.status).toBe(500);
      expect(respuesta).toSatisfyApiSpec();
      expect(espiaError).toHaveBeenCalled();
    },
  );
});
