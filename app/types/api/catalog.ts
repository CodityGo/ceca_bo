/// Un registro de cualquier listado parametrizable (`/admin/catalog/<recurso>`).
export type CatalogItem = Record<string, unknown> & {
  id: string
  isActive: boolean
  sortOrder: number
  imageUrl?: string
}

export interface FieldOption {
  label: string
  description?: string
  icon?: string
}

export interface TagColumn {
  key: string
  placeholder: string
  type: 'text' | 'time'
  half?: boolean
}

export type SettingType =
  | 'int'
  | 'bp'
  | 'money'
  | 'bool'
  | 'text'
  | 'url'
  | 'email'
  | 'weekday'
  | 'version'
  | 'hours'

export interface Setting {
  key: string
  group: string
  label: string
  help: string
  type: SettingType
  value: string
}

export interface ContentText {
  key: string
  channel: 'app' | 'landing'
  section: string
  label: string
  value: string
}

/// Con qué control se edita cada columna de un recurso.
export type EditorType =
  | 'text'
  | 'textarea'
  | 'document'
  | 'number'
  | 'money'
  | 'switch'
  | 'color'
  | 'icon'
  | 'select'
  | 'image'
  | 'datetime'
  | 'options'
  | 'columns'

export interface EditorField {
  key: string
  label: string
  type: EditorType
  hint?: string
  default?: unknown
  choices?: { label: string; value: string | number }[]
  /** Solo se muestra si el registro cumple esto. */
  when?: (item: Record<string, unknown>) => boolean
}

export interface ResourceDefinition {
  resource: string
  title: string
  subtitle: string
  singular: string
  nameKey: string
  textKey?: string
  fields: EditorField[]
  /** Reparte la lista en pestañas según esta columna. */
  tabs?: { key: string; choices: { label: string; value: string }[] }
}
