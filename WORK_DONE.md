# Resumen del Trabajo Realizado — Barbería Alfredito MVP

## Fecha: 02/05/2026

---

## Resumen ejecutivo

MVP funcional de reservas online para Barbería Alfredito, modelo single-tenant (1 deploy = 1 negocio).
Stack: **Quasar 2 (Vue 3) + Supabase + TypeScript + Pinia**.

Flujo cerrado:
1. Cliente entra a landing (`/`) → CTA "Reserva tu cita".
2. `/book` → escoge servicio, fecha, hora; valida slots ya tomados en tiempo real.
3. Al confirmar → cita guardada en Supabase con `negocio_id` y token único.
4. Redirige a `/ticket/:token` con confirmación.
5. Token persistido en localStorage → botón "Mi cita" aparece en header de todas las páginas, sobrevive a recargas, auto-limpia tras pasar la fecha.

---

## Arquitectura

### Stack & estructura
- **Quasar Vite + TypeScript strict**
- **Pinia** con composition API (`src/stores/cita.ts`)
- **Supabase JS v2.105** con tipos custom validados contra `GenericSchema`
- **Tipografía**: Inter (300–800) + Noto Serif vía Google Fonts
- **Paleta**: `#000` (60%) · `#C0C0C0` (30%) · `#C9A227` (10%)

### Tenancy
- 1 deploy = 1 barbería. NO multi-tenant SaaS.
- UUID del negocio en `.env` como `VITE_NEGOCIO_ID`.
- Validación fail-fast en `src/config/negocio.ts` al boot.
- `useAppointments` inyecta `negocio_id` automáticamente en cada `insert` y filtra en cada `select` que requiere scoping.

---

## Archivos creados (5)

### 1. `src/components/ServiceCard.vue`
Tarjeta de servicio reutilizable. Props: `name`, `description`, `price`, `icon`. Hover dorado.

### 2. `src/components/GalleryItem.vue`
Placeholder de galería 1:1. Hover con overlay + zoom.

### 3. `src/components/FloatingButton.vue`
Botón flotante dorado (bottom-right) con animación pulse → `/book`.

### 4. `src/pages/BookPage.vue`
Formulario completo de reserva (ver sección detallada abajo).

### 5. `src/pages/TicketPage.vue`
Confirmación por token con botón WhatsApp.

---

## Archivos NUEVOS de configuración/estado

### `src/config/negocio.ts`
Lee y valida `VITE_NEGOCIO_ID`. Lanza error si falta o sigue con placeholder.

```ts
export const NEGOCIO_ID: string = raw;
```

### `src/stores/cita.ts` (Pinia)
Store composition API que persiste el último `token` + `scheduledAt` del cliente en `localStorage` (clave `alfredito.cita.v1`). Auto-limpia si la fecha ya pasó al cargar el store.

API:
- `token`, `scheduledAt` (refs reactivas)
- `hasActiveCita` (computed; true solo si token existe Y fecha es futura)
- `setCita(token, scheduledAt)`
- `clearCita()`

`watch` interno sincroniza cualquier cambio a localStorage.

---

## Archivos modificados clave

### `src/types/database.types.ts`
Reescrito de cero para resolver bug de tipos donde Supabase inferia `never`:
- `interface Appointment` → `type Appointment` (interfaces no satisfacen `Record<string, unknown>` que exige `GenericSchema`).
- Añadidos `Views`, `Functions`, `Enums`, `CompositeTypes` al `Database` y `Relationships: []` por tabla.
- `AppointmentInsert` con campos opcionales realistas (id, token, created_at, status auto-generados/server-side).
- Añadida columna `negocio_id` a `Appointment` (Row) y opcional en `Insert` (lo inyecta el composable).

### `src/composables/useAppointments.ts`
- Importa `NEGOCIO_ID` y lo inyecta en `createAppointment`.
- Filtra por `negocio_id` en `fetchAllAppointments` y `fetchTakenSlots`.
- `fetchAppointmentByToken` NO filtra (token único global, sirve para que el cliente vea su ticket).
- Eliminado el cast feo `as unknown as { ... }` en `fetchTakenSlots`.
- Null guard `(data ?? []).map(...)`.
- `formatDate` usa locale `es-Cu`.

