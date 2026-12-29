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

| Variable         | Descripción                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `API_URL`        | URL base de la API. Por defecto, `http://localhost:5050/api`. Es pública: el navegador la usa para el directo: marcador, cámaras y chat. |
| `WEBSITE_SECRET` | Solo en producción: el mismo secreto que `WEBSITE_SECRET_FILE` en la API, para que limite a cada visitante por separado.                 |

`WEBSITE_SECRET` se lee solo en el servidor. `API_URL` se fija al compilar.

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
│   ├── live/     Marcador en directo y panel del partido
│   ├── cameras/  Emitir y ver las cámaras
│   ├── chat/     Chat del partido y su moderación
│   ├── notifications/  Avisos en el navegador
│   └── admin/    Piezas comunes del panel: tablas, formularios y operaciones CRUD
├── lib/          Cliente de la API, sesión, fechas y validación
└── types/        Tipos de las respuestas de la API
```

- Los Server Components leen los datos y las Server Actions los modifican.
- Las páginas públicas son iguales para todos y se sirven de caché: visitarlas no llama a la API. Se
  renuevan con cada cambio hecho desde el panel y, como mucho, cada hora. Si la API no responde, se
  sigue sirviendo la última versión.
- El directo es la excepción: mientras se juega, el navegador se conecta a la API para el marcador, el
  chat y las cámaras. El vídeo llega desde Cloudflare, sin pasar por la web ni por la API.
- Lo que depende de quien visita la página, como el menú de su cuenta, lo pide el navegador.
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

## Partido en directo

Con la alineación guardada, abre el partido desde el móvil en **Partidos → Directo**. Ahí se empieza,
se anotan los goles, se corrige el último y se termina. Cada cambio aparece al momento en la portada y
en **Directo**, y se avisa a quien haya activado los avisos en esa página. No hace falta registrarse.

Desde 30 minutos antes del partido, cualquier miembro del equipo puede usar su móvil como cámara en
**Emitir**. Caben tres a la vez, no se graba nada y cada una se cierra a las 2 horas o al terminar el
partido. Los visitantes eligen cámara y escriben en el chat con un apodo; en **Partidos → Directo** se
cortan las cámaras y se modera el chat.

En el iPhone y el iPad los avisos solo funcionan si la web está añadida a la pantalla de inicio.

## Despliegue

Netlify publica cada cambio en `main` con la configuración de `netlify.toml`. Necesita la variable
`API_URL` con la dirección pública de la API y `WEBSITE_SECRET`.

## Acceso

Los visitantes ven la web pública sin registrarse. Solo el equipo tiene cuenta: cada persona entra con
una passkey, que crea desde su enlace de invitación.

- La primera cuenta se crea con `pnpm local admin <correo>` en local. Las demás, desde
  **Administración → Usuarios**.
- En **Mi acceso** cada persona gestiona sus dispositivos.
- Las passkeys pertenecen al dominio de `WEB_ORIGIN`, en la API: si cambia, hay que volver a invitar al
  equipo.

## Seguridad

Para avisar de una vulnerabilidad, sigue la
[política de seguridad](https://github.com/EdwinRincon/browers-rest-api/blob/main/SECURITY.md) de la API.
No abras una incidencia pública.
