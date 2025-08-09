# React Dashboard + Express API + Postgres

Proyecto base para un **dashboard en React (Vite + Tailwind v4 + ECharts)** con **API en Express (TypeScript)** y **PostgreSQL**.  
La API **auto‑crea** la base de datos y el esquema si no existen (sin depender de `psql`).

---

## 🚀 Características

- **Frontend**: React + Vite + Tailwind v4 + ECharts (echarts-for-react).
- **Backend**: Express + TypeScript + `pg` + `zod`.
- **DB**: PostgreSQL con tablas `projects` y `tasks`.
- **Bootstrap de DB**: `ensureDatabaseAndSchema()` crea **DB, extensión `pgcrypto`, tablas y seed mínimo** al iniciar.
- **Vite proxy**: el frontend consume la API por `/api` sin lidiar con CORS.

---

## 🧱 Estructura

```
.
├─ index.html
├─ postcss.config.js
├─ vite.config.ts
├─ src/
│  ├─ index.css
│  ├─ main.tsx
│  ├─ App.tsx                 # Dashboard (KPIs + gráficos)
│  └─ components/
│     └─ EChart.tsx           # Wrapper de echarts-for-react
└─ server/
   ├─ .env                    # DATABASE_URL, PORT
   ├─ package.json
   └─ src/
      ├─ index.ts             # Express + bootstrap ensure()
      ├─ db.ts                # adminPool + appPool
      ├─ ensure.ts            # crea DB, extensión y tablas + seed
      └─ routes.ts            # /health, /kpis, /activity, /by-project, CRUD
```

> Si añadiste más páginas/estado global/routing, mantén esa estructura en `src/`.

---

## ✅ Requisitos

- **Node.js** 18+ (recomendado 20+)
- **PostgreSQL** 13+ en local (con usuario y contraseña)
- **Puertos libres**: `5173` (Vite), `4000` (API) — configurables.

---

## ⚙️ Configuración

### 1) Backend (`server/.env`)

```dotenv
DATABASE_URL=postgres://<usuario>:<password>@localhost:5432/react_simple
PORT=4000
```

- El nombre de DB (`react_simple`) se **creará automáticamente** si no existe.
- El código usa la misma URL para crear un **adminPool** apuntando a `/postgres` y así poder crear la DB de la app.

### 2) Vite Proxy (`vite.config.ts`)

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:4000' }
  }
})
```

### 3) Tailwind v4 (`postcss.config.js` + `src/index.css`)

```js
// postcss.config.js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}
```

```css
/* src/index.css */
@import "tailwindcss";

/* utilitarios opcionales */
.btn { @apply px-3 py-2 rounded-xl border text-sm hover:opacity-90 transition; }
.btn-primary { @apply px-3 py-2 rounded-xl border text-sm hover:opacity-90 transition; @apply bg-blue-600 text-white border-blue-700; }
.btn-muted { @apply px-3 py-2 rounded-xl border text-sm hover:opacity-90 transition; @apply bg-gray-100 border-gray-200; }
.input { @apply px-3 py-2 rounded-xl border w-full; }
.card { @apply p-4 rounded-2xl shadow-sm border bg-white; }
```

---

## 🧩 Instalación

### Frontend (raíz del repo)

```bash
npm install
```

### Backend (carpeta `server/`)

```bash
cd server
npm install
```

---

## ▶️ Ejecución en desarrollo

### 1) Iniciar API

```bash
cd server
npm run dev
```

Deberías ver:

```
✅ creada DB react_simple        # solo primera vez
✅ seed mínimo insertado         # solo primera vez
API listening on http://localhost:4000
```

### 2) Iniciar Frontend

En otra terminal (raíz del repo):

```bash
npm run dev
```

Abrir: http://localhost:5173

---

## 🔌 Endpoints (API)

Base: `http://localhost:4000/api`

- `GET /health` → `{ ok: true }`
- `GET /kpis` → `{ projects, tasks, open, done }`
- `GET /activity?days=14` → `{ days: string[], created: number[], completed: number[] }`
- `GET /by-project` → `[{ name, value }]`

