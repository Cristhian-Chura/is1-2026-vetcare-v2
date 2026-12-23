# <img src="https://cdn-icons-png.flaticon.com/512/2809/2809825.png" height="40" align="top"> VetCare
Equipo B-5, Ingeniería de Software I (IS1-2026), UNJBG.

[![Node.js Version](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![Express Framework](https://img.shields.io/badge/Express-v5.2.1-lightgrey.svg)](https://expressjs.com/)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=Cristhian-Chura_is1-2026-vetcare&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=Cristhian-Chura_is1-2026-vetcare)

## Qué es
VetCare es una plataforma backend diseñada para centralizar, automatizar y optimizar los procesos operativos y administrativos de una clínica veterinaria.

## Paquete heredado
SAD y contrato OpenAPI adoptados del equipo G6 de Diseño de Sistemas.
Línea base etiquetada como linea-base-heredada.

## Cómo se levanta
1. Ejecutar `npx npm@10 ci`.
2. Copiar `.env.example` como `.env` y completar los valores de su máquina. El `.env` no se sube.
3. Levantar MySQL 8.4, por ejemplo con Docker. Cree un `.env.db` (no se sube) con `MYSQL_ROOT_PASSWORD=<su clave>`, use la misma clave en `DATABASE_URL` y ejecute `docker run -d --name vetcare-db -p 3306:3306 --env-file .env.db -e MYSQL_DATABASE=vetcare mysql:8.4`.
4. Crear la tabla una vez con `npm run migrar`.
5. Iniciar el backend con `npm run start:local`.
6. La API queda disponible en `http://localhost:<PORT>/api/v1`, con el `PORT` de su `.env`.

Si falta una variable de configuración, la aplicación no arranca y dice cuál falta.

## Cómo se despliega
Solo el pipeline despliega. En cada push a `main`, el flujo «Construcción y prueba» construye y prueba el código, publica la imagen `ghcr.io/cristhian-chura/is1-2026-vetcare:<commit>` (con los 7 primeros caracteres del commit) y la despliega en el entorno de verificación, donde corre una prueba de humo. Un pull request no despliega.

Para revertir, en GitHub: Actions > Construcción y prueba > Run workflow, con la etiqueta de una imagen anterior ya publicada. El flujo no construye nada: vuelve a desplegar esa imagen. La política completa está en CONTRIBUTING, sección 15.

## Uso de endpoints

### Crear una cita
`POST /api/v1/citas`

- Responde `201` con `CitaResponse` cuando la cita se crea.
- Responde `400` con el esquema `Error` cuando la solicitud no es válida (por ejemplo, falta un campo obligatorio) o cuando ya hay una cita activa en esa fecha y hora (`HORARIO_NO_DISPONIBLE`).
- Responde `500` con el esquema `Error` ante un fallo inesperado.
- Corresponde a la operación `crearCita`.

### Listar las citas
`GET /api/v1/citas`

- Responde `200` con un arreglo de `CitaResponse` con todas las citas, en el orden en que se crearon.
- Responde `500` con el esquema `Error` ante un fallo inesperado.
- Corresponde a la operación `listarCitas`.

### Obtener una cita por ID
`GET /api/v1/citas/{citaId}`

- Responde `200` con `CitaResponse` cuando la cita existe.
- Responde `404` con el esquema `Error` cuando la cita no existe.
- Responde `500` con el esquema `Error` ante un fallo inesperado.
- Corresponde a `RF-003`, operación `obtenerCita` y caso `TST-05`.

### Cancelar una cita
`DELETE /api/v1/citas/{citaId}`

- Responde `200` con `{ citaId, estado: 'cancelada' }` cuando la cita se cancela.
- Responde `404` con el esquema `Error` cuando la cita no existe.
- Responde `400` con el esquema `Error` cuando el dominio no permite cancelarla (estado en atención, finalizada o ya cancelada).
- Responde `500` con el esquema `Error` ante un fallo inesperado.
- Corresponde a la operación `cancelarCita`. Los códigos 404 y 400 están declarados en el contrato desde la versión 1.2.0 (#118).

## Pruebas
Ejecutar `npm test`. Las pruebas de integración están en `/test`.

## Integrantes
- Cristian Chura Peralta, 2017-119049, Administrador del repositorio
- Luis David Cruz Llica, 2024-119060, Consolidador de entregables
- Jose Antonio Vilcanqui Chambi, 2024-119017, Coordinador
- Alexis Condori Rivera, 2023-119015, Custodiador del Open API

## Proceso de Desarrollo

Para consultar la navegación detallada por semanas, revisa el [Índice de Proceso](docs/proceso/README.md).

```mermaid
flowchart LR
  A[Product Backlog] -->|filtro DoR| B[Ready]
  B --> C[In Progress]
  C -->|PR + revisión de par| D[In Review]
  D -->|DoD + CI| E[Done]
  E --> F[Burndown y velocidad]
  F --> G[Retrospectiva]
  G --> H[Plan de mejora]
  H --> A