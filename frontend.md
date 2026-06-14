# Frontend Specification — CRM PYMES Servicios
> React 19 · TanStack Router · shadcn/ui · Tailwind CSS · Zustand · React Query

---

## 1. Stack Tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | React | 19+ |
| Routing | TanStack Router | 1.x |
| Server State | TanStack Query (React Query) | 5.x |
| Client State | Zustand | 4.x |
| UI Components | shadcn/ui | latest |
| Styling | Tailwind CSS | 3.x |
| Forms | React Hook Form + Zod | — |
| HTTP Client | Axios + interceptors JWT | — |
| PDF Preview | react-pdf | — |
| Charts | Recharts | 2.x |
| Build | Vite | 5.x |
| Language | TypeScript | 5.x |

---

## 2. Estructura del Proyecto

```
crm-frontend/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── router.tsx                 # TanStack Router tree
│   ├── api/                       # Axios instances + endpoints
│   │   ├── client.ts              # Axios base + JWT interceptor
│   │   ├── auth.ts
│   │   ├── companies.ts
│   │   ├── contacts.ts
│   │   ├── deals.ts
│   │   ├── quotes.ts
│   │   ├── services.ts
│   │   ├── activities.ts
│   │   └── dashboard.ts
│   ├── store/                     # Zustand global state
│   │   └── auth.store.ts          # user, token, login/logout
│   ├── hooks/                     # React Query hooks por entidad
│   │   ├── useCompanies.ts
│   │   ├── useDeals.ts
│   │   ├── useQuotes.ts
│   │   └── ...
│   ├── components/
│   │   ├── ui/                    # shadcn/ui (auto-generados)
│   │   ├── layout/
│   │   │   ├── AppShell.tsx       # Sidebar + topbar wrapper
│   │   │   ├── Sidebar.tsx
│   │   │   └── Topbar.tsx
│   │   ├── common/
│   │   │   ├── DataTable.tsx      # Tabla reutilizable con paginación
│   │   │   ├── SearchInput.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   └── EmptyState.tsx
│   │   └── domain/
│   │       ├── deals/
│   │       │   ├── PipelineBoard.tsx   # Kanban de deals
│   │       │   ├── DealCard.tsx
│   │       │   └── StageColumn.tsx
│   │       ├── quotes/
│   │       │   ├── QuoteForm.tsx
│   │       │   ├── QuoteItemRow.tsx
│   │       │   └── QuotePreview.tsx
│   │       └── activities/
│   │           └── ActivityFeed.tsx
│   ├── pages/
│   │   ├── auth/
│   │   │   └── LoginPage.tsx
│   │   ├── dashboard/
│   │   │   └── DashboardPage.tsx
│   │   ├── companies/
│   │   │   ├── CompaniesPage.tsx
│   │   │   └── CompanyDetailPage.tsx
│   │   ├── contacts/
│   │   │   └── ContactsPage.tsx
│   │   ├── deals/
│   │   │   ├── DealsPage.tsx          # Vista Kanban
│   │   │   └── DealDetailPage.tsx
│   │   ├── quotes/
│   │   │   ├── QuotesPage.tsx
│   │   │   └── QuoteEditorPage.tsx
│   │   ├── services/
│   │   │   └── ServicesPage.tsx
│   │   └── settings/
│   │       └── SettingsPage.tsx
│   ├── types/                     # TypeScript interfaces
│   │   └── index.ts
│   └── lib/
│       ├── utils.ts               # cn(), formatCurrency(), formatDate()
│       └── validators.ts          # Zod schemas
├── public/
├── .env
├── index.html
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## 3. Rutas de la Aplicación

```typescript
// router.tsx
const routes = [
  { path: "/login",              component: LoginPage,         public: true  },
  { path: "/",                   redirect: "/dashboard"                      },
  { path: "/dashboard",          component: DashboardPage                    },
  { path: "/companies",          component: CompaniesPage                    },
  { path: "/companies/:id",      component: CompanyDetailPage                },
  { path: "/contacts",           component: ContactsPage                     },
  { path: "/deals",              component: DealsPage                        },
  { path: "/deals/:id",          component: DealDetailPage                   },
  { path: "/quotes",             component: QuotesPage                       },
  { path: "/quotes/new",         component: QuoteEditorPage                  },
  { path: "/quotes/:id/edit",    component: QuoteEditorPage                  },
  { path: "/services",           component: ServicesPage,      role: "admin" },
  { path: "/settings",           component: SettingsPage,      role: "admin" },
]
```

---

## 4. Pantallas — Especificación Detallada

---

### SCREEN 01 — Login

**Ruta:** `/login`

**Elementos:**
- Logo + nombre de la app centrado
- Card central con: campo Email, campo Password (toggle visible)
- Botón "Iniciar sesión" (estado loading)
- Mensaje de error inline si credenciales incorrectas
- Sin registro público — solo admin crea usuarios

**Estado:** `{ email, password, loading, error }`

**Flujo:** POST `/auth/login` → guarda token en Zustand + localStorage → redirect `/dashboard`

---

### SCREEN 02 — Dashboard

**Ruta:** `/dashboard`

**Layout:** Grid 4 columnas (KPI cards) + fila inferior de 2 paneles

**Secciones:**
1. **KPI Cards (4):**
   - Pipeline Total (suma estimated_value deals activos)
   - Deals Activos (count sin ganado/perdido)
   - Tasa de Cierre (% últimos 30 días)
   - Cotizaciones Pendientes (status: enviada)

2. **Panel izquierdo — Pipeline por Etapa:**
   - Gráfico de barras horizontal (Recharts)
   - Etapas en Y, valor en X

3. **Panel derecho — Actividades Pendientes:**
   - Lista de próximas 5 actividades con due_date
   - Tipo (icono), asunto, empresa, fecha
   - Botón "Completar" inline

**Queries:** `GET /dashboard/summary`, `GET /dashboard/pipeline`, `GET /dashboard/activities/pending`

---

### SCREEN 03 — Empresas (Lista)

**Ruta:** `/companies`

**Elementos:**
- Header: título + botón "Nueva Empresa"
- Barra de búsqueda (filtra por nombre en tiempo real)
- Filtros: Industry, Source, País
- Tabla con columnas: Nombre, Industria, Ciudad, Contactos, Deals, Fecha

**Acciones por fila:**
- Click → abre CompanyDetailPage
- Menú contextual: Editar, Eliminar

**Modal "Nueva/Editar Empresa":**
- Campos: name*, industry, website, country, city, source, notes
- Validación Zod inline

---

### SCREEN 04 — Empresa (Detalle)

**Ruta:** `/companies/:id`

**Layout:** 2 columnas (70/30)

**Columna izquierda — Tabs:**
1. **Deals:** lista de oportunidades asociadas con badge de etapa
2. **Cotizaciones:** resumen de quotes con status y total
3. **Actividades:** feed cronológico de interacciones

**Columna derecha — Panel Info:**
- Datos de la empresa (editable inline)
- Lista de contactos con botón "Agregar Contacto"
- Card de cada contacto: nombre, cargo, email, teléfono, badge "Principal"

---

### SCREEN 05 — Pipeline (Kanban)

**Ruta:** `/deals`

**Layout:** Tablero Kanban horizontal con 6 columnas (una por etapa)

**Columna por etapa:**
- Header: nombre etapa + count + valor total
- Cards de deal arrastrables (drag & drop)
- Botón "+" para agregar deal directo en esa etapa

**Deal Card:**
- Título del deal
- Nombre empresa (con avatar inicial)
- Valor estimado + probabilidad
- Avatar del vendedor asignado
- Fecha de cierre esperada (color rojo si vencida)

**Acciones:**
- Click en card → DealDetailPage
- Drag entre columnas → PATCH `/deals/:id/stage`
- Botón "Nuevo Deal" en header → modal

**Filtros superiores:** Por vendedor (dropdown), búsqueda por nombre

---

### SCREEN 06 — Deal (Detalle)

**Ruta:** `/deals/:id`

**Layout:** 2 columnas (65/35)

**Columna izquierda:**
1. **Header del Deal:**
   - Título + empresa + propietario
   - Stage selector (stepper visual horizontal)
   - Valor estimado + probabilidad + fecha cierre

2. **Tab Cotizaciones:**
   - Lista de quotes asociadas: número, fecha, status badge, total
   - Botón "Nueva Cotización" → QuoteEditorPage

3. **Tab Actividades:**
   - ActivityFeed: línea de tiempo con tipo, fecha, descripción
   - Botón "Registrar Actividad" → modal rápido

**Columna derecha:**
- Card resumen empresa + contacto
- Notas del deal (editable)
- Historial de cambios de etapa (timestamps)

---

### SCREEN 07 — Editor de Cotización

**Ruta:** `/quotes/new` y `/quotes/:id/edit`

**Layout:** Página full con preview lateral (desktop) o tab en mobile

**Sección izquierda — Formulario:**
1. **Encabezado:**
   - Deal asociado (readonly si viene de deal)
   - Fecha de validez
   - Moneda + tasa de impuesto

2. **Líneas de cotización (QuoteItems):**
   - Tabla editable: descripción, cantidad, precio unitario, total línea
   - Botón "Agregar desde catálogo" → drawer con listado de Services
   - Botón "Agregar línea personalizada"
   - Botón eliminar por fila
   - Totales calculados en tiempo real: subtotal, impuesto, TOTAL

3. **Notas / Términos:** textarea libre

4. **Acciones:**
   - "Guardar borrador"
   - "Enviar cotización" → cambia status a `enviada` + registra sent_at

**Sección derecha — Preview:**
- Vista previa del PDF de la cotización
- Botón "Descargar PDF"

---

### SCREEN 08 — Lista de Cotizaciones

**Ruta:** `/quotes`

**Elementos:**
- Filtros: status, rango de fechas, vendedor
- Tabla: Número, Empresa, Deal, Total, Status, Fecha envío, Vencimiento
- Status badge con colores: borrador(gris), enviada(azul), aceptada(verde), rechazada(rojo), expirada(naranja)
- Acciones: Ver, Editar (si borrador), Descargar PDF, Cambiar status

---

### SCREEN 09 — Catálogo de Servicios

**Ruta:** `/services` (solo admin/vendedor)

**Elementos:**
- Grid de cards o tabla: nombre, descripción, precio base, unidad, estado
- Toggle activo/inactivo por servicio
- Modal para crear/editar servicio
- Búsqueda por nombre

---

### SCREEN 10 — Configuración

**Ruta:** `/settings` (solo admin)

**Tabs:**
1. **Usuarios:**
   - Tabla de usuarios activos (max 10)
   - Botón "Invitar usuario" (si < 10 activos)
   - Cambiar rol, desactivar
   
2. **Preferencias:**
   - Moneda base, tasa de impuesto por defecto
   - Formato de número de cotización
   
3. **Mi Perfil:**
   - Nombre, email, cambio de contraseña

---

## 5. Componentes Clave

### AppShell (Layout principal)
```
┌─────────────────────────────────────────┐
│ [Sidebar 240px]  │  [Content area]       │
│  Logo            │  [Topbar]             │
│  Nav items       │  ─────────────────── │
│  ─────────────   │  <Outlet />           │
│  User avatar     │                       │
└─────────────────────────────────────────┘
```

**Sidebar nav items:**
- Dashboard (icono LayoutDashboard)
- Empresas (Building2)
- Contactos (Users)
- Pipeline (Kanban)
- Cotizaciones (FileText)
- Servicios (Package) — admin/vendedor
- Configuración (Settings) — admin

### StatusBadge
```typescript
const statusColors = {
  prospecto:   "bg-slate-100 text-slate-700",
  calificado:  "bg-blue-100 text-blue-700",
  propuesta:   "bg-purple-100 text-purple-700",
  negociacion: "bg-amber-100 text-amber-700",
  ganado:      "bg-green-100 text-green-700",
  perdido:     "bg-red-100 text-red-700",
  // Quote status
  borrador:    "bg-gray-100 text-gray-600",
  enviada:     "bg-blue-100 text-blue-700",
  aceptada:    "bg-green-100 text-green-700",
  rechazada:   "bg-red-100 text-red-700",
  expirada:    "bg-orange-100 text-orange-700",
}
```

### ActivityFeed
- Línea de tiempo vertical
- Iconos por tipo: 📞 llamada · ✉️ email · 📅 reunión · ✅ tarea · 📝 nota
- Fecha relativa (hace 2 horas, ayer)
- Botón completar para tareas pendientes

---

## 6. Manejo de Estado y API

### Axios Client con JWT Interceptor
```typescript
// api/client.ts
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = "/login"
    }
    return Promise.reject(error)
  }
)
```

### React Query — Patrón de hooks
```typescript
// hooks/useDeals.ts
export function useDeals(filters?: DealFilters) {
  return useQuery({
    queryKey: ["deals", filters],
    queryFn: () => api.get("/deals", { params: filters }).then(r => r.data),
  })
}

export function useUpdateDealStage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: DealStage }) =>
      api.patch(`/deals/${id}/stage`, { stage }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deals"] }),
  })
}
```

---

## 7. Variables de Entorno

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_APP_NAME=CRM PYMES
VITE_DEFAULT_CURRENCY=USD
```

---

## 8. Convenciones UI

- **Colores primarios:** Blue-600 (`#2563EB`) para acciones principales
- **Tipografía:** Inter (Google Fonts) — body 14px, headers 16-24px
- **Modo oscuro:** soportado via `class` strategy de Tailwind (opcional fase 2)
- **Idioma:** español (es) — labels, mensajes de error, placeholders
- **Paginación:** 20 registros por página por defecto
- **Confirmación de eliminación:** siempre mediante `ConfirmDialog` con texto explícito
- **Loading states:** skeletons (no spinners) para listas y tablas
- **Toast notifications:** shadcn/ui Sonner para feedback de acciones

---

*CRM PYMES Servicios — Frontend Spec v1.0 · Bemantis CRM*