### `src/pages/BookPage.vue`
- Header con botón back + logo Alfredito (click → home).
- Headline "RESERVA TU CITA" en Inter 800 + tagline dorado.
- Selector de servicio (3 opciones tipo card).
- `q-date` con `mask="YYYY-MM-DD"`, `dark`, `minimal`, color `accent`.
- Time slots: SOLO los disponibles aparecen (tomados se ocultan completamente).
- Empty state: "No hay horarios disponibles para esta fecha."
- Label "Cita a Reservar: 9:45 AM · Sábado 7 2026" cuando hay fecha + hora.
- Validación: nombre ≥2 chars, teléfono ≥8 dígitos.
- `Notify` dorado en éxito, rojo en error de Supabase.
- Inyecta cita al store Pinia tras éxito.

### `src/pages/IndexPage.vue` (Hero)
Adaptado al diseño premium:
- Logo grande con drop-shadow dorado.
- Headline 2 líneas: "Más que un corte," (Inter 300) + "UNA EXPERIENCIA" (Inter 800).
- Tagline dorado: "Precisión. Estilo. Confianza."
- Párrafo descriptivo.
- CTA dorado con icono `event` + label "Reserva tu cita".
- 4 features con iconos: Cortes Premium · Barbas Perfectas · Productos de Calidad · Atención Personalizada.
- Fondo decorativo: gradientes radiales dorado/plateado sutiles.
- Mobile: contenido centrado, features en grid 2x2.

### `src/layouts/MainLayout.vue`
- Header transparente que vira a negro al scroll.
- Botón **"Mi cita"** condicional al `citaStore.hasActiveCita` (outlined dorado, icon `event_available`).

### `src/css/app.scss`
- Imports Google Fonts: Noto Serif + Inter (weights 300-800).
- Variables CSS: `--primary`, `--secondary`, `--accent`, `--white`, `--dark-gray`, `--font-serif`, `--font-sans`.
- Utilitarias: `.gold-text`, `.section-title`, `.section-subtitle`, `.gold-divider`.

### `src/router/routes.ts`
4 rutas: `/`, `/book`, `/ticket/:token`, catch-all 404.

---

## Bugs resueltos (con causa raíz)

### 1. Tipos Supabase inferían `never` en insert/update
**Causa:** `interface Appointment` no es asignable a `Record<string, unknown>` (las interfaces de TS no tienen index signature implícita). El `GenericSchema` de `@supabase/postgrest-js` lo requiere.
**Fix:** `interface` → `type` + completar `Database` con `Views`/`Functions`/`Relationships`.

### 2. Calendario `q-date` no permitía seleccionar días
**Causa:** Quasar pasa al callback `options` siempre `YYYY/MM/DD` (con slashes), independientemente del prop `mask`. `new Date('2026/05/02T00:00:00')` devuelve `Invalid Date` → `checkDate >= today` es false → todas las fechas filtradas como deshabilitadas.
**Fix:** normalizar slashes a guiones antes de parsear:
```ts
const iso = dateStr.replace(/\//g, '-');
const checkDate = new Date(`${iso}T00:00:00`);
```

### 3. `scheduled_at` se guardaba como solo fecha → UNIQUE violation
**Causa:** columna en Supabase era `date` en lugar de `timestamptz`. Postgres truncaba `"2026-05-02T09:45:00"` → `"2026-05-02"`. UNIQUE constraint solo permitía 1 cita por día.
**Fix (SQL en Supabase):**
```sql
ALTER TABLE appointments
  ALTER COLUMN scheduled_at TYPE timestamptz USING scheduled_at::timestamptz;

ALTER TABLE appointments DROP CONSTRAINT appointments_scheduled_at_key;
ALTER TABLE appointments
  ADD CONSTRAINT appointments_negocio_scheduled_unique
  UNIQUE (negocio_id, scheduled_at);

CREATE INDEX IF NOT EXISTS idx_appointments_scheduled_at
  ON appointments(negocio_id, scheduled_at);
```

