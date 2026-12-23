// Factor XII: proceso de administración puntual. Crea la tabla citas si no existe, le agrega el índice
// de horario si le falta y termina. Se puede ejecutar varias veces.
// Se ejecuta con la misma imagen y la misma configuración: node scripts/migrar.js
const mysql = require('mysql2/promise');
const { logger } = require('../src/shared/logger');

const SQL_CREAR_TABLA = `CREATE TABLE IF NOT EXISTS citas (
  cita_id VARCHAR(64) PRIMARY KEY,
  cliente_id VARCHAR(64) NOT NULL,
  mascota_id VARCHAR(64) NOT NULL,
  fecha CHAR(10) NOT NULL,
  hora CHAR(5) NOT NULL,
  motivo VARCHAR(255) NULL,
  prioridad VARCHAR(20) NOT NULL,
  estado VARCHAR(20) NOT NULL,
  creada_en TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
)`;

// Una sola cita activa por horario: una cita cancelada deja la columna en NULL, y un índice único admite varios NULL.
const SQL_AGREGAR_INDICE = `ALTER TABLE citas
  ADD COLUMN turno_activo CHAR(16)
    GENERATED ALWAYS AS (IF(estado = 'cancelada', NULL, CONCAT(fecha, ' ', hora))) STORED,
  ADD UNIQUE INDEX uq_citas_turno_activo (turno_activo)`;

const SQL_BUSCAR_INDICE = `SELECT 1 FROM information_schema.statistics
  WHERE table_schema = DATABASE() AND table_name = 'citas' AND index_name = 'uq_citas_turno_activo'`;

async function agregarIndiceDeHorario(conexion) {
  const [filas] = await conexion.query(SQL_BUSCAR_INDICE);
  if (filas.length > 0) {
    return;
  }
  try {
    await conexion.query(SQL_AGREGAR_INDICE);
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') {
      throw error;
    }
    throw new Error(`Hay citas activas repetidas en un mismo horario; cancele las que sobren: ${error.message}`);
  }
}

async function migrar() {
  if (!process.env.DATABASE_URL) {
    throw new Error('Falta la variable de entorno DATABASE_URL (revise .env.example)');
  }
  const conexion = await mysql.createConnection(process.env.DATABASE_URL);
  try {
    await conexion.query(SQL_CREAR_TABLA);
    await agregarIndiceDeHorario(conexion);
  } finally {
    await conexion.end();
  }
}

migrar()
  .then(() => logger.info({ operacion: 'migrar', resultado: 'tabla citas lista' }))
  .catch((error) => {
    logger.error({ operacion: 'migrar', resultado: error.message });
    process.exitCode = 1;
  });
