import axios from 'axios'
import { useSessionStore } from '@/stores/session.store'

export interface LoadedFile {
  url: string
  mimeType: string
}

/// Abre un archivo privado.
///
/// Un `<img src>` no puede mandar el token, y poner el token en la URL lo dejaría
/// en el historial y en los logs: se baja con los headers y se pinta desde memoria.
export const fetchPrivateFile = async (fileId: string): Promise<LoadedFile> => {
  const config = useRuntimeConfig()
  const session = useSessionStore()
  await session.ensureAccessToken()
  const response = await axios.get<Blob>(
    `${config.public.API_BASE_URL}/CER/files/${fileId}`,
    {
      responseType: 'blob',
      headers: {
        [`X-${config.public.SHORT_NAME}-Access-Token`]: session.accessToken,
        Authorization: `Bearer ${session.authToken}`,
      },
    },
  )
  return {
    url: URL.createObjectURL(response.data),
    mimeType: response.data.type,
  }
}
