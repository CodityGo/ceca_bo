import type { NavGroup } from '@/types'

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'General',
    links: [
      { to: '/', label: 'Tablero', icon: 'monitoring' },
      { to: '/usuarios', label: 'Usuarios', icon: 'group' },
      {
        to: '/profesionales',
        label: 'Profesionales',
        icon: 'engineering',
        badge: 'enrollmentsToReview',
      },
    ],
  },
  {
    title: 'Operación',
    links: [
      { to: '/solicitudes', label: 'Solicitudes', icon: 'list_alt' },
      {
        to: '/pagos',
        label: 'Pagos de clientes',
        icon: 'credit_card',
        badge: 'refundsPending',
      },
      {
        to: '/liquidaciones',
        label: 'Liquidaciones',
        icon: 'payments',
        badge: 'payoutsPending',
      },
      {
        to: '/notificaciones',
        label: 'Notificaciones y correo',
        icon: 'campaign',
      },
      {
        to: '/contacto',
        label: 'Contacto',
        icon: 'inbox',
        badge: 'newMessages',
      },
    ],
  },
  {
    title: 'Servicios',
    links: [
      { to: '/servicios', label: 'Servicios y formularios', icon: 'category' },
      {
        to: '/documentos-generales',
        label: 'Documentos generales',
        icon: 'folder_shared',
      },
    ],
  },
  {
    title: 'Contenido',
    links: [
      { to: '/textos', label: 'Textos', icon: 'text_fields' },
      { to: '/catalogo/banners', label: 'Banners', icon: 'view_carousel' },
      { to: '/catalogo/tour', label: 'Bienvenida del app', icon: 'tour' },
      { to: '/catalogo/landing', label: 'Bloques de la landing', icon: 'web' },
      { to: '/catalogo/legales', label: 'Documentos legales', icon: 'gavel' },
    ],
  },
  {
    title: 'Configuración',
    links: [
      { to: '/parametros', label: 'Parámetros', icon: 'tune' },
      { to: '/versiones', label: 'Versiones del app', icon: 'system_update' },
      { to: '/catalogo/bancos', label: 'Bancos', icon: 'account_balance' },
      {
        to: '/catalogo/medios-de-pago',
        label: 'Medios de pago',
        icon: 'wallet',
      },
      {
        to: '/catalogo/tipos-de-documento',
        label: 'Tipos de documento',
        icon: 'badge',
      },
      { to: '/actividad', label: 'Actividad', icon: 'history' },
    ],
  },
]
