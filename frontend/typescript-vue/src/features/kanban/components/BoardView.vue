<script setup lang="ts">
import { computed } from 'vue';
import type { Task, WorkflowState } from '../../types';
import { orderTasksForBoard } from '../utils/ordering';
import TaskCard from './TaskCard.vue';

const props = defineProps<{ tasks: Task[] }>();
const emit = defineEmits<{ (e: 'task-click', task: Task): void }>();
const states: WorkflowState[] = ['To Do', 'In Progress', 'Done'];
const ordered = computed(() => orderTasksForBoard(props.tasks));
</script>

<template>
  <div class="board-columns" data-testid="board-view">
    <div v-for="state in states" :key="state" class="board-column" :data-testid="`board-column-${state}`">
      <div class="column-header">
        <span>{{ state }}</span>
        <span :class="`state-chip ${state === 'To Do' ? 'todo' : state === 'In Progress' ? 'inprogress' : 'done'}`">
          {{ ordered[state].length }}
        </span>
      </div>
      <div v-if="ordered[state].length === 0" class="empty-state">No tasks in {{ state }}</div>
      <TaskCard v-for="task in ordered[state]" :key="task.id" :task="task" @select="emit('task-click', task)" />
    </div>
  </div>
</template>
