import { Pipe, PipeTransform } from '@angular/core';
import { EstadoCita } from '../../models';

@Pipe({
  name: 'estadoCita',
  standalone: false
})
export class EstadoCitaPipe implements PipeTransform {
  private readonly etiquetas: Record<EstadoCita, string> = {
    pendiente: 'Pendiente',
    confirmada: 'Confirmada',
    completada: 'Completada',
    cancelada: 'Cancelada'
  };

  transform(estado: EstadoCita | string): string {
    return this.etiquetas[estado as EstadoCita] ?? estado;
  }
}
