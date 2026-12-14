import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Cita, EstadoCita } from '../models';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class CitaService {
  private readonly citasSubject: BehaviorSubject<Cita[]>;
  private readonly horaInicio = 9;
  private readonly horaFin = 18;

  constructor(private storage: StorageService) {
    this.citasSubject = new BehaviorSubject<Cita[]>(this.storage.obtenerCitas());
  }

  get citas$(): Observable<Cita[]> {
    return this.citasSubject.asObservable();
  }

  obtenerTodas(): Cita[] {
    return [...this.citasSubject.value].sort((a, b) =>
      `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`)
    );
  }

  obtenerPorId(id: string): Cita | undefined {
    return this.citasSubject.value.find((c) => c.id === id);
  }

  obtenerPorFecha(fecha: string): Cita[] {
    return this.obtenerTodas().filter((c) => c.fecha === fecha);
  }

  obtenerProximas(horas = 48): Cita[] {
    const ahora = new Date();
    const limite = new Date(ahora.getTime() + horas * 60 * 60 * 1000);

    return this.obtenerTodas().filter((c) => {
      if (c.estado === 'cancelada' || c.estado === 'completada') {
        return false;
      }
      const fechaCita = new Date(`${c.fecha}T${c.hora}:00`);
      return fechaCita >= ahora && fechaCita <= limite;
    });
  }

  esHorarioLaboral(hora: string): boolean {
    const [h] = hora.split(':').map(Number);
    return h >= this.horaInicio && h < this.horaFin;
  }

  haySolapamiento(fecha: string, hora: string, excluirId?: string): boolean {
    return this.citasSubject.value.some(
      (c) =>
        c.id !== excluirId &&
        c.fecha === fecha &&
        c.hora === hora &&
        c.estado !== 'cancelada'
    );
  }

  crear(datos: Omit<Cita, 'id' | 'estado'> & { estado?: EstadoCita }): Cita {
    if (!this.esHorarioLaboral(datos.hora)) {
      throw new Error('El horario debe estar entre 09:00 y 17:30.');
    }
    if (this.haySolapamiento(datos.fecha, datos.hora)) {
      throw new Error('Ya existe una cita en ese horario.');
    }

    const nueva: Cita = {
      id: this.storage.generarId('c'),
      mascotaId: datos.mascotaId,
      fecha: datos.fecha,
      hora: datos.hora,
      motivo: datos.motivo,
      estado: datos.estado ?? 'pendiente'
    };

    const citas = [...this.citasSubject.value, nueva];
    this.storage.guardarCitas(citas);
    this.citasSubject.next(citas);
    return nueva;
  }

  actualizarEstado(id: string, estado: EstadoCita): Cita | undefined {
    const citas = [...this.citasSubject.value];
    const index = citas.findIndex((c) => c.id === id);
    if (index < 0) {
      return undefined;
    }
    citas[index] = { ...citas[index], estado };
    this.storage.guardarCitas(citas);
    this.citasSubject.next(citas);
    return citas[index];
  }

  eliminar(id: string): boolean {
    const citas = this.citasSubject.value.filter((c) => c.id !== id);
    if (citas.length === this.citasSubject.value.length) {
      return false;
    }
    this.storage.guardarCitas(citas);
    this.citasSubject.next(citas);
    return true;
  }
}
