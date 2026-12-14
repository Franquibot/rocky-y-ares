import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  menuAbierto = false;

  constructor(
    public auth: AuthService,
    private router: Router
  ) {}

  get etiquetaRol(): string {
    return this.auth.esPersonal() ? 'Personal clínico' : 'Dueño';
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.menuAbierto = false;
    this.router.navigate(['/auth/login']);
  }

  toggleMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }
}
