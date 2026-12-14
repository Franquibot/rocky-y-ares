import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Mascota } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CitaService } from '../../services/cita.service';
import { MascotaService } from '../../services/mascota.service';

@Component({
  selector: 'app-cita-form',
  standalone: false,
  templateUrl: './cita-form.component.html',
  styleUrl: './cita-form.component.scss'
})
export class CitaFormComponent implements OnInit {
  form: FormGroup;
  submitted = false;
  error = '';
  mascotas: Mascota[] = [];
  horasDisponibles: string[] = [];

  constructor(
    private fb: FormBuilder,
    public auth: AuthService,
    private citaService: CitaService,
    private mascotaService: MascotaService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      mascotaId: ['', Validators.required],
      fecha: ['', [Validators.required, this.fechaNoPasada]],
      hora: ['', Validators.required],
      motivo: ['', [Validators.required, Validators.minLength(5)]]
    });

    for (let h = 9; h < 18; h++) {
      this.horasDisponibles.push(`${h.toString().padStart(2, '0')}:00`);
      this.horasDisponibles.push(`${h.toString().padStart(2, '0')}:30`);
    }
  }

  get f() {
    return this.form.controls;
  }

  get titulo(): string {
    return this.auth.esPersonal() ? 'Agendar cita' : 'Solicitar cita';
  }

  get ayuda(): string {
    return this.auth.esPersonal()
      ? 'La cita quedará confirmada automáticamente.'
      : 'Su solicitud quedará pendiente hasta que el personal la confirme. Horario: 09:00 a 17:30.';
  }

  ngOnInit(): void {
    this.mascotas = this.mascotaService.obtenerVisibles();
    const mascotaId = this.route.snapshot.queryParamMap.get('mascotaId');
    if (mascotaId) {
      this.form.patchValue({ mascotaId });
    }

    const hoy = new Date().toISOString().slice(0, 10);
    this.form.patchValue({ fecha: hoy });
  }

  fechaNoPasada = (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const valor = new Date(`${control.value}T00:00:00`);
    return valor < hoy ? { fechaPasada: true } : null;
  };

  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    if (this.form.invalid) {
      return;
    }

    const v = this.form.value;

    try {
      this.citaService.crear({
        mascotaId: v.mascotaId,
        fecha: v.fecha,
        hora: v.hora,
        motivo: v.motivo
      });
      this.router.navigate(['/citas']);
    } catch (e) {
      this.error = e instanceof Error ? e.message : 'No se pudo agendar la cita.';
    }
  }
}
