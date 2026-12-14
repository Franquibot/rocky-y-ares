import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { HighlightProximaCitaDirective } from './directives/highlight-proxima-cita.directive';
import { EstadoCitaPipe } from './pipes/estado-cita.pipe';
import { FechaCitaPipe } from './pipes/fecha-cita.pipe';

@NgModule({
  declarations: [
    NavbarComponent,
    FechaCitaPipe,
    EstadoCitaPipe,
    HighlightProximaCitaDirective
  ],
  imports: [CommonModule, RouterModule],
  exports: [
    CommonModule,
    NavbarComponent,
    FechaCitaPipe,
    EstadoCitaPipe,
    HighlightProximaCitaDirective
  ]
})
export class SharedModule {}
