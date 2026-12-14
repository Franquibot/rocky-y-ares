import { Component, OnInit } from '@angular/core';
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
  totalAtenciones = 0;

  constructor(
    private mascotaService: MascotaService,
    private citaService: CitaService,
    private historialService: HistorialService
  ) {}

  ngOnInit(): void {
    this.totalMascotas = this.mascotaService.obtenerTodas().length;
    this.totalCitas = this.citaService.obtenerTodas().length;
    this.citasProximas = this.citaService.obtenerProximas(48).length;
    this.totalAtenciones = this.historialService.obtenerTodas().length;
  }
}
