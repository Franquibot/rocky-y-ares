import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/auth.guard';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.module').then((m) => m.AuthModule)
  },
  {
    path: 'inicio',
    canActivate: [AuthGuard],
    loadChildren: () => import('./home/home.module').then((m) => m.HomeModule)
  },
  {
    path: 'mascotas',
    canActivate: [AuthGuard],
    loadChildren: () => import('./mascotas/mascotas.module').then((m) => m.MascotasModule)
  },
  {
    path: 'citas',
    canActivate: [AuthGuard],
    loadChildren: () => import('./citas/citas.module').then((m) => m.CitasModule)
  },
  {
    path: 'historial',
    canActivate: [AuthGuard],
    loadChildren: () => import('./historial/historial.module').then((m) => m.HistorialModule)
  },
  { path: '**', redirectTo: 'inicio' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
