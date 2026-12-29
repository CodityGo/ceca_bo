# Cerca · Back office

Panel de administración de Cerca: tablero de métricas, operación y parametrización
del app y de la landing. Nuxt 4 (SPA), PrimeVue y Tailwind.

## Arrancar

Con el backend (`../back`) corriendo en el puerto 3100:

```bash
npm install --legacy-peer-deps
cp .env.example .env
npm run dev            # http://localhost:3102
```

Con los datos de prueba del backend se entra con `admin@cerca.test` / `Cerca2026`.

| Comando                              | Qué hace                                  |
| ------------------------------------ | ----------------------------------------- |
| `npm run lint` · `npm run typecheck` | Formato y tipos                           |
| `npm run test:e2e`                   | Cypress, con el backend y el panel arriba |
| `npm run generate`                   | Sitio estático en `.output/public`        |

## Módulos

| Grupo         | Qué se hace                                                               |
| ------------- | ------------------------------------------------------------------------- |
| General       | Tablero de métricas, usuarios, aprobación de profesionales por servicio   |
| Operación     | Solicitudes, pagos, devoluciones, liquidaciones, notificaciones, contacto |
| Servicios     | Servicios, sus formularios, documentos y evidencias                       |
| Contenido     | Textos, banners, bienvenida del app, bloques de la landing, legales       |
| Configuración | Parámetros, bancos, medios de pago, tipos de documento, actividad         |
