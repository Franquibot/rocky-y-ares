

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Cita, EstadoCita, FranjaHoraria, HorarioClinica, RolUsuario } from '../models';
import { AuthService } from './auth.service';
import { MascotaService } from './mascota.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class CitaService {
  private readonly citasSubject: BehaviorSubject<Cita[]>;
  private readonly horario = new HorarioClinica();

  constructor(
    private storage: StorageService,
    private auth: AuthService,
    private mascotaService: MascotaService
  ) {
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

  obtenerVisibles(): Cita[] {
    const sesion = this.auth.usuarioActual;
    if (!sesion) {
      return [];
    }
    if (sesion.rol === 'personal') {
      return this.obtenerTodas();
    }

    const idsMascotas = new Set(
      this.mascotaService.obtenerVisibles().map((m) => m.id)
    );
    return this.obtenerTodas().filter((c) => idsMascotas.has(c.mascotaId));
  }

  obtenerPorId(id: string): Cita | undefined {
    return this.obtenerVisibles().find((c) => c.id === id);
  }

  obtenerPorFecha(fecha: string): Cita[] {
    return this.obtenerVisibles().filter((c) => c.fecha === fecha);
  }

  obtenerProximas(horas = 48): Cita[] {
    const ahora = new Date();
    const limite = new Date(ahora.getTime() + horas * 60 * 60 * 1000);

    return this.obtenerVisibles().filter((c) => {
      if (c.estado === 'cancelada' || c.estado === 'completada') {
        return false;
      }
      const fechaCita = new Date(`${c.fecha}T${c.hora}:00`);
      return fechaCita >= ahora && fechaCita <= limite;
    });
  }

  esHorarioLaboral(hora: string): boolean {
    return this.horario.generarFranjas().includes(hora);
  }

  obtenerFranjas(fecha: string): FranjaHoraria[] {
    return this.horario.clasificar(fecha, this.citasSubject.value);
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

  crear(
    datos: Omit<Cita, 'id' | 'estado' | 'solicitadoPor'> & {
      estado?: EstadoCita;
      solicitadoPor?: RolUsuario;
    }
  ): Cita {
    const sesion = this.auth.usuarioActual;
    if (!sesion) {
      throw new Error('Debe iniciar sesión.');
    }

    const mascota = this.mascotaService.obtenerPorId(datos.mascotaId);
    if (!mascota) {
      throw new Error('No tiene permiso para agendar esta mascota.');
    }

    if (!this.esHorarioLaboral(datos.hora)) {
      throw new Error('El horario debe estar entre 09:00 y 17:30.');
    }
    if (this.haySolapamiento(datos.fecha, datos.hora)) {
      throw new Error('Ya existe una cita en ese horario.');
    }

    const estadoInicial: EstadoCita =
      datos.estado ?? (sesion.rol === 'personal' ? 'confirmada' : 'pendiente');

    const nueva: Cita = {
      id: this.storage.generarId('c'),
      mascotaId: datos.mascotaId,
      fecha: datos.fecha,
      hora: datos.hora,
      motivo: datos.motivo,
      estado: estadoInicial,
      solicitadoPor: datos.solicitadoPor ?? sesion.rol,
      notasPersonal: datos.notasPersonal
    };

    const citas = [...this.citasSubject.value, nueva];
    this.storage.guardarCitas(citas);
    this.citasSubject.next(citas);
    return nueva;
  }

  actualizarEstado(id: string, estado: EstadoCita, notasPersonal?: string): Cita | undefined {
    const citas = [...this.citasSubject.value];
    const index = citas.findIndex((c) => c.id === id);
    if (index < 0) {
      return undefined;
    }

    const cita = citas[index];
    const sesion = this.auth.usuarioActual;
    if (!sesion) {
      return undefined;
    }

    if (sesion.rol === 'dueno') {
      const mascota = this.mascotaService.obtenerPorId(cita.mascotaId);
      if (!mascota) {
        return undefined;
      }
      if (estado !== 'cancelada') {
        throw new Error('Los dueños solo pueden cancelar sus citas.');
      }
      if (cita.estado === 'completada') {
        throw new Error('No se puede cancelar una cita completada.');
      }
    }

    citas[index] = {
      ...cita,
      estado,
      notasPersonal: notasPersonal ?? cita.notasPersonal
    };
    this.storage.guardarCitas(citas);
    this.citasSubject.next(citas);
    return citas[index];
  }

  eliminar(id: string): boolean {
    if (!this.auth.esPersonal()) {
      return false;
    }
    const citas = this.citasSubject.value.filter((c) => c.id !== id);
    if (citas.length === this.citasSubject.value.length) {
      return false;
    }
    this.storage.guardarCitas(citas);
    this.citasSubject.next(citas);
    return true;
  }
}
