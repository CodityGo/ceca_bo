import type { Tone } from '@/types'

interface Label {
  label: string
  tone: Tone
}

const LABELS = {
  account: {
    active: { label: 'Activa', tone: 'success' },
    disabled: { label: 'Inhabilitada', tone: 'danger' },
  },
  enrollment: {
    review: { label: 'Por revisar', tone: 'warning' },
    approved: { label: 'Aprobado', tone: 'success' },
    pending: { label: 'Documentos pendientes', tone: 'neutral' },
    rejected: { label: 'Rechazado', tone: 'danger' },
  },
  request: {
    published: { label: 'Buscando profesional', tone: 'neutral' },
    quoted: { label: 'Con postulaciones', tone: 'warning' },
    accepted: { label: 'Confirmado', tone: 'info' },
    in_progress: { label: 'En progreso', tone: 'info' },
    completed: { label: 'Completado', tone: 'success' },
    rated: { label: 'Calificado', tone: 'success' },
    cancelled: { label: 'Cancelado', tone: 'danger' },
  },
  payment: {
    paid: { label: 'Pagado', tone: 'success' },
    refund_pending: { label: 'Devolución pendiente', tone: 'danger' },
    refunded: { label: 'Devuelto', tone: 'neutral' },
    partially_refunded: { label: 'Devuelto en parte', tone: 'neutral' },
  },
  payout: {
    pending: { label: 'Por pagar', tone: 'warning' },
    paid: { label: 'Pagado', tone: 'success' },
  },
  contact: {
    new: { label: 'Nuevo', tone: 'warning' },
    read: { label: 'Leído', tone: 'info' },
    answered: { label: 'Respondido', tone: 'success' },
  },
  audience: {
    all: { label: 'Todos', tone: 'neutral' },
    users: { label: 'Solo usuarios', tone: 'info' },
    professionals: { label: 'Profesionales', tone: 'info' },
  },
  active: {
    true: { label: 'Visible', tone: 'success' },
    false: { label: 'Oculto', tone: 'neutral' },
  },
} satisfies Record<string, Record<string, Label>>

export type LabelGroup = keyof typeof LABELS

export const labelOf = (group: LabelGroup, value: string | boolean): Label =>
  (LABELS[group] as Record<string, Label>)[String(value)] ?? {
    label: String(value),
    tone: 'neutral',
  }

export const optionsOf = (group: LabelGroup) =>
  Object.entries(LABELS[group]).map(([value, item]) => ({
    value,
    label: item.label,
  }))

export const CANCELLED_BY: Record<string, string> = {
  customer: 'El cliente',
  professional: 'El profesional',
  admin: 'Administración',
  system: 'Venció sin profesional',
}

/// Los módulos de la auditoría (el segundo tramo de la ruta `/admin/<módulo>`).
export const AUDIT_ENTITIES: Record<string, string> = {
  accounts: 'Usuarios',
  professionals: 'Profesionales',
  requests: 'Solicitudes',
  payouts: 'Liquidaciones',
  notifications: 'Notificaciones',
  catalog: 'Catálogo y contenido',
  settings: 'Parámetros',
  texts: 'Textos',
  'contact-messages': 'Contacto',
}
