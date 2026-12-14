import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HistorialViewComponent } from './historial-view/historial-view.component';

const routes: Routes = [
  { path: '', component: HistorialViewComponent },
  { path: ':mascotaId', component: HistorialViewComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HistorialRoutingModule {}
