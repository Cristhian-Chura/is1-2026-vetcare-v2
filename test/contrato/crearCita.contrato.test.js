const request = require('supertest');
const { PROPIEDADES_CITA_RESPONSE, CITA_VALIDA, propiedadesNoDeclaradas, crearAppDeContrato } = require('./apoyo');

describe('Contrato: POST /citas (crearCita)', () => {
  test('201: crea la cita y responde CitaResponse', async () => {
    const respuesta = await request(crearAppDeContrato()).post('/api/v1/citas').send(CITA_VALIDA);

    expect(respuesta.status).toBe(201);
    expect(respuesta).toSatisfyApiSpec();
  });
  test('201: el cuerpo no trae propiedades que CitaResponse no declara', async () => {
    const respuesta = await request(crearAppDeContrato())
      .post('/api/v1/citas')
      .send({ ...CITA_VALIDA, prioridad: 'urgente' });

    expect(propiedadesNoDeclaradas(respuesta.body, PROPIEDADES_CITA_RESPONSE)).toEqual([]);
  });
  test('400: una petición sin un campo obligatorio responde con el esquema Error', async () => {
    const { mascotaId, ...sinMascota } = CITA_VALIDA;

    const respuesta = await request(crearAppDeContrato()).post('/api/v1/citas').send(sinMascota);

    expect(mascotaId).toBe('mascota-01');
    expect(respuesta.status).toBe(400);
    expect(respuesta).toSatisfyApiSpec();
  });
});
