# Clínica Veterinaria Rocky y Ares

Aplicación web en Angular para digitalizar el proceso de atención de la clínica veterinaria **Rocky y Ares**: registro de mascotas y dueños, agenda de citas e historial de atenciones.

**Autor:** Eduardo Gonzales Farro

## Problema y solución

La clínica atendía citas por teléfono, sin control digital de horarios ni historial de mascotas. Esta aplicación permite al personal:

- Registrar mascotas y dueños
- Agendar y visualizar citas
- Consultar y registrar el historial clínico por mascota

Los datos se guardan en el navegador (`localStorage`) para poder usar y demostrar la aplicación sin servidor.

## Requisitos

- Node.js 18 o superior
- npm
- Angular CLI 19 (opcional; también se puede usar `npx`)

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm start
```

Abrir en el navegador: [http://localhost:4200](http://localhost:4200)

Compilar para producción:

```bash
npm run build
```

## Acceso demo

| Campo        | Valor      |
|--------------|------------|
| Usuario      | `admin`    |
| Contraseña   | `rocky2026`|

## Estructura del proyecto

```
src/app/
  auth/         Login del personal
  mascotas/     Listado, formulario y detalle de mascotas
  citas/        Agenda y alta de citas
  historial/    Historial de atención por mascota
  shared/       Navbar, pipes y directiva personalizada
  core/         Guard de autenticación
  models/       Interfaces TypeScript
  services/     Servicios tipados (auth, storage, mascotas, citas, historial)
  home/         Pantalla de inicio
```

## Funcionalidades Angular y TypeScript

- Arquitectura modular con lazy loading (`auth`, `mascotas`, `citas`, `historial`, `shared`)
- Interfaces y servicios tipados
- Formularios reactivos (`ReactiveFormsModule`) con validaciones
- Pipes personalizados: `fechaCita`, `estadoCita`
- Directiva personalizada: `appHighlightProximaCita` (resalta citas en las próximas 48 horas)
- Interfaz adaptable a escritorio y móvil

## Checklist de pruebas

1. Iniciar sesión con las credenciales demo
2. Revisar el listado de mascotas de ejemplo (Rocky, Ares, Luna)
3. Registrar una nueva mascota con dueño
4. Agendar una cita en horario laboral (09:00–17:30)
5. Verificar que no se pueda duplicar el mismo horario
6. Cambiar el estado de una cita en la agenda
7. Abrir el historial de una mascota y registrar una atención

## Entrega

Repositorio público en GitHub. Subir a EVA únicamente el enlace del repositorio.
