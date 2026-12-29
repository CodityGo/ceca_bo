import type { EditorField, ResourceDefinition } from '@/types'

const visible: EditorField = {
  key: 'isActive',
  label: 'Visible',
  type: 'switch',
  default: true,
}
const color = (key: string, label: string, fallback: string): EditorField => ({
  key,
  label,
  type: 'color',
  default: fallback,
})
const icon = (): EditorField => ({
  key: 'icon',
  label: 'Ícono',
  type: 'icon',
  hint: 'Nombre del ícono en fonts.google.com/icons (Material Symbols).',
})

export const SERVICE_RESOURCE: ResourceDefinition = {
  resource: 'services',
  title: 'Servicios y formularios',
  subtitle:
    'Lo que se puede pedir en el app y en la landing. Entra a cada uno para editar sus preguntas, documentos y evidencias.',
  singular: 'servicio',
  nameKey: 'name',
  textKey: 'description',
  fields: [
    { key: 'name', label: 'Nombre', type: 'text' },
    {
      key: 'shortName',
      label: 'Nombre corto',
      type: 'text',
      hint: 'En minúscula: “Nueva solicitud de aseo”.',
    },
    {
      key: 'code',
      label: 'Código interno',
      type: 'text',
      hint: 'Sin espacios ni tildes. No lo cambies después.',
    },
    { key: 'description', label: 'Descripción corta', type: 'text' },
    icon(),
    color('color', 'Color', '#3B63B8'),
    color('colorSoft', 'Color suave', '#E3EAF8'),
    color('colorMid', 'Color medio', '#C3D3F0'),
    {
      key: 'basePrice',
      label: 'Precio sugerido',
      type: 'money',
      hint: 'Con el que arranca la oferta del cliente.',
    },
    {
      key: 'minPrice',
      label: 'Precio mínimo',
      type: 'money',
      hint: 'Sale como “Desde $…” y no se aceptan ofertas menores.',
    },
    {
      key: 'fallbackTitle',
      label: 'Título de la solicitud',
      type: 'text',
      hint: 'Se usa cuando ninguna respuesta da el título.',
    },
    {
      key: 'titlePrefix',
      label: 'Prefijo del título',
      type: 'text',
      hint: '“Limpieza” + la respuesta = “Limpieza profunda”. Opcional.',
    },
    {
      key: 'warning',
      label: 'Aviso al pedirlo',
      type: 'textarea',
      hint: 'Sale arriba del formulario. Opcional.',
    },
    {
      key: 'usesPatient',
      label: 'Crea historia clínica de la persona atendida',
      type: 'switch',
      default: false,
    },
    {
      key: 'tracksVitals',
      label: 'El profesional registra signos vitales',
      type: 'switch',
      default: false,
    },
    { key: 'imageFileId', label: 'Imagen para la landing', type: 'image' },
    visible,
  ],
}

const FIELD_TYPES = [
  { value: 'chips', label: 'Opciones' },
  { value: 'cards', label: 'Opciones con descripción' },
  { value: 'mode', label: 'Modalidad (dos tarjetas grandes)' },
  { value: 'multi', label: 'Varias opciones' },
  { value: 'yes_no', label: 'Sí o no' },
  { value: 'number', label: 'Cantidad (− / +)' },
  { value: 'decimal', label: 'Número' },
  { value: 'money', label: 'Dinero' },
  { value: 'text', label: 'Texto corto' },
  { value: 'textarea', label: 'Texto largo' },
  { value: 'phone', label: 'Teléfono' },
  { value: 'date', label: 'Fecha' },
  { value: 'time', label: 'Hora' },
  { value: 'schedule', label: 'Días y horas' },
  { value: 'address', label: 'Dirección' },
  { value: 'tags', label: 'Lista (medicamentos, actividades…)' },
  { value: 'photos', label: 'Fotos' },
  { value: 'file', label: 'Archivo' },
  { value: 'check', label: 'Casilla de aceptación' },
  { value: 'patient', label: 'Elegir historia clínica' },
]

const FIELD_ROLES = [
  { value: 'none', label: 'Ninguno: solo informa' },
  { value: 'origin', label: 'Es la dirección del servicio' },
  { value: 'destination', label: 'Es la dirección de destino' },
  { value: 'area', label: 'Es el barrio' },
  { value: 'title', label: 'Da el título a la solicitud' },
  { value: 'when', label: 'Dice si es para ya o programado' },
  { value: 'date', label: 'Es la fecha del servicio' },
  { value: 'time', label: 'Es la hora del servicio' },
  { value: 'schedule', label: 'Son los días y horas del servicio' },
  { value: 'notes', label: 'Son las instrucciones del cliente' },
  { value: 'patient', label: 'Elige una historia clínica' },
  { value: 'patient_name', label: 'Es el nombre del paciente' },
  { value: 'patient_age', label: 'Es la edad del paciente' },
]

