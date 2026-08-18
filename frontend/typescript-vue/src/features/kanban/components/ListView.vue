<script setup lang="ts">
import type { Task } from '../../types';
import { orderTasksForList } from '../utils/ordering';

const props = defineProps<{ tasks: Task[] }>();
const emit = defineEmits<{ (e: 'task-click', task: Task): void }>();
</script>

<template>
  <table class="list-table" data-testid="list-view">
    <thead>
      <tr>
        <th>ID</th>
        <th>Title</th>
        <th>State</th>
        <th>Tags</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="task in orderTasksForList(props.tasks)" :key="task.id" @click="emit('task-click', task)" style="cursor: pointer;">
        <td>#{{ task.id }}</td>
        <td>{{ task.title }}</td>
        <td>{{ task.state }}</td>
        <td>{{ task.tags.join(', ') || '—' }}</td>
      </tr>
    </tbody>
  </table>
</template>
