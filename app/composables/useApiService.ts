import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type Method,
} from 'axios'
import type { ApiResponse } from '@/types'
import {
  ACCESS_TOKEN_INVALID,
  AUTH_TOKEN_EXPIRED,
  DEFAULT_TIMEOUT,
} from '@/utils/constants'
import { getProbeUrl, hasInternetConnection } from '@/utils/network'
import { useSessionStore } from '@/stores/session.store'

export type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch'
/// `auth`: los dos tokens (todo `/admin/*`). `access`: solo el de aplicación
/// (login, refresco). `none`: sin tokens (pedir el de aplicación).
export type HeaderType = 'auth' | 'access' | 'none'

export interface ApiRequestOptions<TBody = unknown> {
  method: HttpMethod
  url: string
  typeHeader?: HeaderType
  data?: TBody
  params?: Record<string, string | number | boolean | undefined | null>
  config?: AxiosRequestConfig
  /** Muestra un toast con el `message` del error. Por defecto `true`. */
  notifyError?: boolean
  /** Muestra un toast con el `message` del éxito. Por defecto `false`. */
  notifySuccess?: boolean
  /** Interno: la renovación de la sesión no vuelve a intentar renovarse. */
  skipRefresh?: boolean
}

export const NO_INTERNET_CODE = 'NO_INTERNET'

const getBaseUrl = (): string => {
  const config = useRuntimeConfig()
  return (useSearchItemJson('public.API_BASE_URL', config) as string) || ''
}

const getShortName = (): string => {
  const config = useRuntimeConfig()
  return (
    (useSearchItemJson('public.SHORT_NAME', config) as string) || 'CER'
  ).toUpperCase()
}

const buildHeaders = (
  typeHeader: HeaderType,
  isFormData: boolean,
): Record<string, string> => {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (!isFormData) headers['Content-Type'] = 'application/json'
  if (typeHeader === 'none') return headers

  const session = useSessionStore()
  const prefix = `X-${getShortName()}`
  if (session.accessToken)
    headers[`${prefix}-Access-Token`] = session.accessToken
  if (typeHeader === 'auth' && session.authToken) {
    headers[`${prefix}-Auth-Token`] = session.authToken
    headers.Authorization = `Bearer ${session.authToken}`
  }
  return headers
}

/// Llama al backend de Cerca y devuelve su sobre `{ success, message, data }`.
///
/// Se ocupa sola de los tokens: pide el de aplicación si falta, lo renueva si
/// vence (`ACCESS_TOKEN_INVALID`) y renueva la sesión con el refresco si el
/// token de sesión venció. Si la sesión ya no sirve, vuelve al login.
export const useApiService = async <TData = unknown, TBody = unknown>(
  options: ApiRequestOptions<TBody>,
): Promise<ApiResponse<TData>> => {
  const {
    method,
    url,
    typeHeader = 'auth',
    data,
    params,
    config,
    notifyError = true,
    notifySuccess = false,
    skipRefresh = false,
  } = options

  const baseURL = getBaseUrl()
  const session = useSessionStore()
  const isFormData = typeof FormData !== 'undefined' && data instanceof FormData

  const showError = (message: string) => {
    if (notifyError) notifyToast({ type: 'error', detail: message })
  }

  if (!(await hasInternetConnection(getProbeUrl(baseURL)))) {
    const message = 'Sin conexión a internet. Revisa tu red e intenta de nuevo.'
    showError(message)
    throw { success: false, message, data: { code: NO_INTERNET_CODE } }
  }

  if (typeHeader !== 'none') await session.ensureAccessToken()

  const request = async (): Promise<ApiResponse<TData>> => {
    const response = await axios.request({
      ...(config ?? {}),
      baseURL,
      url,
      method: method as Method,
      headers: buildHeaders(typeHeader, isFormData),
      params,
      data,
      timeout: DEFAULT_TIMEOUT,
    })
    return {
      success: Boolean(useSearchItemJson('success', response.data)),
      message: (useSearchItemJson('message', response.data) as string) || '',
      data: useSearchItemJson('data', response.data) as TData | undefined,
    }
  }

  const fail = (error: AxiosError<ApiResponse<unknown>>): never => {
    const message =
      (useSearchItemJson('response.data.message', error) as string) ||
      'No fue posible terminar la operación. Intenta de nuevo.'
    showError(message)
    throw {
      success: false,
      message,
      data: useSearchItemJson('response.data.data', error),
      status: useSearchItemJson('response.status', error),
    }
  }

  const run = async (retried: boolean): Promise<ApiResponse<TData>> => {
    try {
      const result = await request()
      if (notifySuccess && result.message) {
        notifyToast({ type: 'success', detail: result.message })
      }
      return result
    } catch (err: unknown) {
      const error = err as AxiosError<ApiResponse<{ code?: string }>>
      const status = useSearchItemJson('response.status', error)
      const code = useSearchItemJson('response.data.data.code', error)

      if (status === 401 && code === ACCESS_TOKEN_INVALID && !retried) {
        session.clearAccessToken()
        await session.ensureAccessToken()
        return run(true)
      }

      if (status === 401 && typeHeader === 'auth' && !skipRefresh) {
        const renewed = !retried && (await session.refresh())
        if (renewed) return run(true)
        session.clear()
        await navigateTo('/login')
        throw { success: false, message: 'Tu sesión terminó', data: null }
      }

      if (code === AUTH_TOKEN_EXPIRED) return fail(error)
      return fail(error)
    }
  }

  return run(false)
}
