<script setup lang="ts">
import { computed } from 'vue';
import type { Task, WorkflowState } from '../../types';
import { orderTasksForBoard } from '../utils/ordering';
import TaskCard from './TaskCard.vue';
import KeyboardStateControl from './KeyboardStateControl.vue';

const props = defineProps<{ tasks: Task[] }>();
const emit = defineEmits<{ (e: 'task-click', task: Task): void; (e: 'move-task', taskId: number, state: WorkflowState): void }>();
const states: WorkflowState[] = ['To Do', 'In Progress', 'Done'];
const ordered = computed(() => orderTasksForBoard(props.tasks));

function handleDrop(event: DragEvent, state: WorkflowState) {
  const taskId = Number(event.dataTransfer?.getData('text/plain'));
  if (Number.isInteger(taskId) && taskId > 0) emit('move-task', taskId, state);
}
</script>

<template>
  <div class="board-columns" data-testid="board-view">
    <div v-for="state in states" :key="state" class="board-column" :data-testid="`board-column-${state}`" @dragover.prevent @drop="handleDrop($event, state)">
      <div class="column-header">
        <span>{{ state }}</span>
        <span :class="`state-chip ${state === 'To Do' ? 'todo' : state === 'In Progress' ? 'inprogress' : 'done'}`">
          {{ ordered[state].length }}
        </span>
      </div>
      <div v-if="ordered[state].length === 0" class="empty-state">No tasks in {{ state }}</div>
      <TaskCard v-for="task in ordered[state]" :key="task.id" :task="task" @select="emit('task-click', task)" @move="emit('move-task', $event, state)" />
      <KeyboardStateControl v-if="ordered[state].length" :task="ordered[state][0]" @move="(taskId) => emit('move-task', taskId, state)" />
    </div>
  </div>
</template>
