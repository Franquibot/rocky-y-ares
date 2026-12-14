import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Dueno, Mascota } from '../models';
import { StorageService } from './storage.service';

export interface MascotaConDueno extends Mascota {
  dueno: Dueno;
}

@Injectable({ providedIn: 'root' })
export class MascotaService {
  private readonly mascotasSubject: BehaviorSubject<Mascota[]>;
  private readonly duenosSubject: BehaviorSubject<Dueno[]>;

  constructor(private storage: StorageService) {
    this.mascotasSubject = new BehaviorSubject<Mascota[]>(this.storage.obtenerMascotas());
    this.duenosSubject = new BehaviorSubject<Dueno[]>(this.storage.obtenerDuenos());
  }

  get mascotas$(): Observable<Mascota[]> {
    return this.mascotasSubject.asObservable();
  }

  get duenos$(): Observable<Dueno[]> {
    return this.duenosSubject.asObservable();
  }

  obtenerTodas(): Mascota[] {
    return this.mascotasSubject.value;
  }

  obtenerPorId(id: string): Mascota | undefined {
    return this.mascotasSubject.value.find((m) => m.id === id);
  }

  obtenerDuenoPorId(id: string): Dueno | undefined {
    return this.duenosSubject.value.find((d) => d.id === id);
  }

  obtenerConDueno(): MascotaConDueno[] {
    return this.mascotasSubject.value.map((m) => ({
      ...m,
      dueno: this.obtenerDuenoPorId(m.duenoId) ?? {
        id: '',
        nombre: 'Sin dueño',
        telefono: '',
        email: ''
      }
    }));
  }

  crear(mascota: Omit<Mascota, 'id'>, dueno: Omit<Dueno, 'id'>): Mascota {
    const duenoId = this.storage.generarId('d');
    const nuevoDueno: Dueno = { id: duenoId, ...dueno };
    const nuevaMascota: Mascota = {
      id: this.storage.generarId('m'),
      ...mascota,
      duenoId
    };

    const duenos = [...this.duenosSubject.value, nuevoDueno];
    const mascotas = [...this.mascotasSubject.value, nuevaMascota];

    this.storage.guardarDuenos(duenos);
    this.storage.guardarMascotas(mascotas);
    this.duenosSubject.next(duenos);
    this.mascotasSubject.next(mascotas);

    return nuevaMascota;
  }

  actualizar(id: string, datos: Partial<Mascota>, duenoDatos?: Partial<Dueno>): Mascota | undefined {
    const mascotas = [...this.mascotasSubject.value];
    const index = mascotas.findIndex((m) => m.id === id);
    if (index < 0) {
      return undefined;
    }

    mascotas[index] = { ...mascotas[index], ...datos };
    this.storage.guardarMascotas(mascotas);
    this.mascotasSubject.next(mascotas);

    if (duenoDatos) {
      const duenos = [...this.duenosSubject.value];
      const dIndex = duenos.findIndex((d) => d.id === mascotas[index].duenoId);
      if (dIndex >= 0) {
        duenos[dIndex] = { ...duenos[dIndex], ...duenoDatos };
        this.storage.guardarDuenos(duenos);
        this.duenosSubject.next(duenos);
      }
    }

    return mascotas[index];
  }

  eliminar(id: string): boolean {
    const mascotas = this.mascotasSubject.value.filter((m) => m.id !== id);
    if (mascotas.length === this.mascotasSubject.value.length) {
      return false;
    }
    this.storage.guardarMascotas(mascotas);
    this.mascotasSubject.next(mascotas);
    return true;
  }
}
