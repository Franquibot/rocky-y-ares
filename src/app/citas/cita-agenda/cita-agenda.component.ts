import { Component, OnInit } from '@angular/core';
import { Cita, EstadoCita } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CitaService } from '../../services/cita.service';
import { MascotaService } from '../../services/mascota.service';

interface CitaVista extends Cita {
  mascotaNombre: string;
}

@Component({
  selector: 'app-cita-agenda',
  standalone: false,
  templateUrl: './cita-agenda.component.html',
  styleUrl: './cita-agenda.component.scss'
})
export class CitaAgendaComponent implements OnInit {
  citas: CitaVista[] = [];
  estados: EstadoCita[] = ['pendiente', 'confirmada', 'completada', 'cancelada'];
  fechaFiltro = '';
  error = '';

  constructor(
    public auth: AuthService,
    private citaService: CitaService,
    private mascotaService: MascotaService
  ) {}

  ngOnInit(): void {
    const hoy = new Date();
    this.fechaFiltro = hoy.toISOString().slice(0, 10);
    this.cargar();
  }

  cargar(): void {
    const base = this.fechaFiltro
      ? this.citaService.obtenerPorFecha(this.fechaFiltro)
      : this.citaService.obtenerVisibles();

    this.citas = base.map((c) => ({
      ...c,
      mascotaNombre: this.mascotaService.obtenerPorId(c.mascotaId)?.nombre ?? 'Mascota'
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
}
