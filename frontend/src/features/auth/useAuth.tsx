import { createContext, useContext, useState, type ReactNode } from 'react'

type Auth = {
  user: string | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(null)

  // PROVISIONAL: mock login until the real auth API contract is shared
  const login = async (email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 600))
    if (email && password.length >= 6) {
      setUser(email)
      return true
    }
    return false
  }

  return (
    <AuthContext.Provider value={{ user, login, logout: () => setUser(null) }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}