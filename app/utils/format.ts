const number = new Intl.NumberFormat('es-CO')
const decimal = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 })
const money = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})
const compactMoney = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  notation: 'compact',
  maximumFractionDigits: 1,
})
const date = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' })
const dateTime = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export const formatNumber = (value: number | null | undefined): string =>
  number.format(Number(value ?? 0))

export const formatDecimal = (value: number | null | undefined): string =>
  value === null || value === undefined ? '—' : decimal.format(value)

export const formatCop = (value: number | null | undefined): string =>
  money.format(Number(value ?? 0))

export const formatCompactCop = (value: number): string =>
  compactMoney.format(value)

/// Una parte del total como porcentaje. Sin total no hay porcentaje que dar.
export const formatShare = (part: number, total: number): string =>
  total > 0 ? `${decimal.format((part / total) * 100)} %` : '—'

export const formatDate = (value: string | null | undefined): string =>
  value ? date.format(new Date(value)) : '—'

export const formatDateTime = (value: string | null | undefined): string =>
  value ? dateTime.format(new Date(value)) : '—'

/// `yyyy-MM-dd` en la zona del navegador, que es la del administrador.
export const toDay = (value: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

/// "2026-11-03" → "3 nov": las etiquetas del eje de las gráficas por día.
export const shortDay = (day: string): string => {
  const [y, m, d] = day.split('-').map(Number)
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(y ?? 0, (m ?? 1) - 1, d ?? 1))
}
