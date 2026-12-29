<script setup lang="ts">
import type { AccountRow } from '@/types'
import { PAGE_SIZE } from '@/utils/constants'
import { formatDate, formatNumber } from '@/utils/format'
import { optionsOf } from '@/utils/labels'

useHead({ title: 'Usuarios' })

const { list, isLoading, page, search, filters, reload, onSearch, onPage } =
  usePagedList<AccountRow>('/admin/accounts', ['status', 'role'])
</script>
<template>
  <div>
    <AppPageHeader
      title="Usuarios"
      subtitle="Todas las cuentas. Una misma persona puede pedir y prestar servicios."
    />
    <AppListFilters
      v-model="search"
      placeholder="Nombre, correo, documento o teléfono"
      @search="onSearch"
    >
      <Select
        v-model="filters.status"
        :options="optionsOf('account')"
        option-label="label"
        option-value="value"
        placeholder="Todos los estados"
        show-clear
        class="general-select solo-filter"
        @change="reload()"
      />
      <Select
        v-model="filters.role"
        :options="[
          { label: 'Usuarios', value: 'user' },
          { label: 'Administradores', value: 'admin' },
        ]"
        option-label="label"
        option-value="value"
        placeholder="Todos los accesos"
        show-clear
        class="general-select solo-filter"
        @change="reload()"
      />
    </AppListFilters>
    <AppTable
      :items="list?.results ?? []"
      :total="list?.rows"
      :page="page"
      :rows="PAGE_SIZE"
      :loading="isLoading"
      empty="No encontramos cuentas con ese filtro."
      @page="onPage"
    >
      <Column header="Persona">
        <template #body="{ data }">
          <NuxtLink :to="`/usuarios/${data.id}`" class="no-underline text-text">
            <strong class="block">{{ data.name }}</strong>
            <small class="text-text-body">{{ data.email }}</small>
          </NuxtLink>
        </template>
      </Column>
      <Column field="phone" header="Teléfono" />
      <Column header="Rol">
        <template #body="{ data }">
          {{
            data.role === 'admin'
              ? 'Administrador'
              : data.isProfessional
                ? 'Usuario y profesional'
                : 'Usuario'
          }}
        </template>
      </Column>
      <Column header="Solicitudes">
        <template #body="{ data }"
          ><span class="amount">{{
            formatNumber(data.requests)
          }}</span></template
        >
      </Column>
      <Column header="Estado">
        <template #body="{ data }"
          ><AppStatusTag
            group="account"
            :value="data.disabledAt ? 'disabled' : 'active'"
        /></template>
      </Column>
      <Column header="Registro">
        <template #body="{ data }">{{ formatDate(data.createdAt) }}</template>
      </Column>
    </AppTable>
  </div>
</template>
