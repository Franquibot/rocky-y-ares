import { Cita } from './index';
import { HorarioClinica } from './horario-clinica';

describe('HorarioClinica', () => {
  const horario = new HorarioClinica();
  const cita: Cita = {
    id: 'c1',
    mascotaId: 'm1',
    fecha: '2026-12-20',
    hora: '10:00',
    motivo: 'Control',
    estado: 'confirmada',
    solicitadoPor: 'personal'
  };

  it('genera franjas de 30 minutos entre 09:00 y 17:30', () => {
    const franjas = horario.generarFranjas();
    expect(franjas[0]).toBe('09:00');
    expect(franjas[franjas.length - 1]).toBe('17:30');
    expect(franjas.length).toBe(18);
  });

  it('marca ocupada una hora con cita activa y libre el resto del futuro', () => {
    const ahora = new Date(2026, 11, 20, 8, 0, 0);
    const franjas = horario.clasificar('2026-12-20', [cita], ahora);
    expect(franjas.find((f) => f.hora === '10:00')?.estado).toBe('ocupada');
    expect(franjas.find((f) => f.hora === '11:00')?.estado).toBe('libre');
  });

  it('libera el horario si la cita fue cancelada', () => {
    const ahora = new Date(2026, 11, 20, 8, 0, 0);
    const franjas = horario.clasificar(
      '2026-12-20',
      [{ ...cita, estado: 'cancelada' }],
      ahora
    );
    expect(franjas.find((f) => f.hora === '10:00')?.estado).toBe('libre');
  });

  it('no ofrece como libre una hora ya pasada', () => {
    const ahora = new Date(2026, 11, 20, 12, 0, 0);
    const franjas = horario.clasificar('2026-12-20', [], ahora);
    expect(franjas.find((f) => f.hora === '09:00')?.estado).toBe('pasada');
    expect(franjas.find((f) => f.hora === '15:00')?.estado).toBe('libre');
  });
});
