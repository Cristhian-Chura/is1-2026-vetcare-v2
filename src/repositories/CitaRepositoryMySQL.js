// Factores VI y IV: las citas viven en MySQL, un servicio de respaldo conectado por DATABASE_URL.
// El proceso no guarda nada entre peticiones; el id es un UUID, sin contador en memoria.
const { randomUUID } = require('node:crypto');
const { Cita, HorarioOcupadoError } = require('../domain/Cita');

const COLUMNAS = 'cita_id, cliente_id, mascota_id, fecha, hora, motivo, prioridad, estado';
const SQL_INSERTAR = `INSERT INTO citas (${COLUMNAS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
// De una cita existente solo cambia el estado (cancelar es una eliminación lógica, ADR-003).
const SQL_ACTUALIZAR_ESTADO = 'UPDATE citas SET estado = ? WHERE cita_id = ?';
// Índice único que crea scripts/migrar.js: impide dos citas activas en la misma fecha y hora.
const INDICE_HORARIO = 'uq_citas_turno_activo';

function esHorarioOcupado(error) {
  return error.code === 'ER_DUP_ENTRY' && error.message.includes(INDICE_HORARIO);
}

function aValores(cita) {
  return [cita.citaId, cita.clienteId, cita.mascotaId, cita.fecha, cita.hora, cita.motivo, cita.prioridad, cita.estado];
}

function aCita(fila) {
  const cita = new Cita({
    citaId: fila.cita_id,
    clienteId: fila.cliente_id,
    mascotaId: fila.mascota_id,
    fecha: fila.fecha,
    hora: fila.hora,
    motivo: fila.motivo,
    prioridad: fila.prioridad,
  });
  cita.estado = fila.estado;
  return cita;
}

class CitaRepositoryMySQL {
  constructor(pool) {
    this.pool = pool;
  }
  // Guarda la cita: si es nueva le asigna un id UUID y la inserta; si ya existe, actualiza su estado.
  async guardar(cita) {
    if (cita.citaId) {
      await this.pool.execute(SQL_ACTUALIZAR_ESTADO, [cita.estado, cita.citaId]);
      return cita;
    }
    cita.citaId = `cita-${randomUUID()}`;
    await this.#insertar(cita);
    return cita;
  }
  // Inserta la cita; si otra ya ocupa el horario, traduce el rechazo de MySQL a un error del dominio.
  async #insertar(cita) {
    try {
      await this.pool.execute(SQL_INSERTAR, aValores(cita));
    } catch (error) {
      if (!esHorarioOcupado(error)) {
        throw error;
      }
      throw new HorarioOcupadoError(cita.fecha, cita.hora);
    }
  }
  // Busca una cita por su id; devuelve null si no existe.
  async buscarPorId(citaId) {
    const [filas] = await this.pool.execute(`SELECT ${COLUMNAS} FROM citas WHERE cita_id = ?`, [citaId]);
    // Devuelve null si no existe: es el contrato del repositorio y la fachada lo traduce a 404.
    return filas.length > 0 ? aCita(filas[0]) : null;
  }
  // Lista todas las citas en el orden en que se crearon.
  async listar() {
    const [filas] = await this.pool.execute(`SELECT ${COLUMNAS} FROM citas ORDER BY creada_en, cita_id`);
    return filas.map(aCita);
  }
}

module.exports = { CitaRepositoryMySQL };
