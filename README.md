# Browers FC Web

Web pública y panel de administración de Browers FC. Consume la API
[browers-rest-api](https://github.com/EdwinRincon/browers-rest-api).

**Stack:** Next.js 16 (App Router, Turbopack, React Compiler), React 19, TypeScript, Tailwind CSS
4.3, shadcn/ui sobre Base UI, React Hook Form, Zod y Vitest.

## Puesta en marcha

Requisitos: Node.js 22 o superior, pnpm y la API en marcha en `http://localhost:5050`.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

La web queda en <http://localhost:4200>. Usa ese puerto y `localhost`: la API redirige ahí después
del inicio de sesión.

## Variables de entorno

| Variable       | Descripción                                                       |
| -------------- | ----------------------------------------------------------------- |
| `API_URL`      | URL base de la API. Por defecto, `http://localhost:5050/api`.     |
| `CLUB_TEAM_ID` | Opcional. ID del equipo del club, para mostrar solo sus partidos. |

Las dos se leen solo en el servidor.

## Comandos

| Comando       | Descripción                                    |
| ------------- | ---------------------------------------------- |
| `pnpm dev`    | Servidor de desarrollo                         |
| `pnpm build`  | Compilación de producción (no necesita la API) |
| `pnpm start`  | Servidor de producción                         |
| `pnpm check`  | Lint, formato, tipos y tests                   |
| `pnpm format` | Formatea el código                             |

## Estructura

```text
src/
├── app/          Rutas: (site) pública, admin y api (inicio de sesión)
├── components/   ui (shadcn/ui), layout y shared
├── config/       Configuración de la API y del club
├── features/     Un directorio por entidad: esquema, acceso a la API, acciones y componentes
│   └── admin/    Piezas comunes del panel: tablas, formularios y operaciones CRUD
├── lib/          Cliente de la API, sesión, fechas y validación
└── types/        Tipos de las respuestas de la API
```

- Los Server Components leen los datos y las Server Actions los modifican. El navegador nunca llama
  a la API ni tiene acceso al token de sesión.
- Las lecturas públicas se guardan en caché unos minutos y se invalidan con cada cambio hecho
  desde el panel.
- Las fechas se muestran y se introducen en la hora de Madrid.

Para añadir una entidad al panel, crea en `features/<entidad>` su `schema.ts`, `resource.ts`,
`actions.ts` y el diálogo, y una página en `app/admin/<entidad>` con las columnas de la tabla.

## Despliegue

La web se despliega en Netlify con cada cambio en `main`; `netlify.toml` define la compilación. En el
panel de Netlify hay que definir `API_URL` con la dirección pública de la API (por ejemplo,
`https://api.example.com/api`) y, si se quiere, `CLUB_TEAM_ID`.

El equipo usa el plan **Free (Legacy)** de Netlify, sin tarjeta: al llegar a un límite el servicio se
detiene, pero no se cobra nada. Para que siga así, no añadas un método de pago ni cambies al plan por
créditos, que incluye menos tráfico.

| Límite mensual         | Al superarlo                                   |
| ---------------------- | ---------------------------------------------- |
| 300 min de compilación | No hay despliegues nuevos; la web sigue activa |
| 100 GB de tráfico      | La web se pausa                                |
| 125 000 funciones      | La web se pausa                                |

## Inicio de sesión en producción

La API guarda la sesión en una cookie del dominio que recibe la respuesta de Google. Para que la web
pueda leerla, `OAUTH_REDIRECT_URL` (en la API) y la URI autorizada en Google Cloud deben apuntar al
dominio de la web:

```text
https://browersfc.netlify.app/api/users/auth/google/callback
```
