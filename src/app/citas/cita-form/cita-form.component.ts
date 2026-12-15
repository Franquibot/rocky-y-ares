import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { HorarioClinica, Mascota } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CitaService } from '../../services/cita.service';
import { MascotaService } from '../../services/mascota.service';

@Component({
  selector: 'app-cita-form',
  standalone: false,
  templateUrl: './cita-form.component.html',
  styleUrl: './cita-form.component.scss'
})
export class CitaFormComponent implements OnInit, OnDestroy {
  form: FormGroup;
  submitted = false;
  error = '';
  mascotas: Mascota[] = [];
  horasDisponibles: string[] = [];
  private readonly horario = new HorarioClinica();
  private horaPreferida = '';
  private fechaSub?: Subscription;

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
    const params = this.route.snapshot.queryParamMap;
    const mascotaId = params.get('mascotaId');
    if (mascotaId) {
      this.form.patchValue({ mascotaId });
    }

    this.horaPreferida = params.get('hora') ?? '';
    this.fechaSub = this.form.get('fecha')?.valueChanges.subscribe(() => this.actualizarHoras());
    this.form.patchValue({ fecha: params.get('fecha') || this.horario.fechaLocal() });
  }

  ngOnDestroy(): void {
    this.fechaSub?.unsubscribe();
  }

  private actualizarHoras(): void {
    const fecha = String(this.form.get('fecha')?.value ?? '');
    this.horasDisponibles = fecha
      ? this.citaService
          .obtenerFranjas(fecha)
          .filter((franja) => franja.estado === 'libre')
          .map((franja) => franja.hora)
      : [];

    const preferida = this.horaPreferida;
    this.horaPreferida = '';
    const actual = preferida || String(this.form.get('hora')?.value ?? '');
    const hora = this.horasDisponibles.includes(actual) ? actual : (this.horasDisponibles[0] ?? '');
    this.form.get('hora')?.setValue(hora, { emitEvent: false });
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
