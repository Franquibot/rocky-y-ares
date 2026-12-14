import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MascotaDetailComponent } from './mascota-detail/mascota-detail.component';
import { MascotaFormComponent } from './mascota-form/mascota-form.component';
import { MascotaListComponent } from './mascota-list/mascota-list.component';

const routes: Routes = [
  { path: '', component: MascotaListComponent },
  { path: 'nueva', component: MascotaFormComponent },
  { path: ':id/editar', component: MascotaFormComponent },
  { path: ':id', component: MascotaDetailComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MascotasRoutingModule {}
