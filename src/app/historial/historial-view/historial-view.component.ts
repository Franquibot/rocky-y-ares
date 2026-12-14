import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Atencion, Mascota } from '../../models';
import { AuthService } from '../../services/auth.service';
import { HistorialService } from '../../services/historial.service';
import { MascotaService } from '../../services/mascota.service';

@Component({
  selector: 'app-historial-view',
  standalone: false,
  templateUrl: './historial-view.component.html',
  styleUrl: './historial-view.component.scss'
})
export class HistorialViewComponent implements OnInit {
  mascotas: Mascota[] = [];
  mascotaId = '';
  atenciones: Atencion[] = [];
  form: FormGroup;
  submitted = false;
  mostrarFormulario = false;
  error = '';

  constructor(
    public auth: AuthService,
    private route: ActivatedRoute,
    private mascotaService: MascotaService,
    private historialService: HistorialService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      fecha: ['', Validators.required],
      diagnostico: ['', [Validators.required, Validators.minLength(5)]],
      tratamiento: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  get f() {
    return this.form.controls;
  }

  ngOnInit(): void {
    this.mascotas = this.mascotaService.obtenerVisibles();
    this.mascotaId = this.route.snapshot.paramMap.get('mascotaId') ?? '';
    if (!this.mascotaId && this.mascotas.length) {
      this.mascotaId = this.mascotas[0].id;
    }
    const hoy = new Date().toISOString().slice(0, 10);
    this.form.patchValue({ fecha: hoy });
    this.cargar();
  }

  cargar(): void {
    if (!this.mascotaId) {
      this.atenciones = [];
      return;
    }
    this.atenciones = this.historialService.obtenerPorMascota(this.mascotaId);
  }

  onMascotaChange(): void {
    this.cargar();
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';
    if (this.form.invalid || !this.mascotaId) {
      return;
    }

    const v = this.form.value;
    try {
      this.historialService.crear({
        mascotaId: this.mascotaId,
        fecha: v.fecha,
        diagnostico: v.diagnostico,
        tratamiento: v.tratamiento,
        veterinario: this.auth.usuarioActual?.nombre ?? 'Personal'
      });

      this.form.reset({
        fecha: new Date().toISOString().slice(0, 10),
        diagnostico: '',
        tratamiento: ''
      });
      this.submitted = false;
      this.mostrarFormulario = false;
      this.cargar();
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'No se pudo guardar la atención.';
    }
  }

  nombreMascota(): string {
    return this.mascotaService.obtenerPorId(this.mascotaId)?.nombre ?? '';
  }
}
