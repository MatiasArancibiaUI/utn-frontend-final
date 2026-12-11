# Dashboard – Trabajo Integrador Final (UTN, DCDIA)

Dashboard web, de solo lectura, del análisis de mis operaciones bursátiles reales (anonimizadas): qué distingue a las
operaciones ganadoras de las perdedoras y qué reglas de Stop Loss / Take Profit habrían funcionado.

- **Datos:** Supabase, esquema `tif`. La fuente de verdad del esquema y el pipeline que lo actualiza están en
  [`MatiasArancibiaUI/utn-dataset-final`](https://github.com/MatiasArancibiaUI/utn-dataset-final).
- **Acceso:** con usuario y contraseña (Supabase Auth). Sin sesión no se ve ningún dato: lo impiden el servidor
  (`proxy.ts`) y la base (RLS solo para `authenticated`).
- El repositorio es público: no contiene credenciales, montos, números de orden ni datos crudos.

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
app/acciones.ts             server actions: iniciar y cerrar sesión
app/(panel)/                las 5 pantallas, con sidebar en escritorio y tabs abajo en mobile
lib/supabase/server.ts      cliente con la sesión del usuario y db: { schema: 'tif' }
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

Solo dos, ambas públicas (van al navegador):

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API Keys → clave `anon` o `publishable` |

Copiá `.env.example` a `.env.local` (ignorado por git) y completalo. **La clave `service_role` nunca se usa en el front.**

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
confirmado). Después:

```bash
npm install
npm run dev                        # http://localhost:3000
```

Si cambia el esquema, regenerá los tipos (nunca selecciones `clave`, aunque aparezca en los tipos):

```bash
npx supabase gen types typescript --local --schema tif > types/database.ts                   # desde utn-dataset-final
npx supabase gen types typescript --project-id hnplewfvcuvzedmrqzxm --schema tif > types/database.ts  # contra el remoto
```

Chequeos: `npm run lint` y `npm run build`.

> Si `supabase start` falla al bajar `postgrest:v17.1` (la versión guardada en `supabase/.temp/rest-version` por el
> proyecto vinculado), mové ese archivo temporalmente, arrancá y devolvelo a su lugar.

## Puesta en producción

### 1. Aplicar la migración de permisos en Supabase

La migración `20261211140000_lectura_solo_autenticados.sql` de `utn-dataset-final` deja la lectura del esquema `tif`
solo para usuarios autenticados y le saca a `anon` todo acceso. En este CLI, `supabase db push` apunta por defecto a
la base **local**: para el proyecto remoto hay que pasar `--remote`.

```bash
# en utn-dataset-final, con la rama de la migración ya mergeada
npx supabase login
npx supabase link --project-ref hnplewfvcuvzedmrqzxm
npx supabase db push --remote --dry-run      # muestra qué migraciones aplicaría
npx supabase db push --remote
```

Además, el esquema `tif` tiene que estar en Project Settings → Data API → **Exposed schemas**.

Después de aplicarla, el test `test_anon_no_ve_la_clave_ni_los_errores` de `utn-dataset-final` falla a propósito:
comprueba que anon pueda leer `v_operaciones`, y ahora no puede. Hay que actualizarlo para que pida error de permisos
con anon y lea con un usuario autenticado.

### 2. Cerrar el registro y crear la cuenta del docente

1. Authentication → **Sign In / Providers** → desactivar **Allow new users to sign up**. Así nadie puede crearse una
   cuenta con la clave anon (que es pública).
2. Authentication → **Users** → **Add user** → **Create new user**: email del docente, una contraseña segura y
   **Auto Confirm User** activado (email confirmado). Pasale la contraseña por un canal privado.
   Para entrar con un nombre de usuario en vez de un email, creá la cuenta como `usuario@tif.local` (por ejemplo
   `admin2026@tif.local`): el login agrega `@tif.local` cuando lo que se escribe no tiene `@`.

No se crean usuarios ni contraseñas desde el código, y ninguna credencial va a un repositorio.

### 3. Deploy en Vercel

1. vercel.com → **Add New… → Project** → importar `MatiasArancibiaUI/utn-frontend-final`. Framework: Next.js (se
   detecta solo); sin cambios en build ni output.
2. **Environment Variables**: cargar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` para Production
   (y Preview, si se usan previews).
3. **Deploy**. Production sale de la rama por defecto del repo (`main`).
4. En Supabase → Authentication → **URL Configuration**:
   - **Site URL**: la URL de producción de Vercel, por ejemplo `https://utn-frontend-final.vercel.app`.
   - **Redirect URLs**: la misma URL con `/**` y, si se usan previews, `https://*-<tu-equipo>.vercel.app/**`.
5. Probar: abrir la URL sin sesión (tiene que llevar a `/login`), entrar con la cuenta del docente y cerrar sesión.

## Verificación hecha

Contra Supabase local, con las migraciones, el seed y `dev/datos_prueba.sql`:

- Con anon, todas las tablas y vistas de `tif` dan error de permisos; con un usuario autenticado se leen, y
  `operaciones.clave`, `ejecuciones.mensaje`, `origen` y `version_codigo` siguen dando error. `cargar_resultados` sigue
  siendo solo de `service_role`. `supabase db lint` sin errores y `supabase db advisors` sin avisos de seguridad.
- Los números del dashboard coinciden con el informe: 42 operaciones, 26 ganadoras, 61,9 % de acierto, −0,21 % de
  resultado neto; reglas −0,21 / +0,13 / +2,17 / +2,20 / +2,07 %; mejor celda SL 15 % + TP 10 %, +3,15 %; validación
  −2,31 % real contra −0,26 % con la regla (28 / 14 operaciones); MAE −9,9 % y −2,0 %; captura 76 %; alerta 8 de 10 y
  3 de 21; modelos 69,0 / 76,2 / 83,9 / 71,0 % contra 61,9 / 61,9 / 64,5 / 64,5 %; 172 días de MEP.
- `npm run lint` y `npm run build` sin errores; revisado en 1440 px y en mobile (iPhone 13).
