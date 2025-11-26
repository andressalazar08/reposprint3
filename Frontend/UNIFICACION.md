# Guía de Unificación de Frontends - FleetGuard360

## 📋 Resumen de la Unificación

Se ha creado **frontend-def** que unifica las funcionalidades de dos proyectos:

### Origen de las Funcionalidades

#### Del Proyecto "Fabrica-main" (Next.js)
✅ **Monitoreo en tiempo real** (`/monitoring`)
- Mapa interactivo con ubicación en tiempo real de vehículos
- Dashboard con estadísticas en tiempo real
- Filtros por estado de vehículo
- Actualización automática cada 30 segundos

✅ **Historial de ubicaciones** (`/history`)
- Consulta histórica con filtros por fecha y vehículo
- Visualización en mapa de rutas
- Tabla con historial detallado
- Exportación de datos

✅ **Alertas** (`/alerts`)
- Dashboard de alertas de velocidad
- Alertas de geofencing
- Sistema de severidad (crítico, alto, medio, bajo)
- Filtros y búsqueda

#### Del Proyecto "frontend" (Vite + React)
✅ **Gestión de Flota** (`/fleet`)
- CRUD completo de vehículos (admin)
- Visualización solo lectura (operador)
- Validación de placas formato colombiano (ABC-123)
- Estados: activo, inactivo, mantenimiento

✅ **Reportes** (`/reports`)
- Estadísticas de eficiencia de flota
- Métricas de viajes completados
- Análisis de rendimiento
- Reportes por categoría

✅ **Configuración** (`/settings`)
- Perfil de usuario
- Notificaciones
- Seguridad (cambio de contraseña)
- Configuración del sistema

## 🎯 Funcionalidades por Rol

### Para Administrador (admin)
```
✅ Gestión de Flota     → CRUD completo de vehículos
✅ Monitoreo             → Ver ubicación en tiempo real
✅ Historial             → Consultar rutas históricas
✅ Alertas               → Gestionar alertas del sistema
✅ Reportes              → Ver estadísticas y análisis
✅ Configuración         → Ajustar preferencias del sistema
```

### Para Operador (operator)
```
✅ Gestión de Flota     → Solo visualización (sin editar)
✅ Monitoreo             → Ver ubicación en tiempo real
✅ Historial             → Consultar rutas históricas
✅ Alertas               → Ver alertas del sistema
❌ Reportes              → No disponible
❌ Configuración         → No disponible
```

## 🏗️ Estructura del Frontend Unificado

```
frontend-def/
│
├── 📱 Componentes de Fabrica-main
│   ├── /monitoring/              # Monitoreo en tiempo real
│   ├── /history/                 # Historial de ubicaciones
│   ├── /alerts/                  # Sistema de alertas
│   └── components/
│       ├── RealTimeMonitoring/   # Componentes de monitoreo
│       └── LocationHistory/      # Componentes de historial
│
├── 📦 Componentes de frontend (Vite)
│   ├── /fleet/                   # Gestión de flota
│   ├── /reports/                 # Reportes
│   ├── /settings/                # Configuración
│   └── components/
│       ├── VehicleTable.tsx      # Tabla de vehículos
│       ├── VehicleForm.tsx       # Formulario CRUD
│       └── ConfirmDialog.tsx     # Diálogos de confirmación
│
└── 🔧 Componentes Compartidos
    ├── NavBar.tsx                # Navegación superior
    ├── SideBar.tsx               # Menú lateral unificado
    └── ui/                       # Componentes shadcn/ui
```

## 🚀 Pasos para Ejecutar

### 1. Instalar dependencias
```bash
cd frontend-def
npm install
```

### 2. Configurar variables de entorno
Ya está creado `.env.local`:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/frontend
NODE_ENV=development
```

### 3. Ejecutar el frontend
```bash
npm run dev
```

La aplicación estará en: `http://localhost:3000`

### 4. Ejecutar el backend (en paralelo)
En otra terminal:
```bash
cd Backend
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=test
```

El backend estará en: `http://localhost:8080`

## 🔗 Integración Backend

El frontend-def está configurado para conectarse al backend en:
- **Base URL**: `http://localhost:8080/api/frontend`

### Endpoints utilizados:

#### Autenticación
- `POST /auth/login` - Iniciar sesión
- `POST /auth/logout` - Cerrar sesión  
- `GET /auth/me` - Usuario actual

#### Vehículos (Fleet)
- `GET /vehicles` - Listar vehículos
- `POST /vehicles` - Crear vehículo
- `PUT /vehicles/{id}` - Actualizar vehículo
- `DELETE /vehicles/{id}` - Eliminar vehículo

#### Tracking (Monitoring, History, Alerts)
- `GET /tracking/vehicles` - Ubicaciones en tiempo real
- `GET /tracking/history` - Historial de ubicaciones
- `GET /tracking/alerts` - Alertas del sistema
- `GET /tracking/stats` - Estadísticas

