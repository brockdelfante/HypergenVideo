import { NextRequest } from 'next/server'

const SECRET = process.env.INTERNAL_SECRET ?? 'dev-secret'
export const AUTH_COOKIE = 'hv_auth'

export function isAuthenticated(req: NextRequest): boolean {
  const cookie = req.cookies.get(AUTH_COOKIE)?.value
  const header = req.headers.get('x-internal-secret')
  return cookie === SECRET || header === SECRET
}

export function validateSecret(secret: string): boolean {
  return secret === SECRET
}
