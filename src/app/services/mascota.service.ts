import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Dueno, Mascota } from '../models';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';

export interface MascotaConDueno extends Mascota {
  dueno: Dueno;
}

@Injectable({ providedIn: 'root' })
export class MascotaService {
  private readonly mascotasSubject: BehaviorSubject<Mascota[]>;
  private readonly duenosSubject: BehaviorSubject<Dueno[]>;

  constructor(
    private storage: StorageService,
    private auth: AuthService
  ) {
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

  obtenerVisibles(): Mascota[] {
    const sesion = this.auth.usuarioActual;
    if (!sesion) {
      return [];
    }
    if (sesion.rol === 'personal') {
      return this.obtenerTodas();
    }
    return this.obtenerTodas().filter((m) => m.duenoId === sesion.duenoId);
  }

  obtenerPorId(id: string): Mascota | undefined {
    const mascota = this.mascotasSubject.value.find((m) => m.id === id);
    if (!mascota) {
      return undefined;
    }
    if (!this.puedeVer(mascota)) {
      return undefined;
    }
    return mascota;
  }

  obtenerDuenoPorId(id: string): Dueno | undefined {
    return this.duenosSubject.value.find((d) => d.id === id);
  }

  obtenerDuenos(): Dueno[] {
    return this.duenosSubject.value;
  }

  obtenerConDueno(): MascotaConDueno[] {
    return this.obtenerVisibles().map((m) => ({
      ...m,
      dueno: this.obtenerDuenoPorId(m.duenoId) ?? {
        id: '',
        nombre: 'Sin dueño',
        telefono: '',
        email: ''
      }
    }));
  }

  puedeVer(mascota: Mascota): boolean {
    const sesion = this.auth.usuarioActual;
    if (!sesion) {
      return false;
    }
    if (sesion.rol === 'personal') {
      return true;
    }
    return mascota.duenoId === sesion.duenoId;
  }

  crearParaDuenoExistente(
    mascota: Omit<Mascota, 'id'>,
    duenoId: string
  ): Mascota {
    const nuevaMascota: Mascota = {
      id: this.storage.generarId('m'),
      ...mascota,
      duenoId
    };
    const mascotas = [...this.mascotasSubject.value, nuevaMascota];
    this.storage.guardarMascotas(mascotas);
    this.mascotasSubject.next(mascotas);
    return nuevaMascota;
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

  crearComoDuenoAutenticado(
    datos: Omit<Mascota, 'id' | 'duenoId'>
  ): Mascota | undefined {
    const duenoId = this.auth.usuarioActual?.duenoId;
    if (!duenoId) {
      return undefined;
    }
    return this.crearParaDuenoExistente({ ...datos, duenoId }, duenoId);
  }

  actualizar(id: string, datos: Partial<Mascota>, duenoDatos?: Partial<Dueno>): Mascota | undefined {
    const mascotas = [...this.mascotasSubject.value];
    const index = mascotas.findIndex((m) => m.id === id);
    if (index < 0 || !this.puedeVer(mascotas[index])) {
      return undefined;
    }

    mascotas[index] = { ...mascotas[index], ...datos };
    this.storage.guardarMascotas(mascotas);
    this.mascotasSubject.next(mascotas);

    if (duenoDatos && this.auth.esPersonal()) {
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
    if (!this.auth.esPersonal()) {
      return false;
    }
    const mascotas = this.mascotasSubject.value.filter((m) => m.id !== id);
    if (mascotas.length === this.mascotasSubject.value.length) {
      return false;
    }
    this.storage.guardarMascotas(mascotas);
    this.mascotasSubject.next(mascotas);
    return true;
  }

  refrescarDuenos(): void {
    this.duenosSubject.next(this.storage.obtenerDuenos());
  }
}
