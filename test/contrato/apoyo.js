// Apoyo de las pruebas de contrato (Semana 15). Las pruebas leen el contrato de docs/contratos, nunca una copia.
const path = require('node:path');
const jestOpenAPI = require('jest-openapi').default;
const { crearApp } = require('../../src/app');
const { CitaRepositoryEnMemoria } = require('../../src/repositories/CitaRepository');

jestOpenAPI(path.resolve(__dirname, '../../docs/contratos/OpenAPI.yaml'));

// Propiedades que declara components.schemas.CitaResponse: BaseCita más las del segundo allOf.
// Si el contrato cambia, esta lista cambia en el mismo PR que lo aplica.
const PROPIEDADES_CITA_RESPONSE = ['mascotaId', 'clienteId', 'fecha', 'hora', 'motivo', 'citaId', 'prioridad', 'estado'];

const CITA_VALIDA = { clienteId: 'cliente-01', mascotaId: 'mascota-01', fecha: '2026-12-01', hora: '10:00' };

// Devuelve las claves del cuerpo que el esquema no declara (el esquema no fija additionalProperties).
function propiedadesNoDeclaradas(cuerpo, declaradas) {
  return Object.keys(cuerpo).filter((clave) => !declaradas.includes(clave));
}

function crearAppDeContrato(citaRepository = new CitaRepositoryEnMemoria()) {
  return crearApp({ horario: { apertura: 8, cierre: 18 }, citaRepository });
}

module.exports = { PROPIEDADES_CITA_RESPONSE, CITA_VALIDA, propiedadesNoDeclaradas, crearAppDeContrato };
