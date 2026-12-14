import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MascotaService } from '../../services/mascota.service';

@Component({
  selector: 'app-registro',
  standalone: false,
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.scss'
})
export class RegistroComponent {
  form: FormGroup;
  submitted = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private mascotaService: MascotaService,
    private router: Router
  ) {
    if (this.auth.estaAutenticado()) {
      this.router.navigate(['/inicio']);
    }

    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{9}$/)]],
      email: ['', [Validators.required, Validators.email]],
      usuario: ['', [Validators.required, Validators.minLength(4)]],
      clave: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    if (this.form.invalid) {
      return;
    }

    const v = this.form.value;
    const resultado = this.auth.registrarDueno({
      nombre: v.nombre,
      telefono: v.telefono,
      email: v.email,
      usuario: v.usuario,
      clave: v.clave
    });

    if (resultado.ok) {
      this.mascotaService.refrescarDuenos();
      this.router.navigate(['/inicio']);
    } else {
      this.error = resultado.mensaje ?? 'No se pudo completar el registro.';
    }
  }
}
