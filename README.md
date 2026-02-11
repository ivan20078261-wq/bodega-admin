# 🎯 BodegaApp - Panel de Administración

Panel de administración moderno y elegante para gestionar tu bodega de vinos.

## ✨ Características

- 📊 **Dashboard en tiempo real** con estadísticas y gráficos
- 🍷 **Gestión de vinos** con imágenes y stock
- 📅 **Gestión de reservas** con estados y filtros
- 📦 **Gestión de pedidos** y seguimiento
- 👥 **Gestión de clientes** y perfiles
- ⚙️ **Configuración** personalizable de la bodega
- 🎨 **Diseño moderno** con gradientes y animaciones
- 📱 **Responsive** para usar desde móvil

## 🚀 Instalación

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
```

Editar `.env` con las **MISMAS** credenciales de Supabase que la app principal:
```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon
```

### 3. Ejecutar
```bash
npm run dev
```

La app se abrirá en **http://localhost:3001**

## 🔐 Login

**Credenciales de administrador:**
- Email: `admin@bodega.com`
- Password: `admin123`

## 🎨 Paleta de Colores

El panel usa una paleta moderna y profesional:
- **Primary**: Índigo (#6366f1)
- **Secondary**: Púrpura (#8b5cf6)
- **Accent**: Rosa (#ec4899)
- **Success**: Esmeralda (#10b981)
- **Warning**: Ámbar (#f59e0b)
- **Danger**: Rojo (#ef4444)

## 📱 Puerto

Esta app corre en el **puerto 3001** para no interferir con la app principal (puerto 3000).

Puedes ejecutar ambas apps al mismo tiempo:
- **Tienda**: http://localhost:3000
- **Admin**: http://localhost:3001

## 🔗 Conexión con la App Principal

Ambas aplicaciones se conectan a la **misma base de datos** de Supabase:
- Comparten usuarios, vinos, reservas, pedidos, etc.
- Los cambios en admin se reflejan inmediatamente en la tienda
- Autenticación compartida

## 📦 Build de Producción

```bash
npm run build
```

## 🚀 Deploy

Puedes deployar esta app por separado en:
- **Vercel** (recomendado)
- **Netlify**
- **Railway**

O en el mismo servidor que la app principal, pero en un subdominio:
- Tienda: `https://bodega.com`
- Admin: `https://admin.bodega.com`

## 🛡️ Seguridad

- Solo usuarios con `es_admin = true` pueden acceder
- Autenticación requerida en todas las rutas
- Row Level Security en Supabase

## 📝 Próximas Funcionalidades

- [ ] Gestión completa de vinos con CRUD
- [ ] Gestión de reservas con calendario
- [ ] Gestión de pedidos con estados
- [ ] Reportes exportables (PDF/Excel)
- [ ] Notificaciones en tiempo real
- [ ] Chat con clientes
- [ ] Análisis avanzado de ventas

---

**Desarrollado con ❤️ para bodegas profesionales**
# bodega-admin