const withOptions = ['chips', 'cards', 'mode', 'multi']

export const fieldResource = (
  form: 'request' | 'professional',
): ResourceDefinition => ({
  resource: 'service-fields',
  title: form === 'request' ? 'Preguntas al pedir' : 'Documentos y preguntas',
  subtitle:
    form === 'request'
      ? 'Lo que responde el cliente, en este orden. Se reparte en tres pasos.'
      : 'Lo que se le pide al profesional para aprobarlo.',
  singular: 'pregunta',
  nameKey: 'label',
  textKey: 'hint',
  fields: [
    { key: 'label', label: 'Pregunta', type: 'text' },
    {
      key: 'type',
      label: 'Cómo se responde',
      type: 'select',
      choices: FIELD_TYPES,
      default: 'text',
    },
    {
      key: 'options',
      label: 'Opciones',
      type: 'options',
      default: [],
      when: (item) => withOptions.includes(String(item.type)),
    },
    {
      key: 'columns',
      label: 'Datos de cada elemento',
      type: 'columns',
      default: [],
      when: (item) => item.type === 'tags',
    },
    {
      key: 'defaultNumber',
      label: 'Valor inicial',
      type: 'number',
      default: 0,
      when: (item) => item.type === 'number',
    },
    { key: 'hint', label: 'Ayuda', type: 'text', hint: 'Opcional.' },
    { key: 'placeholder', label: 'Ejemplo', type: 'text', hint: 'Opcional.' },
    icon(),
    ...(form === 'request'
      ? ([
          {
            key: 'step',
            label: 'Paso del formulario',
            type: 'select',
            default: 1,
            choices: [
              { value: 1, label: '1 · Detalles del servicio' },
              { value: 2, label: '2 · Fecha y ubicación' },
              { value: 3, label: '3 · Confirmar' },
            ],
          },
          {
            key: 'role',
            label: 'Qué significa para la plataforma',
            type: 'select',
            choices: FIELD_ROLES,
            default: 'none',
            hint: 'Todo servicio necesita una pregunta con la dirección.',
          },
          {
            key: 'isPrivate',
            label: 'Privada: solo la ve el profesional aceptado',
            type: 'switch',
            default: false,
          },
          {
            key: 'evidenceCategory',
            label: 'Evidencia por cada elemento',
            type: 'text',
            hint: 'Si escribes un grupo (“Medicamentos”), el profesional sube una evidencia por cada uno.',
            when: (item) => item.type === 'tags',
          },
        ] as EditorField[])
      : []),
    {
      key: 'isRequired',
      label: 'Obligatoria',
      type: 'switch',
      default: true,
    },
    {
      key: 'key',
      label: 'Código interno',
      type: 'text',
      hint: 'Sin espacios ni tildes y único en el formulario.',
    },
    {
      key: 'showIfKey',
      label: 'Mostrar solo si… (código de otra pregunta)',
      type: 'text',
      hint: 'Opcional.',
    },
    {
      key: 'showIfValue',
      label: '…respondió exactamente',
      type: 'text',
      when: (item) => Boolean(item.showIfKey),
    },
    visible,
  ],
})

export const EVIDENCE_RESOURCE: ResourceDefinition = {
  resource: 'evidence-steps',
  title: 'Evidencias del servicio',
  subtitle: 'Las fotos y videos que sube el profesional mientras trabaja.',
  singular: 'evidencia',
  nameKey: 'label',
  textKey: 'category',
  fields: [
    { key: 'label', label: 'Qué se evidencia', type: 'text' },
    { key: 'category', label: 'Grupo', type: 'text', default: 'Evidencias' },
    {
      key: 'kind',
      label: 'Formato',
      type: 'select',
      default: 'photo',
      choices: [
        { value: 'photo', label: 'Foto' },
        { value: 'video', label: 'Video' },
      ],
    },
    icon(),
    {
      key: 'isRequired',
      label: 'Obligatoria para terminar el servicio',
      type: 'switch',
      default: false,
    },
    visible,
  ],
}

