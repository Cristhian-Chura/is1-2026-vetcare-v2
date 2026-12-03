const request = require('supertest');
const { PROPIEDADES_CITA_RESPONSE, CITA_VALIDA, propiedadesNoDeclaradas, crearAppDeContrato } = require('./apoyo');

describe('Contrato: GET /citas/{citaId} (obtenerCita)', () => {
  test('404: una cita inexistente responde con el esquema Error', async () => {
    const respuesta = await request(crearAppDeContrato()).get('/api/v1/citas/cita-no-existe');

    expect(respuesta.status).toBe(404);
    expect(respuesta).toSatisfyApiSpec();
  });
});