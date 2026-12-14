import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { HistorialRoutingModule } from './historial-routing.module';
import { HistorialViewComponent } from './historial-view/historial-view.component';

@NgModule({
  declarations: [HistorialViewComponent],
  imports: [SharedModule, FormsModule, ReactiveFormsModule, HistorialRoutingModule]
})
export class HistorialModule {}