/// Los listados sueltos: la llave es la ruta `/catalogo/<llave>`.
export const CATALOG_PAGES: Record<string, ResourceDefinition> = {
  banners: {
    resource: 'banners',
    title: 'Banners',
    subtitle:
      'El carrusel del inicio de cada rol y las promociones de la landing.',
    singular: 'banner',
    nameKey: 'title',
    textKey: 'text',
    tabs: {
      key: 'audience',
      choices: [
        { value: 'user', label: 'App · usuarios' },
        { value: 'professional', label: 'App · profesionales' },
        { value: 'landing', label: 'Landing' },
      ],
    },
    fields: [
      { key: 'title', label: 'Título', type: 'text' },
      { key: 'text', label: 'Texto', type: 'text' },
      icon(),
      color('color', 'Color de fondo', '#3B63B8'),
      color('colorMid', 'Color del adorno', '#5079C9'),
      {
        key: 'imageFileId',
        label: 'Imagen',
        type: 'image',
        hint: 'Opcional: reemplaza el color y el ícono.',
      },
      {
        key: 'linkUrl',
        label: 'Enlace al tocarlo',
        type: 'text',
        hint: 'Opcional. Completo, con https://',
      },
      {
        key: 'startsAt',
        label: 'Desde',
        type: 'datetime',
        hint: 'Vacío = desde ya.',
      },
      {
        key: 'endsAt',
        label: 'Hasta',
        type: 'datetime',
        hint: 'Vacío = sin fin.',
      },
      visible,
    ],
  },
  tour: {
    resource: 'tour-steps',
    title: 'Bienvenida del app',
    subtitle: 'Las pantallas que ve quien abre el app por primera vez.',
    singular: 'pantalla',
    nameKey: 'title',
    textKey: 'text',
    fields: [
      {
        key: 'imageFileId',
        label: 'Imagen',
        type: 'image',
        hint: 'Obligatoria para que la pantalla sea visible.',
      },
      { key: 'title', label: 'Título', type: 'text' },
      { key: 'text', label: 'Descripción', type: 'textarea' },
      visible,
    ],
  },
  landing: {
    resource: 'landing-blocks',
    title: 'Bloques de la landing',
    subtitle:
      'Los pasos, beneficios y preguntas del sitio. Los títulos de cada sección están en Textos.',
    singular: 'bloque',
    nameKey: 'title',
    textKey: 'text',
    tabs: {
      key: 'section',
      choices: [
        { value: 'step', label: 'Cómo funciona' },
        { value: 'benefit', label: 'Confianza' },
        { value: 'professional', label: 'Para profesionales' },
        { value: 'faq', label: 'Preguntas' },
      ],
    },
    fields: [
      { key: 'title', label: 'Título', type: 'text' },
      { key: 'text', label: 'Texto', type: 'textarea' },
      icon(),
      color('color', 'Color', '#3B63B8'),
      { key: 'imageFileId', label: 'Imagen', type: 'image', hint: 'Opcional.' },
      visible,
    ],
  },
  legales: {
    resource: 'legal-documents',
    title: 'Documentos legales',
    subtitle: 'Se leen en el app y en la landing (/legal/…).',
    singular: 'documento',
    nameKey: 'title',
    textKey: 'version',
    fields: [
      { key: 'title', label: 'Título', type: 'text' },
      {
        key: 'slug',
        label: 'Dirección',
        type: 'text',
        hint: 'La parte final del enlace: /legal/terminos.',
      },
      { key: 'version', label: 'Versión', type: 'text' },
      {
        key: 'body',
        label: 'Texto',
        type: 'document',
        hint: 'Deja una línea en blanco entre párrafos. Una línea que empieza con ## es un subtítulo.',
      },
      visible,
    ],
  },
  bancos: {
    resource: 'banks',
    title: 'Bancos',
    subtitle: 'Dónde puede recibir su dinero un profesional.',
    singular: 'banco',
    nameKey: 'name',
    fields: [
      { key: 'name', label: 'Nombre', type: 'text' },
      {
        key: 'isWallet',
        label: 'Es una billetera: pide celular y no tipo de cuenta',
        type: 'switch',
        default: false,
      },
      visible,
    ],
  },
  'medios-de-pago': {
    resource: 'payment-methods',
    title: 'Medios de pago',
    subtitle: 'Con qué puede pagar un cliente.',
    singular: 'medio de pago',
    nameKey: 'name',
    textKey: 'description',
    fields: [
      { key: 'name', label: 'Nombre', type: 'text' },
      { key: 'description', label: 'Descripción', type: 'text' },
      {
        key: 'code',
        label: 'Código en la pasarela',
        type: 'text',
        hint: 'Tiene que ser el que reconoce la pasarela de pagos.',
      },
      icon(),
      visible,
    ],
  },
  'tipos-de-documento': {
    resource: 'document-types',
    title: 'Tipos de documento',
    subtitle: 'Con los que se puede registrar una persona.',
    singular: 'tipo de documento',
    nameKey: 'name',
    textKey: 'acronym',
    fields: [
      { key: 'name', label: 'Nombre', type: 'text' },
      { key: 'acronym', label: 'Sigla', type: 'text' },
      visible,
    ],
  },
}
