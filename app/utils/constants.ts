export const DEFAULT_TIMEOUT = 20000

/// Lo que manda el backend en `data.code` de un 401 para decir qué pasó.
export const ACCESS_TOKEN_INVALID = 'ACCESS_TOKEN_INVALID'
export const AUTH_TOKEN_EXPIRED = 'AUTH_TOKEN_EXPIRED'

export const PAGE_SIZE = 20

export const ENDPOINTS = {
  ACCESS_TOKEN: '/CER/generate-access-token',
  LOGIN: '/auth/login',
  REFRESH: '/auth/refresh',
  LOGOUT: '/auth/logout',
  FILES: '/CER/files',
} as const