### 4. Slots tomados no se marcaban como ocupados (timezone)
**Causa:** frontend enviaba `scheduled_at = "2026-05-02T09:45:00"` sin offset. Postgres `timestamptz` lo interpretaba como UTC. Al leer y formatear con `toLocaleTimeString` en TZ local (Cuba UTC-4), devolvía `"05:45"` que no matcheaba `'09:45'` del array `ALL_SLOTS`.
**Fix:** helper `localDateTimeToIso(dateStr, timeStr)` construye `Date` desde componentes locales y serializa a UTC ISO con `toISOString()`. Aplicado en `onSubmit` y en el `watch(selectedDate)` que arma los rangos `from`/`to`.

```ts
function localDateTimeToIso(dateStr: string, timeStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  return new Date(year!, month! - 1, day!, hour!, minute!, 0).toISOString();
}
```

---

## Reglas de negocio implementadas

### Slots de horario
- Duración fija: **45 min** (campo `duration_time`).
- Horario disponible: 09:00, 09:45, 10:30, 11:15, 12:00, 13:30, 14:15, 15:00, 15:45, 16:30, 17:15.
- Hora de almuerzo (12:45) excluida.
- **Domingos no disponibles** (filtrados en `dateOptions`).
- Fechas pasadas no disponibles.

### Servicios (3)
- Afeitar — $5.00
- Corte Normal — $10.00
- Corte Premium — $20.00

(Guardados como string en columna `notes`. No hay tabla `services` separada.)

### Tokens
- Generados por DB (Supabase) al insertar.
- Únicos globalmente.
- Persistidos en localStorage del cliente para botón "Mi cita".
- TicketPage hace fetch público por token (sin filtro por `negocio_id`).

### Cancelación
- Solo el barbero puede cancelar (`cancelled_by: 'barber'`).
- `cancelByBarber` devuelve link `wa.me` con mensaje pre-armado para WhatsApp.

---

## Estructura final del proyecto

```
src/
  assets/
    logoAlfredito.png
    como quiero que quede.png      ← referencia visual del hero
  boot/
    supabase.ts                    ← cliente tipado
  components/
    FloatingButton.vue
    GalleryItem.vue
    ServiceCard.vue
  composables/
    useAppointments.ts             ← inyecta negocio_id, filtra queries
  config/
    negocio.ts                     ← validación VITE_NEGOCIO_ID
  css/
    app.scss
    quasar.variables.scss
  layouts/
    MainLayout.vue                 ← header + botón "Mi cita"
  pages/
    BookPage.vue                   ← formulario reserva
    ErrorNotFound.vue
    IndexPage.vue                  ← landing con hero premium
    TicketPage.vue                 ← confirmación por token
  router/
    routes.ts
  stores/
    cita.ts                        ← Pinia + localStorage
    index.ts
  types/
    database.types.ts              ← tipos Supabase custom (NO regenerar sin reaplicar fix interface→type)
```

---

## Estado actual

- ✅ `npx tsc --noEmit` → exit 0 (sin errores).
- ✅ Flujo end-to-end funcionando: landing → reserva → ticket.
- ✅ Persistencia local de "mi cita".
- ✅ Slots tomados ocultos del listado.
- ✅ TZ correcta para inserts y comparaciones.
- ✅ Branding premium aplicado.

---

## Pendientes futuros

1. **Dashboard del barbero** (`/admin`) — usar `fetchAllAppointments` que ya filtra por `negocio_id`.
2. **Auth de Supabase** para proteger `/admin`.
3. **RLS policies** en Supabase (cuando haya auth) — usar JWT claim con `negocio_id` o validación via header.
4. **Foto real del barbero** en hero (hoy es decorativo sin foto).
5. **Galería con fotos reales** (hoy son placeholders).
6. **Ajustar precios reales** en services.
7. **Validación de teléfono cubano específica** (+53 con 8 dígitos comenzando en 5 para móviles).
8. **Tests** del flujo de reserva.

---

## Notas para el desarrollo

- **`pnpm` NO está instalado** en el entorno local — usar `npx quasar dev`, `npm install`, etc.
- **Restart del dev server** es necesario tras cambios en `.env` (Vite no recarga env vars en caliente).
- **Antes de regenerar tipos** con `npx supabase gen types typescript --project-id asusxfjribnwcaoswztn`, recordar reaplicar `interface → type` para `Appointment`, sino vuelven los errores `never`.
- **Plan files**: `~/.claude/plans/`.
