const request = require('supertest');
const { crearAppDeContrato } = require('./apoyo');

describe('Contrato: DELETE /citas/{citaId} (cancelarCita)', () => {
  test('404: cancelar una cita inexistente responde con el esquema Error', async () => {
    const respuesta = await request(crearAppDeContrato()).delete('/api/v1/citas/cita-no-existe');

    expect(respuesta.status).toBe(404);
    expect(respuesta).toSatisfyApiSpec();
  });
});