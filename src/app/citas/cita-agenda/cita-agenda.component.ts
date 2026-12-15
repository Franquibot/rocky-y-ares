import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Cita, EstadoCita, FranjaHoraria, HorarioClinica } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CitaService } from '../../services/cita.service';
import { MascotaService } from '../../services/mascota.service';

interface CitaVista extends Cita {
  mascotaNombre: string;
}

interface DiaCalendario {
  fecha: string;
  numero: number;
  esMesActual: boolean;
  esHoy: boolean;
  ocupadas: number;
}

interface FranjaVista extends FranjaHoraria {
  citaVisible?: Cita;
  mascotaNombre?: string;
  reservadaPorOtro: boolean;
}

@Component({
  selector: 'app-cita-agenda',
  standalone: false,
  templateUrl: './cita-agenda.component.html',
  styleUrl: './cita-agenda.component.scss'
})
export class CitaAgendaComponent implements OnInit {
  readonly horario = new HorarioClinica();
  readonly diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  citas: CitaVista[] = [];
  franjas: FranjaVista[] = [];
  dias: DiaCalendario[] = [];
  estados: EstadoCita[] = ['pendiente', 'confirmada', 'completada', 'cancelada'];
  fechaFiltro = '';
  mesTitulo = '';
  error = '';
  private cursor = new Date();

  constructor(
    public auth: AuthService,
    private citaService: CitaService,
    private mascotaService: MascotaService,
    private router: Router
  ) {}

  get libres(): number {
    return this.franjas.filter((franja) => franja.estado === 'libre').length;
  }

  ngOnInit(): void {
    this.fechaFiltro = this.horario.fechaLocal();
    this.cursor = this.horario.parsearFecha(this.fechaFiltro);
    this.cargar();
  }

  mesAnterior(): void {
    this.cursor = new Date(this.cursor.getFullYear(), this.cursor.getMonth() - 1, 1);
    this.construirMes();
  }

  mesSiguiente(): void {
    this.cursor = new Date(this.cursor.getFullYear(), this.cursor.getMonth() + 1, 1);
    this.construirMes();
  }

  irHoy(): void {
    this.seleccionarDia(this.horario.fechaLocal());
  }

  seleccionarDia(fecha: string): void {
    this.fechaFiltro = fecha;
    const seleccion = this.horario.parsearFecha(fecha);
    if (
      seleccion.getMonth() !== this.cursor.getMonth() ||
      seleccion.getFullYear() !== this.cursor.getFullYear()
    ) {
      this.cursor = seleccion;
    }
    this.cargar();
  }

  reservar(franja: FranjaVista): void {
    if (franja.estado !== 'libre') {
      return;
    }
    this.router.navigate(['/citas/nueva'], {
      queryParams: { fecha: this.fechaFiltro, hora: franja.hora }
    });
  }

  cargar(): void {
    this.error = '';
    this.construirMes();
    const visibles = this.citaService.obtenerVisibles();
    const idsVisibles = new Set(visibles.map((cita) => cita.id));

    this.franjas = this.citaService.obtenerFranjas(this.fechaFiltro).map((franja) => {
      const citaVisible = franja.cita && idsVisibles.has(franja.cita.id) ? franja.cita : undefined;
      return {
        ...franja,
        citaVisible,
        mascotaNombre: citaVisible
          ? this.mascotaService.obtenerPorId(citaVisible.mascotaId)?.nombre
          : undefined,
        reservadaPorOtro: Boolean(franja.cita) && !citaVisible
      };
    });

    this.citas = visibles
      .filter((cita) => cita.fecha === this.fechaFiltro)
      .map((cita) => ({
        ...cita,
        mascotaNombre: this.mascotaService.obtenerPorId(cita.mascotaId)?.nombre ?? 'Mascota'
      }));
  }

  cambiarEstado(id: string, estado: string): void {
    this.error = '';
    try {
      this.citaService.actualizarEstado(id, estado as EstadoCita);
      this.cargar();
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'No se pudo actualizar el estado.';
    }
  }

  cancelarComoDueno(id: string): void {
    this.cambiarEstado(id, 'cancelada');
  }

  eliminar(id: string): void {
    if (!this.auth.esPersonal()) {
      return;
    }
    if (confirm('¿Eliminar esta cita?')) {
      this.citaService.eliminar(id);
      this.cargar();
    }
  }

  claseEstado(estado: EstadoCita): string {
    return `estado estado--${estado}`;
  }

  etiquetaFranja(franja: FranjaVista): string {
    if (franja.estado === 'libre') {
      return 'Disponible';
    }
    if (franja.estado === 'pasada') {
      return 'Pasada';
    }
    if (franja.reservadaPorOtro) {
      return 'Reservado';
    }
    return franja.mascotaNombre ?? 'Ocupada';
  }

  private construirMes(): void {
    const anio = this.cursor.getFullYear();
    const mes = this.cursor.getMonth();
    const primero = new Date(anio, mes, 1);
    const offset = (primero.getDay() + 6) % 7;
    const inicio = new Date(anio, mes, 1 - offset);
    const hoy = this.horario.fechaLocal();
    const activas = this.citaService
      .obtenerVisibles()
      .filter((cita) => cita.estado !== 'cancelada');

    this.dias = Array.from({ length: 42 }, (_, indice) => {
      const fecha = new Date(inicio);
      fecha.setDate(inicio.getDate() + indice);
      const iso = this.horario.fechaLocal(fecha);
      return {
        fecha: iso,
        numero: fecha.getDate(),
        esMesActual: fecha.getMonth() === mes,
        esHoy: iso === hoy,
        ocupadas: activas.filter((cita) => cita.fecha === iso).length
      };
    });

    const titulo = new Intl.DateTimeFormat('es-PE', {
      month: 'long',
      year: 'numeric'
    }).format(primero);
    this.mesTitulo = titulo.charAt(0).toUpperCase() + titulo.slice(1);
  }
}
