import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Dueno, Mascota } from '../../models';
import { AuthService } from '../../services/auth.service';
import { MascotaService } from '../../services/mascota.service';

@Component({
  selector: 'app-mascota-detail',
  standalone: false,
  templateUrl: './mascota-detail.component.html',
  styleUrl: './mascota-detail.component.scss'
})
export class MascotaDetailComponent implements OnInit {
  mascota?: Mascota;
  dueno?: Dueno;

  constructor(
    public auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private mascotaService: MascotaService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.mascota = this.mascotaService.obtenerPorId(id);
    if (!this.mascota) {
      this.router.navigate(['/mascotas']);
      return;
    }
    this.dueno = this.mascotaService.obtenerDuenoPorId(this.mascota.duenoId);
  }
}
