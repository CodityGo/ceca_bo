import { PAGE_SIZE } from '@/utils/constants'
import type { Paginated } from '@/types'

/// Lo común de toda lista del panel: página, búsqueda con espera, filtros y carga.
///
/// Los filtros viven en la URL: así "por revisar" se puede abrir desde el tablero
/// y volver atrás no pierde lo que se estaba mirando.
export const usePagedList = <T>(url: string, filterKeys: string[] = []) => {
  const route = useRoute()
  const router = useRouter()
  const list = shallowRef<Paginated<T> | null>(null)
  const isLoading = ref(false)
  const page = ref(Number(route.query.pagina ?? 0))
  const search = ref(String(route.query.buscar ?? ''))
  const filters = reactive<Record<string, string | null>>(
    Object.fromEntries(
      filterKeys.map((key) => [key, (route.query[key] as string) ?? null]),
    ),
  )

  const load = async () => {
    isLoading.value = true
    try {
      list.value = await fetchPage<T>(url, {
        ...filters,
        filter: search.value,
        offset: page.value,
        limit: PAGE_SIZE,
      })
    } catch {
      // El toast ya mostró el mensaje del backend.
    } finally {
      isLoading.value = false
    }
  }

  const reload = (resetPage = true) => {
    if (resetPage) page.value = 0
    const query = Object.fromEntries(
      Object.entries({
        ...filters,
        buscar: search.value,
        pagina: page.value || '',
      }).filter(([, value]) => value),
    )
    void router.replace({ query })
    return load()
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  const onSearch = () => {
    clearTimeout(timer)
    timer = setTimeout(reload, 350)
  }
  const onPage = (value: number) => {
    page.value = value
    void reload(false)
  }

  onMounted(load)

  return { list, isLoading, page, search, filters, reload, onSearch, onPage }
}
