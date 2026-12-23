const { CitaRepositoryEnMemoria } = require('../../src/repositories/CitaRepository');
const { Cita, HorarioOcupadoError } = require('../../src/domain/Cita');

describe('CitaRepositoryEnMemoria.listar', () => {
  test('prueba de arranque: un repositorio vacío lista cero citas', async () => {
    const repositorio = new CitaRepositoryEnMemoria();
    expect(await repositorio.listar()).toEqual([]);
  });
  test('lista las citas guardadas en el orden en que se guardaron', async () => {
    const repositorio = new CitaRepositoryEnMemoria();
    const primera = await repositorio.guardar({ motivo: 'Vacunación', fecha: '2026-11-20', hora: '10:00' });
    const segunda = await repositorio.guardar({ motivo: 'Control anual', fecha: '2026-11-20', hora: '11:00' });
    expect(await repositorio.listar()).toEqual([primera, segunda]);
  });
});

describe('CitaRepositoryEnMemoria.guardar: una sola cita activa por horario', () => {
  function citaDe(mascotaId, hora = '10:00') {
    return new Cita({ clienteId: 'cliente-01', mascotaId, fecha: '2026-11-20', hora });
  }

  test('rechaza una segunda cita en la misma fecha y hora', async () => {
    const repositorio = new CitaRepositoryEnMemoria();
    await repositorio.guardar(citaDe('mascota-01'));

    await expect(repositorio.guardar(citaDe('mascota-02'))).rejects.toThrow(HorarioOcupadoError);
    expect(await repositorio.listar()).toHaveLength(1);
  });
  test('acepta el mismo horario si la cita anterior se canceló', async () => {
    const repositorio = new CitaRepositoryEnMemoria();
    const primera = await repositorio.guardar(citaDe('mascota-01'));
    primera.cancelar();
    await repositorio.guardar(primera);

    await repositorio.guardar(citaDe('mascota-02'));

    expect(await repositorio.listar()).toHaveLength(2);
  });
});
