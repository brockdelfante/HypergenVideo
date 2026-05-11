import { describe, it, expect, vi } from 'vitest'
import { isAuthenticated, validateSecret, AUTH_COOKIE } from './auth'
import { NextRequest } from 'next/server'

describe('auth', () => {
  const SECRET = 'dev-secret' // Default in auth.ts if INTERNAL_SECRET is not set

  describe('validateSecret', () => {
    it('should return true for correct secret', () => {
      expect(validateSecret(SECRET)).toBe(true)
    })

    it('should return false for incorrect secret', () => {
      expect(validateSecret('wrong')).toBe(false)
    })
  })

  describe('isAuthenticated', () => {
    it('should return true if cookie matches secret', () => {
      const req = {
        cookies: {
          get: (name: string) => name === AUTH_COOKIE ? { value: SECRET } : undefined
        },
        headers: {
          get: () => null
        }
      } as unknown as NextRequest

      expect(isAuthenticated(req)).toBe(true)
    })

    it('should return true if header matches secret', () => {
      const req = {
        cookies: {
          get: () => undefined
        },
        headers: {
          get: (name: string) => name === 'x-internal-secret' ? SECRET : null
        }
      } as unknown as NextRequest

      expect(isAuthenticated(req)).toBe(true)
    })

    it('should return false if neither matches', () => {
      const req = {
        cookies: {
          get: () => undefined
        },
        headers: {
          get: () => null
        }
      } as unknown as NextRequest

      expect(isAuthenticated(req)).toBe(false)
    })
  })
})
