const request = require('supertest');
const { PROPIEDADES_CITA_RESPONSE, CITA_VALIDA, propiedadesNoDeclaradas, crearAppDeContrato } = require('./apoyo');

describe('Contrato: GET /citas (listarCitas)', () => {
  test('200: devuelve las citas como arreglo de CitaResponse', async () => {
    const app = crearAppDeContrato();
    await request(app).post('/api/v1/citas').send(CITA_VALIDA);
    await request(app)
      .post('/api/v1/citas')
      .send({ ...CITA_VALIDA, hora: '11:00', motivo: 'Vacunación' });

    const respuesta = await request(app).get('/api/v1/citas');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toHaveLength(2);
    expect(respuesta).toSatisfyApiSpec();
  });

  test('200: ningún elemento trae propiedades que CitaResponse no declara', async () => {
    const app = crearAppDeContrato();
    await request(app).post('/api/v1/citas').send(CITA_VALIDA);

    const respuesta = await request(app).get('/api/v1/citas');

    expect(respuesta.body.flatMap((cita) => propiedadesNoDeclaradas(cita, PROPIEDADES_CITA_RESPONSE))).toEqual([]);
  });
});