## 🎨 Personalización Aplicada

### Tema Oscuro Consistente
- Todos los componentes usan el mismo esquema de colores
- Fondo: `bg-gray-950`, `bg-gray-900`
- Texto: `text-white`, `text-gray-400`
- Bordes: `border-gray-800`, `border-gray-700`

### Navegación Unificada
El `SideBar.tsx` ahora incluye todas las rutas:

```tsx
const navigation = [
  { name: 'Gestión de Flota', href: '/fleet', icon: Truck, roles: ['admin', 'operator'] },
  { name: 'Monitoreo en tiempo real', href: '/monitoring', icon: Radio, roles: ['admin', 'operator'] },
  { name: 'Historial de ubicaciones', href: '/history', icon: History, roles: ['admin', 'operator'] },
  { name: 'Alertas', href: '/alerts', icon: AlertTriangle, roles: ['admin', 'operator'] },
  { name: 'Reportes', href: '/reports', icon: BarChart3, roles: ['admin'] },
  { name: 'Configuración', href: '/settings', icon: Settings, roles: ['admin'] },
];
```

## ✅ Cambios Realizados

### Archivos Copiados de Fabrica-main:
- ✅ `/app/monitoring/` - Monitoreo completo
- ✅ `/app/history/` - Historial completo
- ✅ `/app/alerts/` - Alertas completas
- ✅ `/components/RealTimeMonitoring/` - Componentes de monitoreo
- ✅ `/components/LocationHistory/` - Componentes de historial
- ✅ `/lib/api/tracking.ts` - API de tracking
- ✅ `/lib/models/tracking.ts` - Modelos de tracking

### Archivos Copiados de frontend (Vite):
- ✅ `/components/VehicleTable.tsx` - Tabla de vehículos
- ✅ `/components/VehicleForm.tsx` - Formulario CRUD
- ✅ `/components/ConfirmDialog.tsx` - Diálogos de confirmación
- ✅ `/lib/contexts/VehicleContext.tsx` - Contexto de vehículos

### Archivos Creados Nuevos:
- ✅ `/app/reports/page.tsx` - Página de reportes adaptada a Next.js
- ✅ `/app/settings/page.tsx` - Página de configuración adaptada a Next.js
- ✅ `README.md` - Documentación completa
- ✅ `.env.local` - Variables de entorno

### Archivos Modificados:
- ✅ `components/SideBar.tsx` - Habilitadas opciones de Reportes y Configuración
- ✅ `package.json` - Actualizado nombre y versión

## 🔐 Credenciales de Acceso

### Usuario Administrador
```
Usuario: admin
Contraseña: admin123
Rol: administrador
Acceso: Todas las funcionalidades
```

### Usuario Operador
```
Usuario: operator
Contraseña: operator123
Rol: operador
Acceso: Fleet (solo lectura), Monitoreo, Historial, Alertas
```

## 📱 Características Responsive

- ✅ Sidebar convertido en drawer en móviles
- ✅ Tablas con scroll horizontal
- ✅ Mapas adaptados a diferentes tamaños
- ✅ Cards responsivas con grid adaptativo
- ✅ Formularios optimizados para móvil

## 🐛 Troubleshooting

### Si hay errores de compilación:
```bash
cd frontend-def
rm -rf .next node_modules
npm install
npm run dev
```

### Si el backend no responde:
1. Verificar que el backend esté corriendo en `http://localhost:8080`
2. Verificar CORS en `SecurityConfig.java`
3. Revisar logs del backend

### Si hay errores de tipos TypeScript:
```bash
npm run lint
```

## 📊 Comparación de Proyectos

| Funcionalidad | Fabrica-main | frontend (Vite) | frontend-def |
|--------------|-------------|-----------------|--------------|
| Monitoreo | ✅ | ❌ | ✅ |
| Historial | ✅ | ❌ | ✅ |
| Alertas | ✅ | ❌ | ✅ |
| Gestión Flota | ✅ (básico) | ✅ (completo) | ✅ (completo) |
| Reportes | ❌ | ✅ | ✅ |
| Configuración | ❌ | ✅ | ✅ |
| **Tecnología** | Next.js 13 | Vite + React | Next.js 13 |

## 🎉 Resultado Final

El **frontend-def** es un frontend **completo y unificado** que combina:
- Las funcionalidades avanzadas de tracking de Fabrica-main
- La gestión completa de flota del frontend Vite
- Una interfaz consistente con Next.js 13
- Navegación unificada con permisos por rol
- Todas las funcionalidades requeridas para administradores

## 📝 Próximos Pasos

Para continuar desarrollando:

1. **Probar todas las funcionalidades** con el backend corriendo
2. **Verificar la integración** de cada endpoint
3. **Ajustar estilos** si es necesario para mayor consistencia
4. **Agregar pruebas** unitarias y de integración
5. **Optimizar rendimiento** con lazy loading si es necesario

¡El frontend unificado está listo para usar! 🚀
