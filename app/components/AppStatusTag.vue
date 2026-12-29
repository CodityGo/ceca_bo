<script setup lang="ts">
import { labelOf, type LabelGroup } from '@/utils/labels'

const props = defineProps<{ group: LabelGroup; value: string | boolean }>()
const item = computed(() => labelOf(props.group, props.value))
</script>
<template>
  <span class="status-tag" :class="`is-${item.tone}`">{{ item.label }}</span>
</template>
