import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

// Páginas
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

// Componentes
import Sidebar from './components/Sidebar'

// Componente de protección de rutas
const ProtectedRoute = ({ children }) => {
  const { usuario, esAdmin, cargando } = useAuth()

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading-gradient w-16 h-16 rounded-full mx-auto mb-4"></div>
          <p className="text-slate-400">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!usuario || !esAdmin) {
    return <Navigate to="/login" replace />
  }

  return children
}

// Layout con sidebar
const AdminLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-0 lg:ml-72 min-h-screen">
        {children}
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Ruta pública de login */}
          <Route path="/login" element={<Login />} />

          {/* Rutas protegidas con layout */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Routes>
                    <Route index element={<Dashboard />} />
                    {/* Aquí irán las otras rutas del admin */}
                    <Route path="estadisticas" element={<div className="p-6"><h1 className="section-title">Estadísticas (Próximamente)</h1></div>} />
                    <Route path="vinos" element={<div className="p-6"><h1 className="section-title">Gestión de Vinos (Próximamente)</h1></div>} />
                    <Route path="reservas" element={<div className="p-6"><h1 className="section-title">Reservas (Próximamente)</h1></div>} />
                    <Route path="pedidos" element={<div className="p-6"><h1 className="section-title">Pedidos (Próximamente)</h1></div>} />
                    <Route path="clientes" element={<div className="p-6"><h1 className="section-title">Clientes (Próximamente)</h1></div>} />
                    <Route path="config" element={<div className="p-6"><h1 className="section-title">Configuración (Próximamente)</h1></div>} />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          {/* Redirección por defecto */}
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>

        {/* Toast notifications con tema oscuro */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              border: '1px solid #334155',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
