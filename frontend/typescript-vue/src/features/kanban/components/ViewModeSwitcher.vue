<script setup lang="ts">
import type { ViewMode } from '../../types';

const props = defineProps<{ value: ViewMode }>();
const emit = defineEmits<{ (e: 'change', value: ViewMode): void }>();
</script>

<template>
  <div class="kanban-toolbar" aria-label="View mode switcher">
    <button type="button" :class="props.value === 'board' ? 'primary-button' : 'secondary-button'" @click="emit('change', 'board')">
      Board
    </button>
    <button type="button" :class="props.value === 'list' ? 'primary-button' : 'secondary-button'" @click="emit('change', 'list')">
      List
    </button>
  </div>
</template>
