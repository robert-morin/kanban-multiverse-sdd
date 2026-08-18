<script setup lang="ts">
import type { TechnologyMetadata } from '../../types';

const props = defineProps<{ metadata: TechnologyMetadata | null }>();
</script>

<template>
  <div v-if="!props.metadata" class="meta-card">Loading metadata…</div>
  <div v-else class="metadata-grid">
    <div v-for="([label, value], index) in [
      ['Frontend', props.metadata.frontendName],
      ['Frontend framework', props.metadata.frontendFrameworkVersion],
      ['Frontend app version', props.metadata.frontendApplicationVersion],
      ['Backend', props.metadata.backendName],
      ['Backend framework', props.metadata.backendFrameworkVersion],
      ['Backend app version', props.metadata.backendApplicationVersion],
    ]" :key="`${label}-${index}`" class="meta-card">
      <div style="color: #5b6475; font-size: 0.75rem;">{{ label }}</div>
      <strong>{{ value }}</strong>
    </div>
  </div>
</template>
