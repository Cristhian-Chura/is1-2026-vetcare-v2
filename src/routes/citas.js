const express = require('express');
const {
  crearCitaHandler,
  listarCitasHandler,
  obtenerCitaHandler,
  cancelarCitaHandler,
} = require('../controllers/CitaController');

function citasRouter(citaFacade) {
  const router = express.Router();

  router.get('/', listarCitasHandler(citaFacade));
  router.post('/', crearCitaHandler(citaFacade));
  router.get('/:citaId', obtenerCitaHandler(citaFacade));
  router.delete('/:citaId', cancelarCitaHandler(citaFacade));

  return router;
}

module.exports = { citasRouter };
