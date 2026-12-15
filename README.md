# Dashboard – Trabajo Integrador Final (UTN, DCDIA)

Dashboard web, de solo lectura, del análisis de mis operaciones bursátiles reales (anonimizadas): qué distingue a las
operaciones ganadoras de las perdedoras y qué reglas de Stop Loss / Take Profit habrían funcionado.

- **Datos:** Supabase, esquema `tif`. La fuente de verdad del esquema y el pipeline que lo actualiza están en
  [`MatiasArancibiaUI/utn-dataset-final`](https://github.com/MatiasArancibiaUI/utn-dataset-final).
- **Acceso:** con usuario y contraseña (Supabase Auth) y captcha de Cloudflare Turnstile. Solo entran las cuentas
  autorizadas en `tif.lectores`: lo controlan el servidor (`proxy.ts` y el login) y la base (RLS).
- El repositorio es público: no contiene credenciales, montos, números de orden ni datos crudos. Ver
  [Seguridad](#seguridad).

## Pantallas

| Sección | Pregunta | Contenido | De dónde sale |
|---|---|---|---|
| Resumen | ¿Cómo me fue? | Operaciones cerradas, tasa de acierto, resultado neto, resultado con Stop Loss 10 %; resultado de cada operación con las líneas de promedio; última actualización | `v_resumen`, `simulacion_sl_tp` (SL 0,10, sin TP), `v_operaciones`, `v_ultima_actualizacion`, `ejecuciones` |
| Activos y plazos | ¿Qué me hace ganar o perder? | Acierto y aporte por sector; días de tenencia contra retorno (líneas en 7 y 30 días); cambio de moneda | `v_resumen_por_grupo`, `v_operaciones` |
| Forma de operar | ¿Cómo salgo de las posiciones? | MAE mediana y captura de la suba; reglas SL/TP (barras y mapa de calor); alerta temprana (caída en 5 días contra resultado, línea en −4 %) | `indicadores`, `simulacion_sl_tp`, `v_operaciones` |
| Operaciones | — | Tabla con filtros (sector, resultado, plazo), búsqueda por ticker y paginación | `v_operaciones` |
| Modelo y datos | ¿Cuánto se puede confiar en el modelo? | Modelos contra la predicción ingenua, validación temporal, registro de limpieza, dólar MEP | `resultados_modelos`, `indicadores`, `registro_limpieza`, `mercado_mep` |

El front no recalcula nada que ya calcule la base. Las operaciones se leen siempre de `v_operaciones`: la columna
`operaciones.clave` (hash interno) no se selecciona nunca y la base tampoco la expone.

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · `@supabase/supabase-js` + `@supabase/ssr` ·
gráficos en SVG propio · íconos `react-icons/io5` · fuentes Inter y TASA Orbiter (`next/font/google`).

```
proxy.ts                    sesión: sin usuario redirige a /login (en Next 16, middleware se llama proxy)
app/login/                  formulario de ingreso (sin registro)
app/acciones.ts             server actions: iniciar sesión (validación, captcha, lector autorizado) y cerrarla
app/(panel)/                las 5 pantallas, con sidebar en escritorio y tabs abajo en mobile
lib/supabase/server.ts      cliente con la sesión del usuario y db: { schema: 'tif' }
lib/supabase/cookies.ts     cookies de sesión httpOnly, Secure, SameSite=Lax, 8 h sin actividad
next.config.ts              encabezados de seguridad (CSP, HSTS, X-Frame-Options, etc.)
lib/datos.ts                una función por consulta
lib/formato.ts              formato es-AR propio: "−0,21 %", "61,9 %", "06/04/2026"
components/ui/              card, métrica, skeleton, estados vacío y error
components/graficos/        barras, dispersión, mapa de calor, serie temporal
types/database.ts           tipos generados del esquema tif
dev/datos_prueba.sql        datos de prueba SOLO para Supabase local
```

Cada card carga sus datos dentro de su propio `<Suspense>`: muestra un skeleton mientras carga, un estado vacío si no
hay filas y un estado de error si la consulta falla, sin romper el resto de la página.

## Variables de entorno

Las tres son públicas (van al navegador):

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API Keys → clave `publishable` (o la `anon` legacy) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare → Turnstile → Site Key del widget. Vacía: login sin captcha (desarrollo) |

Copiá `.env.example` a `.env.local` (ignorado por git) y completalo. **La clave `service_role` / `secret` y la Secret
Key de Turnstile nunca van en el front.**

## Desarrollo local

Necesita Node 20+ y Docker. La base local se levanta desde el repo de datos:

```bash
# en utn-dataset-final
npx supabase start                 # aplica las migraciones y el seed (42 operaciones, MEP y grilla SL/TP)
npx supabase status                # muestra la URL de la API y la clave anon local
```

El seed no llena las tablas que produce el pipeline (modelos, indicadores, registro de limpieza, ejecuciones). Para
verlas en local, cargá los datos de prueba de este repo (valores del informe; dos campos aproximados, marcados en el
archivo):

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f dev/datos_prueba.sql
```

Creá un usuario local desde Supabase Studio (http://127.0.0.1:54323 → Authentication → Add user, con el email
confirmado) y autorizalo a leer:

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" \
  -c "insert into tif.lectores (user_id) select id from auth.users where email = '<email>'"
```

Después:

```bash
npm install
npm run dev                        # http://localhost:3000
```

Si cambia el esquema, regenerá los tipos (nunca selecciones `clave`, aunque aparezca en los tipos):

```bash
npx supabase gen types typescript --local --schema tif > types/database.ts                   # desde utn-dataset-final
npx supabase gen types typescript --project-id <project-ref> --schema tif > types/database.ts       # contra el remoto
```

Chequeos: `npm run lint` y `npm run build`.

> Si `supabase start` falla al bajar `postgrest:v17.1` (la versión guardada en `supabase/.temp/rest-version` por el
> proyecto vinculado), mové ese archivo temporalmente, arrancá y devolvelo a su lugar.

## Puesta en producción

El orden importa: primero la base (no rompe la versión publicada, porque las cuentas que ya existen quedan
autorizadas), después el captcha y por último el front.

### 1. Migraciones de permisos en Supabase

Desde `utn-dataset-final`, con las migraciones `20261211140000_lectura_solo_autenticados.sql` (anon sin acceso) y
`20261215000000_lectores_autorizados.sql` (solo las cuentas de `tif.lectores` leen):

```bash
npx supabase db push --remote --dry-run      # en este CLI, sin --remote apunta a la base local
npx supabase db push --remote
```

El esquema `tif` tiene que estar en Project Settings → Data API → **Exposed schemas**.

### 2. Cuentas

1. Authentication → **Sign In / Providers**: **Allow new users to sign up** desactivado.
2. Authentication → **Users** → **Add user**: email confirmado y una contraseña larga y aleatoria. Para entrar con
   nombre de usuario, creá la cuenta como `<usuario>@tif.local`: el login agrega `@tif.local` cuando lo que se escribe
   no tiene `@`.
3. Autorizala en el SQL Editor (las que existían al aplicar la migración ya están autorizadas):
   `insert into tif.lectores (user_id) select id from auth.users where email = '<email>';`

No se crean usuarios ni contraseñas desde el código, y ninguna credencial va a un repositorio.

### 3. Captcha (Cloudflare Turnstile)

1. Cloudflare → **Turnstile** → **Add widget**: hostname `utn-frontend-final.vercel.app` (y `localhost` si querés
   probarlo en local), modo **Managed**. Te da una **Site Key** (pública) y una **Secret Key** (privada).
2. Supabase → Authentication → **Attack Protection** → **Captcha protection**: activarlo, proveedor **Turnstile**, y
   pegar la **Secret Key**. Desde ese momento Supabase rechaza cualquier login sin un token válido, aunque se llame a
   la API directamente con la clave publishable.
3. Vercel → Settings → Environment Variables: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` con la **Site Key**, y volver a
   desplegar.

Hacé los pasos 2 y 3 juntos: con el captcha activo en Supabase y sin la Site Key en Vercel, nadie puede entrar.

### 4. Deploy en Vercel

1. Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y
   `NEXT_PUBLIC_TURNSTILE_SITE_KEY` para Production (y Preview, si se usan previews).
2. Production sale de la rama por defecto del repo. Las demás ramas generan previews.
3. Supabase → Authentication → **URL Configuration**: Site URL con la URL de producción.
4. Probar: abrir la URL sin sesión (tiene que llevar a `/login`), entrar con una cuenta autorizada y cerrar sesión.

## Seguridad

| Capa | Qué protege |
|---|---|
| Base (RLS) | `anon` no tiene acceso al esquema. Con sesión, solo las cuentas de `tif.lectores` ven filas. Nadie fuera de `service_role` escribe, ni lee `operaciones.clave` o `ejecuciones.mensaje`. Probado con pgTAP en `utn-dataset-final`. |
| Supabase Auth | Registro cerrado, captcha Turnstile verificado por Supabase, límite de intentos por IP. |
| Login | Valida la forma del usuario y el largo de la contraseña antes de llamar a Auth; un solo mensaje de error para todo (no revela si la cuenta existe ni si está autorizada); demora ante cada falla; si la cuenta no es lectora, cierra la sesión. Supabase Auth no arma SQL con lo que se escribe, así que no hay inyección posible. |
| Sesión | Cookies `httpOnly` (JavaScript no puede leer el token), `Secure`, `SameSite=Lax`, que vencen a las 8 h sin actividad. El token se valida en cada request (`getClaims`). |
| Navegador | CSP (solo scripts propios y de Turnstile; sin iframes, `<object>` ni formularios hacia otros sitios), HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `noindex`. |
| Repositorio | Sin claves ni datos crudos; `.env*` y el estado de la CLI de Supabase ignorados. |
