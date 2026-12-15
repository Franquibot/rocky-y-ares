import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';
import { Cita } from '../../models';

@Directive({
  selector: '[appHighlightProximaCita]',
  standalone: false
})
export class HighlightProximaCitaDirective implements OnChanges {
  @Input('appHighlightProximaCita') cita: Cita | null = null;
  @Input() horasVentana = 48;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  ngOnChanges(): void {
    this.renderer.removeClass(this.el.nativeElement, 'cita-proxima');
    if (!this.cita) {
      return;
    }

    if (this.cita.estado === 'cancelada' || this.cita.estado === 'completada') {
      return;
    }

    const fechaCita = new Date(`${this.cita.fecha}T${this.cita.hora}:00`);
    const ahora = new Date();
    const limite = new Date(ahora.getTime() + this.horasVentana * 60 * 60 * 1000);

    if (fechaCita >= ahora && fechaCita <= limite) {
      this.renderer.addClass(this.el.nativeElement, 'cita-proxima');
    }
  }
}
