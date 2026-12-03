const request = require('supertest');
const { PROPIEDADES_CITA_RESPONSE, CITA_VALIDA, propiedadesNoDeclaradas, crearAppDeContrato } = require('./apoyo');

describe('Contrato: POST /citas (crearCita)', () => {
  test('201: crea la cita y responde CitaResponse', async () => {
    const respuesta = await request(crearAppDeContrato()).post('/api/v1/citas').send(CITA_VALIDA);

    expect(respuesta.status).toBe(201);
    expect(respuesta).toSatisfyApiSpec();
  });
});