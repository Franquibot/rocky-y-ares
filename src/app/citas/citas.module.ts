import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { CitaAgendaComponent } from './cita-agenda/cita-agenda.component';
import { CitaFormComponent } from './cita-form/cita-form.component';
import { CitasRoutingModule } from './citas-routing.module';

@NgModule({
  declarations: [CitaAgendaComponent, CitaFormComponent],
  imports: [SharedModule, FormsModule, ReactiveFormsModule, CitasRoutingModule]
})
export class CitasModule {}
