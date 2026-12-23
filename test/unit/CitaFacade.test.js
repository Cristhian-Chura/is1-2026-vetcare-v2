const { CitaFacade } = require('../../src/services/CitaFacade');
const { TransicionInvalidaError, HorarioOcupadoError } = require('../../src/domain/Cita');

function crearFachada(citaGuardada) {
  const citaRepository = {
    buscarPorId: jest.fn().mockResolvedValue(citaGuardada),
    guardar: jest.fn().mockResolvedValue(citaGuardada),
    eliminar: jest.fn(),
  };
  const citaFacade = new CitaFacade({ availabilityService: {}, petService: {}, citaRepository });
  return { citaFacade, citaRepository };
}

describe('CitaFacade.cancelarCita', () => {
  test('rechaza con CITA_NO_ENCONTRADA y 404 si la cita no existe', async () => {
    const { citaFacade } = crearFachada(null);
    await expect(citaFacade.cancelarCita('cita-99')).rejects.toMatchObject({
      codigo: 'CITA_NO_ENCONTRADA',
      status: 404,
    });
  });

  test('cancela la cita y la guarda sin borrarla (eliminación lógica, ADR-003)', async () => {
    const cita = { citaId: 'cita-1', cancelar: jest.fn() };
    const { citaFacade, citaRepository } = crearFachada(cita);

    const resultado = await citaFacade.cancelarCita('cita-1');

    expect(cita.cancelar).toHaveBeenCalled();
    expect(citaRepository.guardar).toHaveBeenCalledWith(cita);
    expect(citaRepository.eliminar).not.toHaveBeenCalled();
    expect(resultado).toBe(cita);
  });

  test('traduce el rechazo del dominio a CITA_NO_CANCELABLE con 400 y no guarda', async () => {
    const cita = {
      citaId: 'cita-2',
      cancelar: jest.fn(() => {
        throw new TransicionInvalidaError('No se puede cancelar una cita en estado finalizada');
      }),
    };
    const { citaFacade, citaRepository } = crearFachada(cita);

    await expect(citaFacade.cancelarCita('cita-2')).rejects.toMatchObject({
      codigo: 'CITA_NO_CANCELABLE',
      status: 400,
    });
    expect(citaRepository.guardar).not.toHaveBeenCalled();
  });
});

describe('CitaFacade.crearCita: horario ocupado', () => {
  const SOLICITUD = { clienteId: 'cliente-01', mascotaId: 'mascota-01', fecha: '2026-11-20', hora: '10:00' };

  function crearFachadaCon(fallo) {
    return new CitaFacade({
      availabilityService: { horarioDisponible: jest.fn().mockResolvedValue(true) },
      petService: { mascotaValida: jest.fn().mockResolvedValue(true) },
      citaRepository: { guardar: jest.fn().mockRejectedValue(fallo) },
    });
  }

  test('traduce HorarioOcupadoError a HORARIO_NO_DISPONIBLE con 400 y el horario recibido', async () => {
    const citaFacade = crearFachadaCon(new HorarioOcupadoError('2026-11-20', '10:00'));

    await expect(citaFacade.crearCita(SOLICITUD)).rejects.toMatchObject({
      codigo: 'HORARIO_NO_DISPONIBLE',
      status: 400,
      message: 'Ya existe una cita el 2026-11-20 a las 10:00',
    });
  });
  test('no disfraza un fallo inesperado como horario ocupado', async () => {
    const caida = new Error('conexión rechazada');

    await expect(crearFachadaCon(caida).crearCita(SOLICITUD)).rejects.toBe(caida);
  });
});
