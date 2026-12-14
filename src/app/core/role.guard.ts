import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { RolUsuario } from '../models';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (!this.auth.estaAutenticado()) {
      return this.router.createUrlTree(['/auth/login']);
    }

    const roles = (route.data['roles'] as RolUsuario[]) ?? [];
    if (!roles.length || roles.includes(this.auth.usuarioActual!.rol)) {
      return true;
    }

    return this.router.createUrlTree(['/inicio']);
  }
}
