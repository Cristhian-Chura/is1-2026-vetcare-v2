# Panel de Métricas de Proceso: Semana 4

## 1. Indicadores Computables (Definición Adaptada)

| Indicador | Métrica Obtenida | Estimador | Ventana Temporal | Tamaño de Muestra | Responsable |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Tiempo de entrega de cambios | 0.7 horas | Mediana | 2 semanas | N = 2 pull requests | Alexis Condori |
| Frecuencia de integración | 1 fusión/semana | Tasa semanal | 2 semanas | N = 2 pull requests | Alexis Condori |

**Detalle del cálculo (tiempo de entrega, por PR):**

| Pull Request | Primer commit (author.date) | Merge (merged_at) | Tiempo transcurrido |
| :--- | :--- | :--- | :--- |
| PR #1 | 2026-09-02T14:12:00Z | 2026-09-02T14:54:51Z | 0.7 horas |
| PR #4 | 2026-09-09T03:30:00Z | 2026-09-09T04:16:53Z | 0.8 horas |

## 2. Declaración de Indicadores Pendientes

- **Frecuencia de despliegue:** Pendiente por ausencia de entorno de producción y pipeline de CI/CD. Se activará en la Semana 16 con la puesta en marcha del pipeline de despliegue continuo [Silabo_IS1_2026.md, S16].
- **Tasa de fallos de cambio:** Pendiente por ausencia de telemetría y registro de incidentes en producción. Se activará en la Semana 16 [Silabo_IS1_2026.md, S16].
- **Tiempo de restauración del servicio:** Pendiente por ausencia de ambiente productivo con monitoreo activo. Se activará en la Semana 16 [Silabo_IS1_2026.md, S16].

## 3. Trazabilidad y Datos Crudos

- Fecha de extracción: 2026-09-16
- Fuente: GitHub API REST, `/repos/Cristhian-Chura/is1-2026-vetcare/pulls?state=closed`
- Archivo de datos crudos: `metricas_raw.json` (en esta misma carpeta)
- Enlace a confirmación (commit): b0ab3ae

## Actualización semana 8

- **PRs fusionados:** 11 PRs.
- **Mediana de tiempo de procesamiento (Lead Time):** 0.7 h (Mínimo: 0.07 h, Máximo: 24.1 h).
- **Fusiones por semana:**
  - **S2:** 1
  - **S3:** 1
  - **S4:** 1
  - **S6:** 3
  - **S7:** 5
  - **S8:** 0
- **Commits directos a main:** 3 commits.
- **Indicadores DORA:** Se mantienen pendientes los 3 indicadores principales hasta la semana 16.

## Semana 16: cuatro medidas del desempeño de la entrega

Las tres medidas pendientes desde la Semana 4 se activan con las definiciones de Accelerate (Forsgren et al., 2018, cap. 2). «Producción» se lee como el entorno de destino declarado: el **entorno de verificación** que levanta el pipeline en el ejecutor de GitHub Actions (ruta de contingencia de la guía de la Semana 16, apartado 2), por lo que cada medida de despliegue lleva ese rótulo. Cuenta como despliegue solo el que hizo el trabajo `publicar-imagen` desde `main` y llegó a la prueba de humo; el ensayo de reversión no cuenta como fallo.

- Ventana de las medidas de despliegue: desde el primer despliegue del pipeline (10/12/2026 22:15, hora de Lima) hasta el 11/12/2026, fecha de extracción.
- Fuente: ejecuciones del flujo «Construcción y prueba» en GitHub Actions, rama `main`.

| Medida | Valor | Ventana y muestra | De dónde sale | Responsable |
| :--- | :--- | :--- | :--- | :--- |
| Frecuencia de despliegue (entorno de verificación) | 1 despliegue | 10/12 al 11/12/2026; N = 1 ejecución de publicar-imagen sobre main en verde | Ejecución #31, run 48704460751, commit bbe01b0 | Jose Vilcanqui |
| Tiempo de entrega de cambios (entorno de verificación) | 20 min (0,33 h) | N = 1 | Del commit bbe01b0 en main (22:15:47) a la línea «Salida tras SIGTERM: 0» de la prueba de humo (22:35:51). Incluye dos intentos fallidos por el permiso del paquete de GHCR | Jose Vilcanqui |
| Tasa de fallos de cambio (entorno de verificación) | 0 de 1 | N = 1 | Ningún despliegue degradó el servicio. Los intentos 1 y 2 de la ejecución 48704460751 fallaron con permission_denied: write_package antes de publicar, por lo que no hubo despliegue fallido | Jose Vilcanqui |
| Tiempo de restauración del servicio | Ver plantilla | - | - | Jose Vilcanqui |
| Frecuencia de integración (sustituto de la Semana 4; no es frecuencia de despliegue) | S10: 11; S11: 7; S12: 6; S13: 0; S14: 12; S15: 13; S16: 1 fusiones | 02/11/2026 al 11/12/2026; fusiones a main por semana calendario | Historial de main (`git log --merges --first-parent`) | Jose Vilcanqui |

**Tiempo de entrega adaptado de la Unidad II (referencia, misma definición que la Semana 4: primer commit de la rama hasta la fusión):** mediana 0,9 h (mínimo 0,1 h; máximo 58,0 h), N = 50 pull requests fusionados con commits propios, del 01/11 al 03/12/2026. Commits directos a main en la Unidad II: 0 (línea base del Producto 1: 3).

**Tiempo de restauración del servicio (plantilla de tres líneas):**
1. Qué falta: un fallo real en el entorno de destino con su hora de detección.
2. Por qué: en la ventana no hubo fallos reales; el ensayo de reversión no cuenta.
3. Desde cuándo se podrá medir: desde el primer issue con la etiqueta incidente que registre un fallo del entorno de destino.

### Trazabilidad

- Fecha de extracción: 2026-12-11
- Ejecución verde de referencia: https://github.com/Cristhian-Chura/is1-2026-vetcare/actions/runs/48704460751
- Ejecución de un pull request sin despliegue: https://github.com/Cristhian-Chura/is1-2026-vetcare/actions/runs/48703298984