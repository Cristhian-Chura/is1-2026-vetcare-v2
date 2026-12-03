const request = require('supertest');
const { CITA_VALIDA, propiedadesNoDeclaradas, crearAppDeContrato } = require('./apoyo');

// Propiedades que declara la respuesta 200 de cancelarCita en el contrato.
const PROPIEDADES_CANCELACION = ['citaId', 'estado'];

async function crearCita(app) {
  const creada = await request(app).post('/api/v1/citas').send(CITA_VALIDA);
  return creada.body.citaId;
}

describe('Contrato: DELETE /citas/{citaId} (cancelarCita)', () => {
  test('404: cancelar una cita inexistente responde con el esquema Error', async () => {
    const respuesta = await request(crearAppDeContrato()).delete('/api/v1/citas/cita-no-existe');

    expect(respuesta.status).toBe(404);
    expect(respuesta).toSatisfyApiSpec();
  });

  test('400: cancelar una cita ya cancelada responde con el esquema Error', async () => {
    const app = crearAppDeContrato();
    const citaId = await crearCita(app);
    await request(app).delete(`/api/v1/citas/${citaId}`);

    const respuesta = await request(app).delete(`/api/v1/citas/${citaId}`);

    expect(respuesta.status).toBe(400);
    expect(respuesta).toSatisfyApiSpec();
  });

  test('200: cancela la cita y el cuerpo solo trae citaId y estado', async () => {
    const app = crearAppDeContrato();
    const citaId = await crearCita(app);

    const respuesta = await request(app).delete(`/api/v1/citas/${citaId}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta).toSatisfyApiSpec();
    expect(propiedadesNoDeclaradas(respuesta.body, PROPIEDADES_CANCELACION)).toEqual([]);
  });
});
