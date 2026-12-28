# Browers FC Web

Web pública y panel de administración de Browers FC. Consume la API
[browers-rest-api](https://github.com/EdwinRincon/browers-rest-api).

**Stack:** Next.js 16 (App Router, Turbopack, React Compiler), React 19, TypeScript, Tailwind CSS
4.3, shadcn/ui sobre Base UI, React Hook Form, Zod y Vitest.

## Puesta en marcha

Requisitos: Node.js 22 o superior, pnpm, Go, Docker abierto y la
[API](https://github.com/EdwinRincon/browers-rest-api) configurada en la carpeta de al lado,
`../browersfc-rest-api` (si está en otra, indícala en la variable `API_DIR`).

```bash
pnpm install   # solo la primera vez
pnpm local
```

`pnpm local` arranca la base de datos, la API y la web, y carga datos de prueba si la base de datos
está vacía. Ctrl+C para la API y la web.

| Situación                             | Comando                     |
| ------------------------------------- | --------------------------- |
| Trabajar en el proyecto               | `pnpm local`                |
| Entrar al panel por primera vez       | `pnpm local admin <correo>` |
| Apagar la base de datos, sin borrarla | `pnpm local stop`           |
| Borrar los datos locales y empezar    | `pnpm local reset`          |

La web queda en <http://localhost:4200>. Usa esa dirección exacta: las passkeys solo funcionan en el
origen que la API tiene en `WEB_ORIGIN`.

## Variables de entorno

| Variable  | Descripción                                                   |
| --------- | ------------------------------------------------------------- |
| `API_URL` | URL base de la API. Por defecto, `http://localhost:5050/api`. |

Se lee solo en el servidor.

## Comandos

| Comando       | Descripción                                    |
| ------------- | ---------------------------------------------- |
| `pnpm local`  | Base de datos, API y web en local              |
| `pnpm dev`    | Solo la web, con la API ya en marcha           |
| `pnpm build`  | Compilación de producción (no necesita la API) |
| `pnpm start`  | Servidor de producción                         |
| `pnpm check`  | Lint, formato, tipos y tests                   |
| `pnpm format` | Formatea el código                             |

## Estructura

```text
src/
├── app/          Rutas: (site) pública y admin
├── components/   ui (shadcn/ui), layout y shared
├── config/       Configuración de la API y del club
├── features/     Un directorio por entidad: esquema, acceso a la API, acciones y componentes
│   ├── access/   Passkeys e invitaciones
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

## Datos de la liga

1. En **Equipos** se marca cuál es nuestro club: su plantilla y sus partidos son los de la web.
   De un rival basta con el nombre.
2. En **Plantilla** se decide qué jugadores tenemos en cada temporada, y su dorsal.
3. En **Partidos** se anotan los resultados. Cada partido nuestro tiene además su página, con la
   alineación (siete titulares y los suplentes que juegan), los datos de cada jugador y el MVP.

La clasificación y las estadísticas se calculan con esos datos, así que nunca se editan a mano. Para
que la clasificación sea la real, hay que registrar los resultados de todos los partidos de la
liga, no solo los nuestros.

## Despliegue

La web se despliega en Netlify con cada cambio en `main`; `netlify.toml` define la compilación. En el
panel de Netlify hay que definir `API_URL` con la dirección pública de la API (por ejemplo,
`https://api.example.com/api`).

El equipo usa el plan **Free (Legacy)** de Netlify, sin tarjeta: al llegar a un límite el servicio se
detiene, pero no se cobra nada. Para que siga así, no añadas un método de pago ni cambies al plan por
créditos, que incluye menos tráfico.

| Límite mensual         | Al superarlo                                   |
| ---------------------- | ---------------------------------------------- |
| 300 min de compilación | No hay despliegues nuevos; la web sigue activa |
| 100 GB de tráfico      | La web se pausa                                |
| 125 000 funciones      | La web se pausa                                |

## Acceso

Solo el equipo tiene cuenta, y se entra con passkeys: la huella, la cara o el PIN del dispositivo, sin
contraseñas. Los visitantes ven toda la web pública sin registrarse.

1. El primer administrador se crea desde la API con `-invite-admin` (lo explica su README), que
   muestra un enlace de invitación.
2. Los demás se crean en **Administración → Usuarios**. El botón de invitar da un enlace que funciona
   una vez, durante 24 horas.
3. Quien pierde su dispositivo entra con una invitación nueva, que anula sus passkeys anteriores. En
   **Mi acceso** cada persona puede añadir un segundo dispositivo para evitarlo.

Los cambios en cuentas y dispositivos piden usar la passkey si han pasado más de 5 minutos.

En producción, `WEB_ORIGIN` (en la API) debe ser la dirección de la web, por ejemplo
`https://browersfc.netlify.app`. **Las passkeys pertenecen a ese dominio:** si cambia, todo el equipo
necesita invitaciones nuevas, así que conviene elegir el dominio definitivo antes de invitar a nadie.
