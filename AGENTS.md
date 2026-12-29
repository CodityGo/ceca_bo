# Reglas del proyecto Cerca BO

Back office de Cerca: desde acá se opera la plataforma y se cambia **todo lo
parametrizable** del app y de la landing. Leer antes de escribir código.

## Stack

| Capa        | Tecnología                                          |
| ----------- | --------------------------------------------------- |
| Framework   | Nuxt 4 como **SPA** (`ssr: false`), `nuxt generate` |
| UI          | Vue 3.5 + PrimeVue 4.5.5 (Aura con el azul Cerca)   |
| Gráficas    | PrimeVue `Chart` (chart.js)                         |
| Estilos     | Tailwind CSS v3 + SCSS con `@apply`                 |
| Estado      | Pinia; la sesión persistida                         |
| HTTP        | Axios detrás de `useApiService`                     |
| Formularios | vee-validate + Zod                                  |
| Pruebas     | Cypress (E2E)                                       |

## Estructura

```
app/
├── components/              # App* compartidos; catalog/, dashboard/, requests/
├── composables/             # useApiService, usePagedList, fetchPrivateFile…
├── layouts/                 # default (menú lateral) y auth (login)
├── pages/                   # una por módulo del menú
├── stores/                  # session, dashboard, catalog
├── types/                   # api/ (contratos del backend) y models/
└── utils/resources.ts       # qué se parametriza y con qué control
theme/                       # preset de PrimeVue y sus textos en español
```

## Agregar algo parametrizable

Un listado nuevo **no necesita pantalla**: se agrega su recurso en el backend
(`catalog`), su definición en `utils/resources.ts` y su entrada en
`utils/navigation.ts`. `CatalogManager` pone la lista, el orden, el interruptor, el
formulario y el borrado. Un control nuevo va en `CatalogFieldEditor`.

Un parámetro o un texto nuevo solo se agrega en la semilla del backend: Parámetros
y Textos pintan lo que llega.

## Reglas

- **Todo `/admin/*` va con `typeHeader: 'auth'`** (por defecto). `useApiService`
  renueva los tokens solo y, si no puede, vuelve al login.
- **Solo entra un administrador**: el login rechaza otro rol y el backend, además,
  responde 403.
- **Los mensajes son los del backend**: `sendData` muestra su `message`.
- **Las listas usan `usePagedList`**: página, búsqueda y filtros quedan en la URL.
- **Los archivos privados** (documentos, evidencias, selfies) se abren con
  `AppPrivateFile`. Nunca con un `<img src>` a la API ni con el token en la URL.
- **Las imágenes públicas** suben antes de guardar con `AppImageUpload`.
- **Gráficas**: una sola escala por gráfica, cada serie con su color fijo de
  `utils/charts.ts` y siempre con su tabla.
- **Capas de CSS**: `tailwind-base, primevue, tailwind-utilities`.
- Tokens en `tailwind.config.ts`; **nunca** valores con corchetes.

## Commits

- Conventional Commits en minúscula. Commit o push **solo cuando se pida**.
- Nunca `Co-Authored-By` ni firmas de IA.
