import { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Wine, 
  Calendar,
  Package,
  ArrowUp,
  ArrowDown,
  Clock,
  CheckCircle
} from 'lucide-react'
import { supabase } from '../config/supabase'
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { motion } from 'framer-motion'
import { format, subDays, startOfDay } from 'date-fns'
import { es } from 'date-fns/locale'

const Dashboard = () => {
  const [stats, setStats] = useState({
    ventasHoy: 0,
    reservasHoy: 0,
    clientesNuevos: 0,
    vinosStock: 0,
    ventasMes: 0,
    reservasPendientes: 0
  })
  const [ventasSemanales, setVentasSemanales] = useState([])
  const [vinosPorTipo, setVinosPorTipo] = useState([])
  const [reservasRecientes, setReservasRecientes] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarDatos()
    // Actualizar cada 30 segundos
    const interval = setInterval(cargarDatos, 30000)
    return () => clearInterval(interval)
  }, [])

  const cargarDatos = async () => {
    try {
      const hoy = startOfDay(new Date())
      
      // Estadísticas de hoy
      const { count: ventasHoy } = await supabase
        .from('pedidos')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', hoy.toISOString())

      const { count: reservasHoy } = await supabase
        .from('reservas')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', hoy.toISOString())

      const { count: clientesNuevos } = await supabase
        .from('perfiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', hoy.toISOString())

      const { count: vinosStock } = await supabase
        .from('vinos')
        .select('*', { count: 'exact', head: true })
        .gt('stock', 0)

      const { count: reservasPendientes } = await supabase
        .from('reservas')
        .select('*', { count: 'exact', head: true })
        .eq('estado', 'pendiente')

      // Ventas del mes
      const inicioMes = new Date()
      inicioMes.setDate(1)
      inicioMes.setHours(0, 0, 0, 0)

      const { data: pedidosMes } = await supabase
        .from('pedidos')
        .select('total')
        .gte('created_at', inicioMes.toISOString())

      const ventasMes = pedidosMes?.reduce((sum, p) => sum + Number(p.total), 0) || 0

      // Ventas semanales (últimos 7 días)
      const ventasPorDia = []
      for (let i = 6; i >= 0; i--) {
        const dia = subDays(new Date(), i)
        const inicioDia = startOfDay(dia)
        const finDia = new Date(inicioDia)
        finDia.setHours(23, 59, 59, 999)

        const { data } = await supabase
          .from('pedidos')
          .select('total')
          .gte('created_at', inicioDia.toISOString())
          .lte('created_at', finDia.toISOString())

        const total = data?.reduce((sum, p) => sum + Number(p.total), 0) || 0
        
        ventasPorDia.push({
          dia: format(dia, 'EEE', { locale: es }),
          ventas: total
        })
      }

      // Vinos por tipo
      const { data: vinos } = await supabase
        .from('vinos')
        .select('tipo')
        .eq('visible', true)

      const tipoCount = {}
      vinos?.forEach(v => {
        tipoCount[v.tipo] = (tipoCount[v.tipo] || 0) + 1
      })

      const vinosTipo = Object.entries(tipoCount).map(([tipo, cantidad]) => ({
        tipo: tipo.charAt(0).toUpperCase() + tipo.slice(1),
        cantidad
      }))

      // Reservas recientes
      const { data: reservas } = await supabase
        .from('reservas')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)

      setStats({
        ventasHoy: ventasHoy || 0,
        reservasHoy: reservasHoy || 0,
        clientesNuevos: clientesNuevos || 0,
        vinosStock: vinosStock || 0,
        ventasMes,
        reservasPendientes: reservasPendientes || 0
      })

      setVentasSemanales(ventasPorDia)
      setVinosPorTipo(vinosTipo)
      setReservasRecientes(reservas || [])
      
      setCargando(false)
    } catch (error) {
      console.error('Error cargando datos:', error)
      setCargando(false)
    }
  }

  const formatoPrecio = (precio) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(precio)
  }

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981']

  const StatCard = ({ icon: Icon, title, value, change, positive, color, loading }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="card-admin p-6 relative overflow-hidden group"
    >
      {/* Fondo con gradiente animado */}
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${color} shadow-lg`}>
            <Icon className="text-white" size={24} />
          </div>
          {change !== undefined && (
            <div className={`flex items-center gap-1 text-sm font-semibold ${positive ? 'text-admin-success' : 'text-admin-danger'}`}>
              {positive ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
              {change}%
            </div>
          )}
        </div>
        
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        {loading ? (
          <div className="h-8 w-32 skeleton-admin"></div>
        ) : (
          <motion.p 
            className="text-3xl font-bold text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            key={value}
          >
            {value}
          </motion.p>
        )}
      </div>

      {/* Efecto de brillo */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-2xl"></div>
    </motion.div>
  )

  const getEstadoBadge = (estado) => {
    const badges = {
      pendiente: { class: 'badge-warning', icon: Clock },
      confirmada: { class: 'badge-info', icon: CheckCircle },
      completada: { class: 'badge-success', icon: CheckCircle },
      cancelada: { class: 'badge-danger', icon: null }
    }
    return badges[estado] || badges.pendiente
  }

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="loading-gradient w-16 h-16 rounded-full mx-auto mb-4"></div>
          <p className="text-slate-400">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title mb-2">Dashboard</h1>
          <p className="text-slate-400">Bienvenido al panel de administración</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-400">Última actualización</p>
          <p className="text-white font-semibold">{format(new Date(), 'HH:mm:ss')}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={DollarSign}
          title="Ventas del Mes"
          value={formatoPrecio(stats.ventasMes)}
          change={12.5}
          positive={true}
          color="from-green-500 to-emerald-500"
        />
        <StatCard
          icon={Calendar}
          title="Reservas Pendientes"
          value={stats.reservasPendientes}
          color="from-blue-500 to-cyan-500"
        />
        <StatCard
          icon={Users}
          title="Clientes Nuevos Hoy"
          value={stats.clientesNuevos}
          change={8.2}
          positive={true}
          color="from-purple-500 to-pink-500"
        />
        <StatCard
          icon={Wine}
          title="Vinos en Stock"
          value={stats.vinosStock}
          color="from-red-500 to-orange-500"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ventas Semanales */}
        <motion.div 
          className="card-admin p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="text-admin-primary" size={24} />
            Ventas Últimos 7 Días
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={ventasSemanales}>
              <defs>
                <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="dia" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155',
                  borderRadius: '8px'
                }}
                formatter={(value) => formatoPrecio(value)}
              />
              <Line 
                type="monotone" 
                dataKey="ventas" 
                stroke="#6366f1" 
                strokeWidth={3}
                fill="url(#colorVentas)"
                dot={{ fill: '#6366f1', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Vinos por Tipo */}
        <motion.div 
          className="card-admin p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Package className="text-admin-secondary" size={24} />
            Distribución de Vinos
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={vinosPorTipo}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ tipo, cantidad }) => `${tipo}: ${cantidad}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="cantidad"
              >
                {vinosPorTipo.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155',
                  borderRadius: '8px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Reservas Recientes */}
      <motion.div 
        className="card-admin p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Calendar className="text-admin-accent" size={24} />
          Últimas Reservas
        </h3>
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead>
              <tr>
                <th>Código</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Experiencia</th>
                <th>Personas</th>
                <th>Estado</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {reservasRecientes.map((reserva) => {
                const { class: badgeClass, icon: BadgeIcon } = getEstadoBadge(reserva.estado)
                return (
                  <tr key={reserva.id}>
                    <td className="font-mono text-admin-primary">{reserva.codigo}</td>
                    <td>{reserva.nombre}</td>
                    <td>{format(new Date(reserva.fecha), 'dd/MM/yyyy')}</td>
                    <td className="capitalize">{reserva.experiencia}</td>
                    <td>{reserva.cantidad_personas}</td>
                    <td>
                      <span className={`badge-admin ${badgeClass} flex items-center gap-1 w-fit`}>
                        {BadgeIcon && <BadgeIcon size={12} />}
                        {reserva.estado}
                      </span>
                    </td>
                    <td className="font-bold">{formatoPrecio(reserva.precio_total)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}

export default Dashboard
