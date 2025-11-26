# FleetGuard360 - Frontend Unificado

Sistema de gestión de flotas vehiculares con funcionalidades completas para administradores y operadores.

## 🎯 Descripción

Este frontend unifica las funcionalidades de dos proyectos anteriores:
- **Fabrica-main**: Monitoreo en tiempo real, Historial de ubicaciones y Alertas
- **frontend**: Gestión de flota, Reportes y Configuración

## 🚀 Tecnologías

- **Framework**: Next.js 13.5 (App Router)
- **Lenguaje**: TypeScript 5.2
- **UI**: shadcn/ui + TailwindCSS + Radix UI
- **Formularios**: React Hook Form + Zod
- **Gráficos**: Recharts
- **Iconos**: Lucide React
- **Notificaciones**: Sonner

## 📁 Estructura del Proyecto

```
frontend-def/
├── app/
│   ├── (auth)/
│   │   └── login/          # Página de autenticación
│   ├── (errors)/
│   │   └── forbidden/      # Página 403
│   ├── fleet/              # ✅ Gestión de Flota (CRUD vehículos)
│   ├── monitoring/         # ✅ Monitoreo en tiempo real
│   ├── history/            # ✅ Historial de ubicaciones
│   ├── alerts/             # ✅ Sistema de alertas
│   ├── reports/            # ✅ Reportes y estadísticas
│   ├── settings/           # ✅ Configuración del sistema
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── ui/                 # Componentes shadcn/ui
│   ├── LocationHistory/    # Componentes de historial de ubicaciones
│   ├── RealTimeMonitoring/ # Componentes de monitoreo en tiempo real
│   ├── NavBar.tsx          # Barra de navegación
│   ├── SideBar.tsx         # Menú lateral
│   ├── VehicleTable.tsx    # Tabla de vehículos
│   ├── VehicleForm.tsx     # Formulario CRUD vehículos
│   ├── ConfirmDialog.tsx   # Modal de confirmación
│   ├── RoleGuard.tsx       # Control de permisos
│   └── EmptyState.tsx      # Estados vacíos
├── lib/
│   ├── api/
│   │   ├── auth.ts         # API de autenticación
│   │   ├── vehicles.ts     # API de vehículos
│   │   └── tracking.ts     # API de tracking y alertas
│   ├── auth/
│   │   └── context.tsx     # Contexto de autenticación
│   ├── contexts/
│   │   └── VehicleContext.tsx  # Contexto de vehículos
│   ├── models/
│   │   ├── vehicle.ts      # Tipos de vehículos
│   │   └── tracking.ts     # Tipos de tracking
│   └── utils.ts            # Utilidades
├── hooks/
│   ├── use-mobile.tsx      # Hook para detectar móvil
│   └── use-toast.ts        # Hook para toasts
└── public/
```

## 🔑 Funcionalidades por Rol

### Administrador (admin)
- ✅ **Gestión de Flota**: CRUD completo de vehículos
- ✅ **Monitoreo en tiempo real**: Mapa con ubicación de vehículos
- ✅ **Historial de ubicaciones**: Consulta histórica con filtros
- ✅ **Alertas**: Dashboard de alertas de velocidad y geofencing
- ✅ **Reportes**: Estadísticas y análisis de la flota
- ✅ **Configuración**: Ajustes del sistema y perfil

### Operador (operator)
- ✅ **Gestión de Flota**: Solo lectura de vehículos
- ✅ **Monitoreo en tiempo real**: Visualización del mapa
- ✅ **Historial de ubicaciones**: Consulta histórica
- ✅ **Alertas**: Visualización de alertas

## 🛠️ Instalación y Ejecución

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
Crea un archivo `.env.local` en la raíz:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/frontend
```

### 3. Ejecutar en desarrollo
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

### 4. Build para producción
```bash
npm run build
npm start
```

## 🔗 Conexión con Backend

El frontend se conecta al backend Spring Boot mediante:

### Endpoints de Autenticación
- `POST /api/frontend/auth/login` - Inicio de sesión
- `POST /api/frontend/auth/logout` - Cierre de sesión
- `GET /api/frontend/auth/me` - Usuario actual

### Endpoints de Vehículos
- `GET /api/frontend/vehicles` - Listar vehículos
- `GET /api/frontend/vehicles/{id}` - Obtener vehículo
- `POST /api/frontend/vehicles` - Crear vehículo
- `PUT /api/frontend/vehicles/{id}` - Actualizar vehículo
- `DELETE /api/frontend/vehicles/{id}` - Eliminar vehículo

### Endpoints de Tracking
- `GET /api/frontend/tracking/vehicles` - Tracking en tiempo real
- `GET /api/frontend/tracking/history` - Historial de ubicaciones
- `GET /api/frontend/tracking/alerts` - Alertas
- `GET /api/frontend/tracking/stats` - Estadísticas

## 🎨 Tema y Diseño

El sistema utiliza un tema oscuro (dark mode) con:
- **Color primario**: Azul (#3B82F6)
- **Fondo**: Gris oscuro (#030712, #111827)
- **Texto**: Blanco y grises claros
- **Acciones**: Verde para éxito, Rojo para eliminar, Amarillo para advertencias

## 📱 Responsive Design

El sistema es completamente responsive con:
- **Mobile First**: Optimizado para dispositivos móviles
- **Breakpoints**: sm, md, lg, xl
- **Sidebar**: Drawer en móvil, fijo en desktop
- **Tablas**: Scroll horizontal en móvil
- **Mapas**: Adaptados a diferentes tamaños de pantalla

## 🔒 Seguridad

- Autenticación mediante sesión HTTP
- Protección de rutas según rol
- Validación de formularios con Zod
- Sanitización de inputs
- CORS configurado en backend

## 📝 Usuarios de Prueba

### Administrador
- **Usuario**: `admin`
- **Contraseña**: `admin123`
- **Acceso**: Todas las funcionalidades

### Operador
- **Usuario**: `operator`
- **Contraseña**: `operator123`
- **Acceso**: Solo lectura en flota, monitoreo, historial y alertas

## 🚧 Desarrollo

### Agregar nuevas funcionalidades

1. Crear página en `app/[nombre]/page.tsx`
2. Agregar ruta en `components/SideBar.tsx`
3. Crear componentes necesarios en `components/`
4. Agregar servicios API en `lib/api/`
5. Actualizar tipos en `lib/models/`

### Componentes Reutilizables

Todos los componentes de UI están en `components/ui/` siguiendo el patrón de shadcn/ui.

## 📦 Dependencias Principales

- `next@13.5.1` - Framework React
- `react@18.2.0` - Biblioteca UI
- `typescript@5.2.2` - Tipado estático
- `tailwindcss@3.3.3` - Estilos
- `@radix-ui/*` - Componentes accesibles
- `react-hook-form@^7.53.0` - Manejo de formularios
- `zod@^3.23.8` - Validación de esquemas
- `recharts@^2.12.7` - Gráficos
- `lucide-react@^0.446.0` - Iconos
- `sonner@^1.5.0` - Notificaciones

## 🐛 Troubleshooting

### Error de compilación
```bash
rm -rf .next node_modules
npm install
npm run dev
```

### Errores de tipos
```bash
npm run lint
```

### Backend no responde
Verificar que el backend esté corriendo en `http://localhost:8080`

## 📄 Licencia

Proyecto académico - Universidad de Antioquia
Arquitectura de Software 2025-2
