export type RolUsuario = 'personal' | 'dueno';
export type EstadoCita = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';

export interface Dueno {
  id: string;
  nombre: string;
  telefono: string;
  email: string;
}

export interface Usuario {
  id: string;
  usuario: string;
  clave: string;
  nombre: string;
  rol: RolUsuario;
  duenoId?: string;
  activo: boolean;
}

export interface Mascota {
  id: string;
  nombre: string;
  especie: string;
  raza: string;
  edad: number;
  duenoId: string;
  sexo?: string;
  notas?: string;
}

export interface Cita {
  id: string;
  mascotaId: string;
  fecha: string;
  hora: string;
  motivo: string;
  estado: EstadoCita;
  solicitadoPor: RolUsuario;
  notasPersonal?: string;
}

export interface Atencion {
  id: string;
  mascotaId: string;
  citaId?: string;
  fecha: string;
  diagnostico: string;
  tratamiento: string;
  veterinario: string;
}

export interface UsuarioSesion {
  id: string;
  usuario: string;
  nombre: string;
  rol: RolUsuario;
  duenoId?: string;
}

export { HorarioClinica } from './horario-clinica';
export type { EstadoFranja, FranjaHoraria } from './horario-clinica';