**CRUD básico:**
- `GET /projects`
- `POST /projects` → body `{ name: string, color?: string }`
- `DELETE /projects/:id`
- `GET /tasks?project_id=<uuid>`
- `POST /tasks` → body `{ projectId: uuid, title: string, due?: date|null, notes?: string|null }`
- `PATCH /tasks/:id` → body parcial `{ title?, done?, due?, notes? }`
- `DELETE /tasks/:id`

> Validación con **Zod**; respuestas `400/404` en errores comunes.

---

## 📊 Dashboard (frontend)

- **KPIs**: consume `/api/kpis`
- **Actividad (líneas)**: consume `/api/activity?days=14`
- **Dona “abiertas vs completadas”**: a partir de KPIs
- **Barras “tareas por proyecto”**: consume `/api/by-project`

`src/components/EChart.tsx`:

```tsx
import ReactECharts from 'echarts-for-react';
export default function EChart({ option, height = 320 }: { option: any; height?: number }) {
  return <ReactECharts option={option} style={{ height }} notMerge lazyUpdate />;
}
```

> En `App.tsx` se hace `fetch('/api/...')` (gracias al proxy de Vite).

---

## 🧪 Probar con `curl`

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/kpis
curl "http://localhost:4000/api/activity?days=14"
curl http://localhost:4000/api/by-project
```

Crear proyecto:

```bash
curl -X POST http://localhost:4000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"Nuevo Proyecto","color":"#2563eb"}'
```

Crear tarea:

```bash
# Reemplaza <PROJECT_ID> por un id real
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"projectId":"<PROJECT_ID>","title":"Escribir documentación","due":null,"notes":"prioridad alta"}'
```

---

## 🧰 Scripts útiles

### Backend (`server/package.json`)
- `npm run dev` → arranca API con tsx (hot reload)
- *(Opcional si tienes `psql`)*  
  `npm run schema` → ejecuta `src/sql/schema.sql`  
  `npm run seed` → ejecuta `src/sql/seed.sql`

> **No necesitas `psql`**: `ensure.ts` crea todo automáticamente.

---

## 🐞 Troubleshooting

- **`database "react_simple" does not exist`**  
  La primera vez la crea `ensure.ts`. Si no, revisa `DATABASE_URL` y permisos del usuario.

- **`relation "projects" does not exist`**  
  Asegúrate de arrancar la API **después** de configurar `server/.env`. Revisa logs de `ensure.ts`.

- **Tailwind v4 error `[postcss] It looks like you're trying to use tailwindcss directly…`**  
  En `postcss.config.js` usa:  
  ```js
  export default { plugins: { '@tailwindcss/postcss': {}, autoprefixer: {} } }
  ```

- **No ves estilos**  
  Revisa que `src/main.tsx` importe `./index.css` y que `index.html` tenga `<script type="module" src="/src/main.tsx">`.

- **CORS en dev**  
  Consume la API por `/api/...` y deja el **proxy de Vite** activo.

- **Puertos ocupados**  
  Cambia `PORT` en `server/.env` y ajusta el proxy en `vite.config.ts`.

---

## 📦 Producción (resumen)

- Construye frontend: `npm run build` (servir la carpeta `dist/`).
- Despliega API (Node 18+), configura `DATABASE_URL` y `PORT`.
- Usa **reverse proxy** (Nginx/Caddy) para servir `/` (frontend) y `/api` (API) bajo el mismo dominio.

---

## 📄 Licencia

MIT — o la que prefieras. Añade tu autor y año.

---

## 📝 Notas

- Si luego migras a **Supabase** o añades **NestJS**, esta base te sirve como MVP: solo reemplazas la capa de datos o el servidor manteniendo los contratos de la API.
- Si necesitas **más datos de prueba**, tengo un `seed.sql` grande (20+ proyectos, 100+ tareas). Pídelo y te lo adjunto.
