import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { MascotaDetailComponent } from './mascota-detail/mascota-detail.component';
import { MascotaFormComponent } from './mascota-form/mascota-form.component';
import { MascotaListComponent } from './mascota-list/mascota-list.component';
import { MascotasRoutingModule } from './mascotas-routing.module';

@NgModule({
  declarations: [MascotaListComponent, MascotaFormComponent, MascotaDetailComponent],
  imports: [SharedModule, ReactiveFormsModule, MascotasRoutingModule]
})
export class MascotasModule {}
