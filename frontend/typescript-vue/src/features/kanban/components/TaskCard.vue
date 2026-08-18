<script setup lang="ts">
import type { Task } from '../../types';

const props = defineProps<{ task: Task }>();
const emit = defineEmits<{ (e: 'select', task: Task): void }>();
</script>

<template>
  <button type="button" class="task-card" @click="emit('select', props.task)">
    <h4>{{ props.task.title }}</h4>
    <div class="task-meta">#{{ props.task.id }} • {{ props.task.state }}</div>
    <div class="task-tags">
      <span v-for="tag in props.task.tags" :key="`${props.task.id}-${tag}`" class="tag">{{ tag }}</span>
    </div>
  </button>
</template>
