'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { api, getToken, removeToken, setToken, type ApiUser } from '@/lib/api'

interface AuthContextType {
  user: ApiUser | null
  token: string | null
  loading: boolean
  isAuthenticated: boolean
  isStudent: boolean
  isLandlord: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: {
    name: string
    email: string
    password: string
    password_confirmation: string
    role: 'student' | 'landlord'
    phone?: string
    address?: string
  }) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null)
  const [loading, setLoading] = useState(true)

  const token = getToken()

  const isAuthenticated = !!user
  const isStudent = user?.role === 'student'
  const isLandlord = user?.role === 'landlord'
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    if (token) {
      api<{ user: ApiUser }>('/me')
        .then((data) => setUser(data.user))
        .catch(() => {
          removeToken()
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [token])

  const login = async (email: string, password: string) => {
    const data = await api<{ token: string; user: ApiUser }>('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(data.token)
    setUser(data.user)
  }

  const register = async (data: {
    name: string
    email: string
    password: string
    password_confirmation: string
    role: 'student' | 'landlord'
    phone?: string
    address?: string
  }) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'}/register`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Registration failed' }))
      throw new Error(err.message || 'Registration failed')
    }
    const json = await res.json()
    setToken(json.token)
    setUser(json.user)
  }

  const logout = () => {
    removeToken()
    setUser(null)
  }

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    isStudent,
    isLandlord,
    isAdmin,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
