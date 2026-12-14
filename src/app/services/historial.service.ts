import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Atencion } from '../models';
import { AuthService } from './auth.service';
import { MascotaService } from './mascota.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class HistorialService {
  private readonly atencionesSubject: BehaviorSubject<Atencion[]>;

  constructor(
    private storage: StorageService,
    private auth: AuthService,
    private mascotaService: MascotaService
  ) {
    this.atencionesSubject = new BehaviorSubject<Atencion[]>(
      this.storage.obtenerAtenciones()
    );
  }

  get atenciones$(): Observable<Atencion[]> {
    return this.atencionesSubject.asObservable();
  }

  obtenerTodas(): Atencion[] {
    return [...this.atencionesSubject.value];
  }

  obtenerVisibles(): Atencion[] {
    const sesion = this.auth.usuarioActual;
    if (!sesion) {
      return [];
    }
    if (sesion.rol === 'personal') {
      return this.obtenerTodas();
    }
    const ids = new Set(this.mascotaService.obtenerVisibles().map((m) => m.id));
    return this.obtenerTodas().filter((a) => ids.has(a.mascotaId));
  }

  obtenerPorMascota(mascotaId: string): Atencion[] {
    const mascota = this.mascotaService.obtenerPorId(mascotaId);
    if (!mascota) {
      return [];
    }
    return this.atencionesSubject.value
      .filter((a) => a.mascotaId === mascotaId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  crear(datos: Omit<Atencion, 'id'>): Atencion {
    if (!this.auth.esPersonal()) {
      throw new Error('Solo el personal puede registrar atenciones clínicas.');
    }

    const nueva: Atencion = {
      id: this.storage.generarId('a'),
      ...datos
    };
    const atenciones = [...this.atencionesSubject.value, nueva];
    this.storage.guardarAtenciones(atenciones);
    this.atencionesSubject.next(atenciones);
    return nueva;
  }
}
