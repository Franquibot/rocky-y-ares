import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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

  constructor(
    private fb: FormBuilder,
    private mascotaService: MascotaService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      especie: ['', Validators.required],
      raza: ['', Validators.required],
      edad: [1, [Validators.required, Validators.min(0), Validators.max(40)]],
      duenoNombre: ['', [Validators.required, Validators.minLength(3)]],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{9}$/)]],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get f() {
    return this.form.controls;
  }

  ngOnInit(): void {
    this.mascotaId = this.route.snapshot.paramMap.get('id') ?? '';
    this.editando = !!this.mascotaId && this.route.snapshot.url.some((s) => s.path === 'editar');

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
        duenoNombre: dueno?.nombre ?? '',
        telefono: dueno?.telefono ?? '',
        email: dueno?.email ?? ''
      });
    }
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.form.invalid) {
      return;
    }

    const v = this.form.value;

    if (this.editando) {
      this.mascotaService.actualizar(
        this.mascotaId,
        {
          nombre: v.nombre,
          especie: v.especie,
          raza: v.raza,
          edad: Number(v.edad)
        },
        {
          nombre: v.duenoNombre,
          telefono: v.telefono,
          email: v.email
        }
      );
      this.router.navigate(['/mascotas', this.mascotaId]);
      return;
    }

    const creada = this.mascotaService.crear(
      {
        nombre: v.nombre,
        especie: v.especie,
        raza: v.raza,
        edad: Number(v.edad),
        duenoId: ''
      },
      {
        nombre: v.duenoNombre,
        telefono: v.telefono,
        email: v.email
      }
    );

    this.router.navigate(['/mascotas', creada.id]);
  }
}
