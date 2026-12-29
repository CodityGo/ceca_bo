import type { Paginated } from '@/types'

type Params = Record<string, string | number | boolean | undefined | null>

const clean = (params: Params): Params =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== '' && value !== null && value !== undefined,
    ),
  )

/// Una página de una lista del admin. Los filtros vacíos no viajan: el backend
/// los toma como "todos".
export const fetchPage = async <T>(
  url: string,
  params: Params,
  method: 'get' | 'post' = 'get',
): Promise<Paginated<T>> => {
  const response = await useApiService<Paginated<T>>(
    method === 'get'
      ? { method, url, params: clean(params) }
      : { method, url, data: clean(params) },
  )
  return response.data ?? { currentPage: 0, pageSize: 0, rows: 0, results: [] }
}

export const fetchData = async <T>(
  url: string,
  params?: Params,
): Promise<T | null> => {
  const response = await useApiService<T>({
    method: 'get',
    url,
    params: params ? clean(params) : undefined,
  })
  return response.data ?? null
}

/// Escribe y muestra el mensaje del backend ("Guardamos la racha semanal").
export const sendData = async <T = unknown, B = unknown>(
  method: 'post' | 'put' | 'patch' | 'delete',
  url: string,
  data?: B,
): Promise<T | null> => {
  const response = await useApiService<T, B>({
    method,
    url,
    data,
    notifySuccess: true,
  })
  return response.data ?? null
}
