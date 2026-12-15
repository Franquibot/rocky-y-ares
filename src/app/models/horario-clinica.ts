import type { Cita } from './index';

export type EstadoFranja = 'libre' | 'ocupada' | 'pasada';

export interface FranjaHoraria {
  hora: string;
  estado: EstadoFranja;
  cita?: Cita;
}

/** Horario de atención de la clínica: 09:00 a 17:30, citas de 30 minutos. */
export class HorarioClinica {
  readonly aperturaHora = 9;
  readonly cierreHora = 18;
  readonly duracionMinutos = 30;

  generarFranjas(): string[] {
    const franjas: string[] = [];
    for (let hora = this.aperturaHora; hora < this.cierreHora; hora++) {
      for (let minuto = 0; minuto < 60; minuto += this.duracionMinutos) {
        franjas.push(
          `${hora.toString().padStart(2, '0')}:${minuto.toString().padStart(2, '0')}`
        );
      }
    }
    return franjas;
  }

  fechaLocal(fecha: Date = new Date()): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  parsearFecha(fecha: string): Date {
    const [anio, mes, dia] = fecha.split('-').map(Number);
    return new Date(anio, (mes || 1) - 1, dia || 1);
  }

  esPasada(fecha: string, hora: string, ahora: Date = new Date()): boolean {
    const [horas, minutos] = hora.split(':').map(Number);
    const momento = this.parsearFecha(fecha);
    momento.setHours(horas || 0, minutos || 0, 0, 0);
    return momento.getTime() < ahora.getTime();
  }

  clasificar(fecha: string, citas: Cita[], ahora: Date = new Date()): FranjaHoraria[] {
    return this.generarFranjas().map((hora) => {
      const cita = citas.find(
        (item) => item.fecha === fecha && item.hora === hora && item.estado !== 'cancelada'
      );
      if (cita) {
        return { hora, estado: 'ocupada', cita };
      }
      if (this.esPasada(fecha, hora, ahora)) {
        return { hora, estado: 'pasada' };
      }
      return { hora, estado: 'libre' };
    });
  }
}
