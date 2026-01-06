import { create } from 'zustand'

const TOKEN_KEY = 'mini-chat.token'

export type AuthState = {
  token: string | null
  setToken: (token: string | null) => void
  logout: () => void
}

function loadToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function saveToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: loadToken(),
  setToken: (token) => {
    saveToken(token)
    set({ token })
  },
  logout: () => {
    saveToken(null)
    set({ token: null })
  },
}))
