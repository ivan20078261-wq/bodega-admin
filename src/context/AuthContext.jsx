import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../config/supabase'
import toast from 'react-hot-toast'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [esAdmin, setEsAdmin] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUsuario(session?.user ?? null)
      if (session?.user) {
        verificarAdmin(session.user.id)
      }
      setCargando(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUsuario(session?.user ?? null)
        if (session?.user) {
          await verificarAdmin(session.user.id)
        } else {
          setEsAdmin(false)
        }
        setCargando(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const verificarAdmin = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('perfiles')
        .select('es_admin')
        .eq('id', userId)
        .single()

      if (!error && data) {
        setEsAdmin(data.es_admin || false)
        if (!data.es_admin) {
          toast.error('No tienes permisos de administrador')
        }
      }
    } catch (error) {
      console.error('Error verificando admin:', error)
    }
  }

  const iniciarSesion = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      // Verificar que sea admin
      const { data: perfil } = await supabase
        .from('perfiles')
        .select('es_admin')
        .eq('id', data.user.id)
        .single()

      if (!perfil?.es_admin) {
        await supabase.auth.signOut()
        throw new Error('No tienes permisos de administrador')
      }

      toast.success('¡Bienvenido!')
      return { data, error: null }
    } catch (error) {
      toast.error(error.message || 'Error al iniciar sesión')
      return { data: null, error }
    }
  }

  const cerrarSesion = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      toast.success('Sesión cerrada')
      setEsAdmin(false)
    } catch (error) {
      toast.error('Error al cerrar sesión')
    }
  }

  const value = {
    usuario,
    esAdmin,
    cargando,
    iniciarSesion,
    cerrarSesion
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
