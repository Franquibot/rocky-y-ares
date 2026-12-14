# Clínica Veterinaria Rocky y Ares

Aplicación web en Angular para digitalizar la atención de la clínica veterinaria **Rocky y Ares**, con acceso diferenciado para **personal clínico** y **dueños de mascotas**.

**Autor:** Eduardo Gonzales Farro

## Problema y solución

La clínica atendía citas por teléfono, sin control digital de horarios ni historial. Esta plataforma permite:

- Que el personal gestione mascotas, confirme citas y registre atenciones
- Que los dueños creen cuenta, registren sus mascotas, soliciten citas y consulten historial
- Controlar disponibilidad de horarios y estados de cada cita

Los datos se guardan en el navegador (`localStorage`) para demostrar la aplicación sin servidor.

## Requisitos

- Node.js 18 o superior
- npm

## Instalación y ejecución

```bash
npm install
npm start
```

Abrir: [http://localhost:4200](http://localhost:4200)

Compilar:

```bash
npm run build
```

## Cuentas de prueba

| Rol | Usuario | Contraseña |
|-----|---------|------------|
| Personal (vet) | `admin` | `rocky2026` |
| Personal (recepción) | `recepcion` | `rocky2026` |
| Dueño | `maria` | `maria123` |
| Dueño | `carlos` | `carlos123` |

También puede crear una cuenta nueva desde **Registro de dueño**.

## Roles y permisos

### Personal clínico
- Ver y administrar todas las mascotas y dueños
- Agendar y confirmar citas
- Cambiar estados (pendiente, confirmada, completada, cancelada)
- Registrar atenciones en el historial clínico

### Dueño
- Registrar sus propias mascotas
- Solicitar citas (quedan pendientes de confirmación)
- Cancelar citas propias pendientes o confirmadas
- Consultar historial de sus mascotas (solo lectura)

## Estructura del proyecto

```
src/app/
  auth/         Login y registro de dueños
  mascotas/     Gestión de mascotas
  citas/        Agenda y solicitudes de cita
  historial/    Historial clínico
  shared/       Navbar, pipes y directiva
  core/         Guards de autenticación y roles
  models/       Interfaces TypeScript
  services/     Auth, storage, mascotas, citas, historial
  home/         Panel según rol
```

## Funcionalidades Angular / TypeScript

- Arquitectura modular con lazy loading
- Interfaces y servicios tipados
- Reactive Forms con validaciones
- Pipes: `fechaCita`, `estadoCita`
- Directiva: `appHighlightProximaCita`
- Interfaz responsive para escritorio y móvil

## Checklist de pruebas

1. Ingresar como `admin` y confirmar una cita pendiente
2. Registrar una atención en el historial
3. Salir e ingresar como `maria`
4. Ver solo las mascotas Rocky y Luna
5. Solicitar una cita nueva
6. Crear una cuenta de dueño desde el registro
7. Verificar que el dueño no pueda registrar atenciones clínicas

## Entrega

Repositorio público en GitHub. Subir a EVA únicamente el enlace del repositorio.
