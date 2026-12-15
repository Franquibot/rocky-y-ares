import { Injectable } from '@angular/core';
import { Atencion, Cita, Dueno, HorarioClinica, Mascota, Usuario } from '../models';

const KEYS = {
  usuarios: 'rocky_usuarios',
  duenos: 'rocky_duenos',
  mascotas: 'rocky_mascotas',
  citas: 'rocky_citas',
  atenciones: 'rocky_atenciones',
  seed: 'rocky_seed_v3'
};

const LEGACY_SEEDS = ['rocky_seed_v1', 'rocky_seed_v2'];

@Injectable({ providedIn: 'root' })
export class StorageService {
  private asegurarSeed(): void {
    if (localStorage.getItem(KEYS.seed)) {
      return;
    }

    LEGACY_SEEDS.forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem('rocky_sesion');
    Object.values(KEYS).forEach((k) => {
      if (k !== KEYS.seed) {
        localStorage.removeItem(k);
      }
    });

    const duenos: Dueno[] = [
      {
        id: 'd1',
        nombre: 'María López',
        telefono: '987654321',
        email: 'maria.lopez@email.com'
      },
      {
        id: 'd2',
        nombre: 'Carlos Ruiz',
        telefono: '912345678',
        email: 'carlos.ruiz@email.com'
      }
    ];

    const usuarios: Usuario[] = [
      {
        id: 'u1',
        usuario: 'admin',
        clave: 'rocky2026',
        nombre: 'Ana Torres',
        rol: 'personal',
        activo: true
      },
      {
        id: 'u2',
        usuario: 'recepcion',
        clave: 'rocky2026',
        nombre: 'Luis Mendoza',
        rol: 'personal',
        activo: true
      },
      {
        id: 'u3',
        usuario: 'maria',
        clave: 'maria123',
        nombre: 'María López',
        rol: 'dueno',
        duenoId: 'd1',
        activo: true
      },
      {
        id: 'u4',
        usuario: 'carlos',
        clave: 'carlos123',
        nombre: 'Carlos Ruiz',
        rol: 'dueno',
        duenoId: 'd2',
        activo: true
      }
    ];

    const mascotas: Mascota[] = [
      {
        id: 'm1',
        nombre: 'Rocky',
        especie: 'Perro',
        raza: 'Labrador',
        edad: 4,
        duenoId: 'd1',
        sexo: 'Macho',
        notas: 'Paciente frecuente de la clínica'
      },
      {
        id: 'm2',
        nombre: 'Ares',
        especie: 'Perro',
        raza: 'Pastor alemán',
        edad: 3,
        duenoId: 'd2',
        sexo: 'Macho'
      },
      {
        id: 'm3',
        nombre: 'Luna',
        especie: 'Gato',
        raza: 'Siamés',
        edad: 2,
        duenoId: 'd1',
        sexo: 'Hembra'
      }
    ];

    const horario = new HorarioClinica();
    const desplazar = (dias: number): string => {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() + dias);
      return horario.fechaLocal(fecha);
    };
    const hoy = desplazar(0);
    const manana = desplazar(1);
    const enDosDias = desplazar(2);
    const pasado = desplazar(-7);

    const citas: Cita[] = [
      {
        id: 'c1',
        mascotaId: 'm1',
        fecha: manana,
        hora: '10:00',
        motivo: 'Vacunación anual',
        estado: 'confirmada',
        solicitadoPor: 'dueno'
      },
      {
        id: 'c2',
        mascotaId: 'm2',
        fecha: hoy,
        hora: '16:00',
        motivo: 'Control general',
        estado: 'pendiente',
        solicitadoPor: 'dueno'
      },
      {
        id: 'c3',
        mascotaId: 'm3',
        fecha: pasado,
        hora: '11:30',
        motivo: 'Consulta digestiva',
        estado: 'completada',
        solicitadoPor: 'personal',
        notasPersonal: 'Atención completada en consulta'
      },
      {
        id: 'c4',
        mascotaId: 'm3',
        fecha: enDosDias,
        hora: '09:30',
        motivo: 'Control de peso',
        estado: 'confirmada',
        solicitadoPor: 'personal'
      }
    ];

    const atenciones: Atencion[] = [
      {
        id: 'a1',
        mascotaId: 'm3',
        citaId: 'c3',
        fecha: pasado,
        diagnostico: 'Gastritis leve',
        tratamiento: 'Dieta blanda y protectores gástricos por 5 días',
        veterinario: 'Ana Torres'
      },
      {
        id: 'a2',
        mascotaId: 'm1',
        fecha: pasado,
        diagnostico: 'Control rutinario',
        tratamiento: 'Sin novedades. Próxima vacuna en 12 meses',
        veterinario: 'Ana Torres'
      }
    ];

    this.guardar(KEYS.duenos, duenos);
    this.guardar(KEYS.usuarios, usuarios);
    this.guardar(KEYS.mascotas, mascotas);
    this.guardar(KEYS.citas, citas);
    this.guardar(KEYS.atenciones, atenciones);
    localStorage.setItem(KEYS.seed, '1');
  }

  private leer<T>(clave: string): T[] {
    this.asegurarSeed();
    const raw = localStorage.getItem(clave);
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw) as T[];
    } catch {
      return [];
    }
  }

  private guardar<T>(clave: string, data: T[]): void {
    localStorage.setItem(clave, JSON.stringify(data));
  }

  obtenerUsuarios(): Usuario[] {
    return this.leer<Usuario>(KEYS.usuarios);
  }

  guardarUsuarios(usuarios: Usuario[]): void {
    this.guardar(KEYS.usuarios, usuarios);
  }

  obtenerDuenos(): Dueno[] {
    return this.leer<Dueno>(KEYS.duenos);
  }

  guardarDuenos(duenos: Dueno[]): void {
    this.guardar(KEYS.duenos, duenos);
  }

  obtenerMascotas(): Mascota[] {
    return this.leer<Mascota>(KEYS.mascotas);
  }

  guardarMascotas(mascotas: Mascota[]): void {
    this.guardar(KEYS.mascotas, mascotas);
  }

  obtenerCitas(): Cita[] {
    return this.leer<Cita>(KEYS.citas);
  }

  guardarCitas(citas: Cita[]): void {
    this.guardar(KEYS.citas, citas);
  }

  obtenerAtenciones(): Atencion[] {
    return this.leer<Atencion>(KEYS.atenciones);
  }

  guardarAtenciones(atenciones: Atencion[]): void {
    this.guardar(KEYS.atenciones, atenciones);
  }

  generarId(prefijo: string): string {
    return `${prefijo}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  }
}
