<script setup lang="ts">
import type { Task } from '../../types';

const props = defineProps<{ task: Task }>();
const emit = defineEmits<{ (e: 'select', task: Task): void; (e: 'move', taskId: number, state: Task['state']): void }>();

function handleDragStart(event: DragEvent) {
  event.dataTransfer?.setData('text/plain', String(props.task.id));
  event.dataTransfer?.setData('application/x-kanban-state', props.task.state);
}
</script>

<template>
  <article class="task-card" draggable="true" @dragstart="handleDragStart">
    <h4>{{ props.task.title }}</h4>
    <div class="task-meta">#{{ props.task.id }} • {{ props.task.state }}</div>
    <div class="task-tags">
      <span v-for="tag in props.task.tags" :key="`${props.task.id}-${tag}`" class="tag">{{ tag }}</span>
    </div>
    <button type="button" class="secondary-button" @click="emit('select', props.task)">Open task</button>
  </article>
</template>
