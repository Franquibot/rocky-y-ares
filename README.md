# Clínica Veterinaria Rocky y Ares

Aplicación web en Angular para digitalizar la atención de la clínica veterinaria **Rocky y Ares**, con acceso diferenciado para **personal clínico** y **dueños de mascotas**.

**Autor:** Eduardo Gonzales Farro

## Problema y solución

La clínica atendía citas por teléfono, sin control digital de horarios ni historial. Esta plataforma permite:

- Que el personal gestione mascotas, confirme citas y registre atenciones
- Que los dueños creen cuenta, registren sus mascotas, soliciten citas y consulten historial
- Ver en un calendario qué horarios están libres, ocupados o pasados, y agendar solo en una franja disponible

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

Pruebas automáticas de la clase de horarios:

```bash
npm test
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
  citas/        Calendario, horarios libres y solicitudes de cita
  historial/    Historial clínico
  shared/       Navbar, pipes y directiva
  core/         Guards de autenticación y roles
  models/       Interfaces y clase HorarioClinica
  services/     Auth, storage, mascotas, citas, historial
  home/         Panel según rol
```

## Funcionalidades Angular / TypeScript

- Arquitectura modular con lazy loading
- Interfaces, clase `HorarioClinica` y servicios tipados
- Calendario mensual con franjas libres, ocupadas y pasadas
- Reactive Forms con validaciones
- Pipes: `fechaCita`, `estadoCita`
- Directiva: `appHighlightProximaCita`
- Interfaz responsive para escritorio y móvil

## Checklist de pruebas

1. Ingresar como `admin`, abrir Agenda y comprobar el calendario del mes
2. Ver que las 16:00 de hoy figuran ocupadas por Ares y que una franja verde abre el formulario con esa hora
3. Confirmar la cita pendiente de Ares
4. Registrar una atención en el historial
5. Salir e ingresar como `maria`
6. Ver solo las mascotas Rocky y Luna, y que un horario de otra mascota sale como Reservado
7. Solicitar una cita en un horario libre
8. Crear una cuenta de dueño desde el registro
9. Verificar que el dueño no pueda registrar atenciones clínicas

## Entrega

Repositorio público en GitHub. Subir a EVA únicamente el enlace del repositorio.
