import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Dueno, RolUsuario, Usuario, UsuarioSesion } from '../models';
import { StorageService } from './storage.service';

const SESSION_KEY = 'rocky_sesion';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sesionSubject: BehaviorSubject<UsuarioSesion | null>;

  constructor(private storage: StorageService) {
    const guardada = localStorage.getItem(SESSION_KEY);
    const inicial = guardada ? (JSON.parse(guardada) as UsuarioSesion) : null;
    this.sesionSubject = new BehaviorSubject<UsuarioSesion | null>(inicial);
  }

  get sesion$(): Observable<UsuarioSesion | null> {
    return this.sesionSubject.asObservable();
  }

  get usuarioActual(): UsuarioSesion | null {
    return this.sesionSubject.value;
  }

  estaAutenticado(): boolean {
    return !!this.sesionSubject.value;
  }

  esPersonal(): boolean {
    return this.sesionSubject.value?.rol === 'personal';
  }

  esDueno(): boolean {
    return this.sesionSubject.value?.rol === 'dueno';
  }

  tieneRol(rol: RolUsuario): boolean {
    return this.sesionSubject.value?.rol === rol;
  }

  login(usuario: string, clave: string): { ok: boolean; mensaje?: string } {
    const encontrado = this.storage
      .obtenerUsuarios()
      .find((u) => u.usuario.toLowerCase() === usuario.trim().toLowerCase());

    if (!encontrado || encontrado.clave !== clave) {
      return { ok: false, mensaje: 'Usuario o contraseña incorrectos.' };
    }

    if (!encontrado.activo) {
      return { ok: false, mensaje: 'La cuenta está desactivada. Contacte a la clínica.' };
    }

    const sesion: UsuarioSesion = {
      id: encontrado.id,
      usuario: encontrado.usuario,
      nombre: encontrado.nombre,
      rol: encontrado.rol,
      duenoId: encontrado.duenoId
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(sesion));
    this.sesionSubject.next(sesion);
    return { ok: true };
  }

  registrarDueno(datos: {
    usuario: string;
    clave: string;
    nombre: string;
    telefono: string;
    email: string;
  }): { ok: boolean; mensaje?: string } {
    const usuarios = this.storage.obtenerUsuarios();
    const existe = usuarios.some(
      (u) => u.usuario.toLowerCase() === datos.usuario.trim().toLowerCase()
    );

    if (existe) {
      return { ok: false, mensaje: 'Ese nombre de usuario ya está en uso.' };
    }

    const emailUsado = this.storage
      .obtenerDuenos()
      .some((d) => d.email.toLowerCase() === datos.email.trim().toLowerCase());

    if (emailUsado) {
      return { ok: false, mensaje: 'Ya existe un dueño registrado con ese correo.' };
    }

    const dueno: Dueno = {
      id: this.storage.generarId('d'),
      nombre: datos.nombre.trim(),
      telefono: datos.telefono.trim(),
      email: datos.email.trim().toLowerCase()
    };

    const usuario: Usuario = {
      id: this.storage.generarId('u'),
      usuario: datos.usuario.trim().toLowerCase(),
      clave: datos.clave,
      nombre: datos.nombre.trim(),
      rol: 'dueno',
      duenoId: dueno.id,
      activo: true
    };

    this.storage.guardarDuenos([...this.storage.obtenerDuenos(), dueno]);
    this.storage.guardarUsuarios([...usuarios, usuario]);

    return this.login(usuario.usuario, usuario.clave);
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.sesionSubject.next(null);
  }
}
