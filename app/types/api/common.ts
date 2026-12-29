/// El sobre de todas las respuestas del backend de Cerca.
export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data?: T
}

/// Las listas paginadas: `rows` es el total de la consulta, no el de la página.
export interface Paginated<T> {
  currentPage: number
  pageSize: number
  rows: number
  results: T[]
}

export interface PageParams {
  offset: number
  limit: number
}
