<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useCatalogStore } from '@/stores/catalog.store'
import { EVIDENCE_RESOURCE, fieldResource } from '@/utils/resources'

const route = useRoute()
const serviceId = String(route.params.id)
const store = useCatalogStore()
const { getServices } = storeToRefs(store)
const service = computed(() =>
  getServices.value.find((item) => item.id === serviceId),
)
useHead({ title: () => String(service.value?.name ?? 'Servicio') })

const request = fieldResource('request')
const professional = fieldResource('professional')
const stepNames = ['Detalles', 'Fecha y ubicación', 'Confirmar']

onMounted(() => store.loadServices().catch(() => null))
</script>
<template>
  <div>
    <AppPageHeader
      :title="String(service?.name ?? '')"
      subtitle="Los cambios se ven en el app de una vez. Las solicitudes ya enviadas conservan lo que se respondió."
      back="/servicios"
    />
    <Tabs value="request">
      <TabList>
        <Tab value="request">Preguntas al pedir</Tab>
        <Tab value="documents">Documentos del profesional</Tab>
        <Tab value="evidence">Evidencias</Tab>
      </TabList>
      <TabPanels class="!bg-transparent !px-0">
        <TabPanel value="request">
          <CatalogManager
            embedded
            :definition="request"
            :scope="{ serviceId, form: 'request' }"
          >
            <template #meta="{ item }">
              <small>
                Paso {{ item.step }} · {{ stepNames[Number(item.step) - 1] }}
                <template v-if="!item.isRequired"> · Opcional</template>
                <template v-if="item.isPrivate"> · Privada</template>
                <template v-if="item.showIfKey">
                  · Solo si {{ item.showIfKey }} = {{ item.showIfValue }}
                </template>
              </small>
            </template>
          </CatalogManager>
        </TabPanel>
        <TabPanel value="documents">
          <CatalogManager
            embedded
            :definition="professional"
            :scope="{ serviceId, form: 'professional' }"
          >
            <template #meta="{ item }">
              <small>{{ item.isRequired ? 'Obligatorio' : 'Opcional' }}</small>
            </template>
          </CatalogManager>
        </TabPanel>
        <TabPanel value="evidence">
          <CatalogManager
            embedded
            :definition="EVIDENCE_RESOURCE"
            :scope="{ serviceId }"
          >
            <template #meta="{ item }">
              <small v-if="item.isRequired">Obligatoria para terminar</small>
            </template>
          </CatalogManager>
        </TabPanel>
      </TabPanels>
    </Tabs>
  </div>
</template>
