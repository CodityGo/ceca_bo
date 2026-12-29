/** Las cuentas del tablero que se pintan como contador en el menú. */
export type PendingKey =
  'enrollmentsToReview' | 'payoutsPending' | 'refundsPending' | 'newMessages'

export interface NavLink {
  to: string
  label: string
  icon: string
  badge?: PendingKey
}

export interface NavGroup {
  title: string
  links: NavLink[]
}

export type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info'
