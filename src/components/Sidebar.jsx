import { Link, useLocation, useNavigate } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Wine, 
  Calendar, 
  Settings, 
  LogOut,
  Package,
  Users,
  BarChart3,
  Home,
  ChevronLeft
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { motion } from 'framer-motion'

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { cerrarSesion, usuario } = useAuth()

  const menuSections = [
    {
      title: 'Principal',
      items: [
        { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', color: 'from-blue-500 to-cyan-500' },
        { path: '/admin/estadisticas', icon: BarChart3, label: 'Estadísticas', color: 'from-purple-500 to-pink-500' },
      ]
    },
    {
      title: 'Gestión',
      items: [
        { path: '/admin/vinos', icon: Wine, label: 'Vinos', color: 'from-red-500 to-orange-500' },
        { path: '/admin/reservas', icon: Calendar, label: 'Reservas', color: 'from-green-500 to-emerald-500' },
        { path: '/admin/pedidos', icon: Package, label: 'Pedidos', color: 'from-yellow-500 to-amber-500' },
        { path: '/admin/clientes', icon: Users, label: 'Clientes', color: 'from-indigo-500 to-blue-500' },
      ]
    },
    {
      title: 'Configuración',
      items: [
        { path: '/admin/config', icon: Settings, label: 'Configuración', color: 'from-slate-500 to-gray-500' },
      ]
    }
  ]

  const isActive = (path) => location.pathname === path

  const handleCerrarSesion = async () => {
    await cerrarSesion()
    navigate('/login')
  }

  return (
    <div className="sidebar flex flex-col">
      {/* Logo/Header con efecto glassmorphism */}
      <div className="p-6 border-b border-slate-800">
        <motion.div 
          className="flex items-center gap-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-admin-primary to-admin-secondary blur-lg opacity-50"></div>
            <div className="relative w-12 h-12 bg-gradient-to-br from-admin-primary to-admin-secondary rounded-xl flex items-center justify-center shadow-glow">
              <Wine className="text-white" size={26} />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-xl text-gradient-primary">BodegaApp</h1>
            <p className="text-xs text-slate-400 font-medium">Panel de Administración</p>
          </div>
        </motion.div>
      </div>

      {/* Navigation con animaciones */}
      <nav className="flex-1 p-4 space-y-6 overflow-y-auto scrollbar-admin">
        {menuSections.map((section, sectionIndex) => (
          <motion.div 
            key={section.title}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: sectionIndex * 0.1 }}
          >
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 px-4">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const active = isActive(item.path)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative overflow-hidden ${
                      active
                        ? 'bg-gradient-to-r from-admin-primary/20 to-admin-secondary/20 text-white shadow-lg'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    {/* Efecto de borde animado cuando está activo */}
                    {active && (
                      <motion.div
                        className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-admin-primary to-admin-secondary rounded-r"
                        layoutId="activeIndicator"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                    
                    {/* Icono con gradiente */}
                    <div className={`relative ${active ? 'scale-110' : 'group-hover:scale-110'} transition-transform duration-200`}>
                      {active ? (
                        <div className={`absolute inset-0 bg-gradient-to-r ${item.color} blur-md opacity-60`}></div>
                      ) : null}
                      <item.icon size={20} className={active ? `relative bg-gradient-to-r ${item.color} bg-clip-text text-transparent` : ''} />
                    </div>
                    
                    <span className="font-medium relative">
                      {item.label}
                    </span>

                    {/* Efecto de brillo al hover */}
                    <div className={`absolute inset-0 bg-gradient-to-r ${item.color} opacity-0 group-hover:opacity-5 transition-opacity duration-200 rounded-xl`}></div>
                  </Link>
                )
              })}
            </div>
          </motion.div>
        ))}
      </nav>

      {/* User Info con glassmorphism */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-admin-accent to-admin-secondary blur-md opacity-50"></div>
              <div className="relative w-10 h-10 bg-gradient-to-br from-admin-accent to-admin-secondary rounded-full flex items-center justify-center text-white font-bold shadow-glow">
                {usuario?.email?.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">Administrador</p>
              <p className="text-xs text-slate-400 truncate">{usuario?.email}</p>
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <Link
          to="/"
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-admin-primary rounded-xl transition-all duration-200 text-slate-300 hover:text-white"
        >
          <Home size={16} />
          Ver Tienda
        </Link>

        <button
          onClick={handleCerrarSesion}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm bg-admin-danger/10 hover:bg-admin-danger border border-admin-danger/30 hover:border-admin-danger rounded-xl transition-all duration-200 text-admin-danger hover:text-white"
        >
          <LogOut size={16} />
          Cerrar Sesión
        </button>
      </div>
    </div>
  )
}

export default Sidebar
