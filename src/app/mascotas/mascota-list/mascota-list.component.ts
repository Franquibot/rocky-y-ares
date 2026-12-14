import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { MascotaConDueno, MascotaService } from '../../services/mascota.service';

@Component({
  selector: 'app-mascota-list',
  standalone: false,
  templateUrl: './mascota-list.component.html',
  styleUrl: './mascota-list.component.scss'
})
export class MascotaListComponent implements OnInit {
  mascotas: MascotaConDueno[] = [];

  constructor(
    public auth: AuthService,
    private mascotaService: MascotaService
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.mascotas = this.mascotaService.obtenerConDueno();
  }

  eliminar(id: string, nombre: string): void {
    if (!this.auth.esPersonal()) {
      return;
    }
    if (confirm(`¿Eliminar a ${nombre} del registro?`)) {
      this.mascotaService.eliminar(id);
      this.cargar();
    }
  }
}
