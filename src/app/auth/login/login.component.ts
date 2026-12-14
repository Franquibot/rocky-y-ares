import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  form: FormGroup;
  submitted = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    if (this.auth.estaAutenticado()) {
      this.router.navigate(['/inicio']);
    }

    this.form = this.fb.group({
      usuario: ['', [Validators.required]],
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

    const { usuario, clave } = this.form.value;
    const resultado = this.auth.login(usuario, clave);

    if (resultado.ok) {
      this.router.navigate(['/inicio']);
    } else {
      this.error = resultado.mensaje ?? 'No se pudo iniciar sesión.';
    }
  }
}
