export type EstadoCita = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';

export interface Dueno {
  id: string;
  nombre: string;
  telefono: string;
  email: string;
}

export interface Mascota {
  id: string;
  nombre: string;
  especie: string;
  raza: string;
  edad: number;
  duenoId: string;
}

export interface Cita {
  id: string;
  mascotaId: string;
  fecha: string;
  hora: string;
  motivo: string;
  estado: EstadoCita;
}

export interface Atencion {
  id: string;
  mascotaId: string;
  citaId?: string;
  fecha: string;
  diagnostico: string;
  tratamiento: string;
}

export interface UsuarioSesion {
  usuario: string;
  nombre: string;
}
