import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Dueno } from '../../models';
import { AuthService } from '../../services/auth.service';
import { MascotaService } from '../../services/mascota.service';

@Component({
  selector: 'app-mascota-form',
  standalone: false,
  templateUrl: './mascota-form.component.html',
  styleUrl: './mascota-form.component.scss'
})
export class MascotaFormComponent implements OnInit {
  form: FormGroup;
  submitted = false;
  editando = false;
  mascotaId = '';
  titulo = 'Registrar mascota';
  duenos: Dueno[] = [];
  modoDuenoExistente = false;

  constructor(
    private fb: FormBuilder,
    public auth: AuthService,
    private mascotaService: MascotaService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      especie: ['', Validators.required],
      raza: ['', Validators.required],
      edad: [1, [Validators.required, Validators.min(0), Validators.max(40)]],
      sexo: [''],
      notas: [''],
      duenoId: [''],
      duenoNombre: [''],
      telefono: [''],
      email: ['']
    });
  }

  get f() {
    return this.form.controls;
  }

  ngOnInit(): void {
    this.duenos = this.mascotaService.obtenerDuenos();
    this.mascotaId = this.route.snapshot.paramMap.get('id') ?? '';
    this.editando = !!this.mascotaId && this.route.snapshot.url.some((s) => s.path === 'editar');

    if (this.auth.esPersonal()) {
      this.modoDuenoExistente = true;
      this.aplicarValidadoresPersonal();
    }

    if (this.editando) {
      this.titulo = 'Editar mascota';
      const mascota = this.mascotaService.obtenerPorId(this.mascotaId);
      if (!mascota) {
        this.router.navigate(['/mascotas']);
        return;
      }
      const dueno = this.mascotaService.obtenerDuenoPorId(mascota.duenoId);
      this.form.patchValue({
        nombre: mascota.nombre,
        especie: mascota.especie,
        raza: mascota.raza,
        edad: mascota.edad,
        sexo: mascota.sexo ?? '',
        notas: mascota.notas ?? '',
        duenoId: mascota.duenoId,
        duenoNombre: dueno?.nombre ?? '',
        telefono: dueno?.telefono ?? '',
        email: dueno?.email ?? ''
      });
    } else if (this.auth.esDueno()) {
      this.titulo = 'Agregar mi mascota';
    } else {
      this.titulo = 'Registrar mascota';
    }
  }

  private aplicarValidadoresPersonal(): void {
    this.form.get('duenoId')?.setValidators([Validators.required]);
    this.form.get('duenoId')?.updateValueAndValidity();
  }

  usarNuevoDueno(): void {
    this.modoDuenoExistente = false;
    this.form.get('duenoId')?.clearValidators();
    this.form.get('duenoId')?.updateValueAndValidity();
    this.form.get('duenoNombre')?.setValidators([Validators.required, Validators.minLength(3)]);
    this.form.get('telefono')?.setValidators([Validators.required, Validators.pattern(/^[0-9]{9}$/)]);
    this.form.get('email')?.setValidators([Validators.required, Validators.email]);
    this.form.get('duenoNombre')?.updateValueAndValidity();
    this.form.get('telefono')?.updateValueAndValidity();
    this.form.get('email')?.updateValueAndValidity();
  }

  usarDuenoExistente(): void {
    this.modoDuenoExistente = true;
    this.form.get('duenoNombre')?.clearValidators();
    this.form.get('telefono')?.clearValidators();
    this.form.get('email')?.clearValidators();
    this.form.get('duenoNombre')?.updateValueAndValidity();
    this.form.get('telefono')?.updateValueAndValidity();
    this.form.get('email')?.updateValueAndValidity();
    this.aplicarValidadoresPersonal();
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.form.invalid) {
      return;
    }

    const v = this.form.value;
    const datosMascota = {
      nombre: v.nombre,
      especie: v.especie,
      raza: v.raza,
      edad: Number(v.edad),
      sexo: v.sexo || undefined,
      notas: v.notas || undefined
    };

    if (this.editando) {
      this.mascotaService.actualizar(
        this.mascotaId,
        datosMascota,
        this.auth.esPersonal() && !this.modoDuenoExistente
          ? {
              nombre: v.duenoNombre,
              telefono: v.telefono,
              email: v.email
            }
          : this.auth.esPersonal()
            ? undefined
            : undefined
      );
      this.router.navigate(['/mascotas', this.mascotaId]);
      return;
    }

    if (this.auth.esDueno()) {
      const creada = this.mascotaService.crearComoDuenoAutenticado(datosMascota);
      if (creada) {
        this.router.navigate(['/mascotas', creada.id]);
      }
      return;
    }

    if (this.modoDuenoExistente) {
      const creada = this.mascotaService.crearParaDuenoExistente(
        { ...datosMascota, duenoId: v.duenoId },
        v.duenoId
      );
      this.router.navigate(['/mascotas', creada.id]);
      return;
    }

    const creada = this.mascotaService.crear(
      { ...datosMascota, duenoId: '' },
      {
        nombre: v.duenoNombre,
        telefono: v.telefono,
        email: v.email
      }
    );
    this.router.navigate(['/mascotas', creada.id]);
  }
}
