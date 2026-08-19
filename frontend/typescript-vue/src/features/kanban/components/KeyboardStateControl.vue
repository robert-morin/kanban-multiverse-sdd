<script setup lang="ts">
import type { Task, WorkflowState } from '../../types';

defineProps<{ task: Task }>();
const emit = defineEmits<{ (e: 'move', taskId: number, state: WorkflowState): void }>();
const states: WorkflowState[] = ['To Do', 'In Progress', 'Done'];
</script>

<template>
  <label class="field task-meta" :for="`state-${task.id}`">
    Move task
    <select :id="`state-${task.id}`" :value="task.state" @change="emit('move', task.id, ($event.target as HTMLSelectElement).value as WorkflowState)">
      <option v-for="state in states" :key="state" :value="state">{{ state }}</option>
    </select>
  </label>
</template>