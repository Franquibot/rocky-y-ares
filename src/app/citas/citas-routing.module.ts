import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CitaAgendaComponent } from './cita-agenda/cita-agenda.component';
import { CitaFormComponent } from './cita-form/cita-form.component';

const routes: Routes = [
  { path: '', component: CitaAgendaComponent },
  { path: 'nueva', component: CitaFormComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CitasRoutingModule {}
