// Augment nuxt-auth-utils session shape
declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    name?: string | null
    role: 'ADMIN' | 'AGENT' | 'VIEWER'
  }
  interface UserSession {
    user: User
  }
}

export {}
