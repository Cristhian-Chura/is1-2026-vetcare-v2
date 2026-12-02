const request = require('supertest');
const { CITA_VALIDA, crearAppDeContrato } = require('./apoyo');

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
});