import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fechaCita',
  standalone: false
})
export class FechaCitaPipe implements PipeTransform {
  transform(fecha: string, hora?: string): string {
    if (!fecha) {
      return '';
    }

    const partes = fecha.split('-');
    if (partes.length !== 3) {
      return fecha;
    }

    const formateada = `${partes[2]}/${partes[1]}/${partes[0]}`;
    return hora ? `${formateada} ${hora}` : formateada;
  }
}
