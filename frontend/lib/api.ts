const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('lf_token')
}

export function setToken(token: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem('lf_token', token)
}

export function removeToken(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem('lf_token')
}

export type ApiUser = {
  id: number
  name: string
  email: string
  role: 'student' | 'admin'
  phone?: string | null
  student_id?: string | null
}

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getToken()
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(Object.fromEntries(Object.entries(init.headers || {}).map(([k, v]) => [k, String(v)]))),
  }
  if (token) headers.Authorization = `Bearer ${token}`

  const url = path.startsWith('http') ? path : `${BASE_URL}${path.startsWith('/') ? path : '/' + path}`

  return fetch(url, { ...init, headers })
}

export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await request(path, init)
  if (res.status === 401) {
    removeToken()
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
    throw new Error('Unauthorized')
  }
  if (!res.ok) {
    let errorMessage = `Request failed (${res.status})`
    try {
      const errorData = await res.json()
      errorMessage = errorData.message || errorData.errors?.join(', ') || errorMessage
    } catch {
      // Use fallback message
    }
    throw new Error(errorMessage)
  }
  if (res.status === 204) return null as unknown as T
  return res.json()
}

export { BASE_URL }
