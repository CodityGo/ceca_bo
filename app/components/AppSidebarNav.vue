<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard.store'
import { NAV_GROUPS } from '@/utils/navigation'

defineEmits<{ navigate: [] }>()

const route = useRoute()
const { getPending } = storeToRefs(useDashboardStore())

// El tablero vive en `/`: sin esto quedaría marcado en todas las pantallas.
const isActive = (to: string) =>
  to === '/' ? route.path === '/' : route.path.startsWith(to)
</script>
<template>
  <nav class="sidebar-nav" aria-label="Menú del back office">
    <div
      v-for="group in NAV_GROUPS"
      :key="group.title"
      class="flex flex-col gap-1"
    >
      <span class="nav-group-title">{{ group.title }}</span>
      <NuxtLink
        v-for="link in group.links"
        :key="link.to"
        :to="link.to"
        :class="{ 'is-active': isActive(link.to) }"
        active-class="__none"
        exact-active-class="__none"
        @click="$emit('navigate')"
      >
        <AppIcon :name="link.icon" />
        <span>{{ link.label }}</span>
        <span v-if="link.badge && getPending?.[link.badge]" class="nav-badge">
          {{ getPending[link.badge] }}
        </span>
      </NuxtLink>
    </div>
  </nav>
</template>
