<script setup lang="ts">
import type { BankAccount } from '@/types'

defineProps<{ account: BankAccount | null }>()
const TYPES: Record<string, string> = {
  savings: 'Ahorros',
  checking: 'Corriente',
}
</script>
<template>
  <p v-if="!account" class="m-0 text-text-body">
    Todavía no ha configurado a dónde pagarle.
  </p>
  <dl v-else class="m-0 flex flex-col gap-3">
    <div>
      <dt class="text-sm text-text-body">{{ account.bank }}</dt>
      <dd class="m-0 font-bold">
        {{ TYPES[account.accountType] ?? 'Celular' }} {{ account.number }}
      </dd>
    </div>
    <div>
      <dt class="text-sm text-text-body">Titular</dt>
      <dd class="m-0">
        {{ account.holder }} · {{ account.documentType }}
        {{ account.documentNumber }}
      </dd>
    </div>
    <div class="flex flex-wrap gap-2">
      <AppPrivateFile
        v-if="account.certificateFileId"
        :file-id="account.certificateFileId"
        label="Certificación bancaria"
      />
      <AppPrivateFile
        v-if="account.rutFileId"
        :file-id="account.rutFileId"
        label="RUT"
      />
    </div>
  </dl>
</template>
