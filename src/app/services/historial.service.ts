import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Atencion } from '../models';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class HistorialService {
  private readonly atencionesSubject: BehaviorSubject<Atencion[]>;

  constructor(private storage: StorageService) {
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

  obtenerPorMascota(mascotaId: string): Atencion[] {
    return this.atencionesSubject.value
      .filter((a) => a.mascotaId === mascotaId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  crear(datos: Omit<Atencion, 'id'>): Atencion {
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
