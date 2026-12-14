import { Component, OnInit } from '@angular/core';
import { Cita } from '../models';
import { AuthService } from '../services/auth.service';
import { CitaService } from '../services/cita.service';
import { HistorialService } from '../services/historial.service';
import { MascotaService } from '../services/mascota.service';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  totalMascotas = 0;
  totalCitas = 0;
  citasProximas = 0;
  citasPendientes = 0;
  totalAtenciones = 0;
  proximas: Array<Cita & { mascotaNombre: string }> = [];

  constructor(
    public auth: AuthService,
    private mascotaService: MascotaService,
    private citaService: CitaService,
    private historialService: HistorialService
  ) {}

  ngOnInit(): void {
    this.totalMascotas = this.mascotaService.obtenerVisibles().length;
    this.totalCitas = this.citaService.obtenerVisibles().length;
    this.citasProximas = this.citaService.obtenerProximas(48).length;
    this.citasPendientes = this.citaService
      .obtenerVisibles()
      .filter((c) => c.estado === 'pendiente').length;
    this.totalAtenciones = this.historialService.obtenerVisibles().length;

    this.proximas = this.citaService.obtenerProximas(72).slice(0, 4).map((c) => ({
      ...c,
      mascotaNombre: this.mascotaService.obtenerPorId(c.mascotaId)?.nombre ?? 'Mascota'
    }));
  }

  get saludo(): string {
    const nombre = this.auth.usuarioActual?.nombre ?? '';
    return this.auth.esPersonal()
      ? `Panel del personal · ${nombre}`
      : `Bienvenido/a, ${nombre}`;
  }

  get subtitulo(): string {
    return this.auth.esPersonal()
      ? 'Gestione mascotas, confirme citas y registre atenciones clínicas.'
      : 'Consulte sus mascotas, solicite citas y revise el historial de atención.';
  }
}
