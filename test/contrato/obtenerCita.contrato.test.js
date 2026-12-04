const request = require('supertest');
const { PROPIEDADES_CITA_RESPONSE, CITA_VALIDA, propiedadesNoDeclaradas, crearAppDeContrato } = require('./apoyo');

describe('Contrato: GET /citas/{citaId} (obtenerCita)', () => {
  test('404: una cita inexistente responde con el esquema Error', async () => {
    const respuesta = await request(crearAppDeContrato()).get('/api/v1/citas/cita-no-existe');

    expect(respuesta.status).toBe(404);
    expect(respuesta).toSatisfyApiSpec();
  });

  test('200: devuelve la cita creada con el esquema CitaResponse y sin propiedades no declaradas', async () => {
    const app = crearAppDeContrato();
    const creada = await request(app).post('/api/v1/citas').send({ ...CITA_VALIDA, motivo: 'Vacuna anual' });

    const respuesta = await request(app).get(`/api/v1/citas/${creada.body.citaId}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta).toSatisfyApiSpec();
    expect(propiedadesNoDeclaradas(respuesta.body, PROPIEDADES_CITA_RESPONSE)).toEqual([]);
  });
});