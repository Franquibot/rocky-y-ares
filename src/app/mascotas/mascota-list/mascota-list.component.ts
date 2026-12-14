import { Component, OnInit } from '@angular/core';
import { MascotaConDueno, MascotaService } from '../../services/mascota.service';

@Component({
  selector: 'app-mascota-list',
  standalone: false,
  templateUrl: './mascota-list.component.html',
  styleUrl: './mascota-list.component.scss'
})
export class MascotaListComponent implements OnInit {
  mascotas: MascotaConDueno[] = [];

  constructor(private mascotaService: MascotaService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.mascotas = this.mascotaService.obtenerConDueno();
  }

  eliminar(id: string, nombre: string): void {
    if (confirm(`¿Eliminar a ${nombre} del registro?`)) {
      this.mascotaService.eliminar(id);
      this.cargar();
    }
  }
}
