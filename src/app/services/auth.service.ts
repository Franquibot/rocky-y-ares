import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UsuarioSesion } from '../models';

const SESSION_KEY = 'rocky_sesion';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usuarioValido = 'admin';
  private readonly claveValida = 'rocky2026';
  private readonly sesionSubject: BehaviorSubject<UsuarioSesion | null>;

  constructor() {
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

  login(usuario: string, clave: string): boolean {
    if (usuario === this.usuarioValido && clave === this.claveValida) {
      const sesion: UsuarioSesion = {
        usuario,
        nombre: 'Personal Rocky y Ares'
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sesion));
      this.sesionSubject.next(sesion);
      return true;
    }
    return false;
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.sesionSubject.next(null);
  }
}
