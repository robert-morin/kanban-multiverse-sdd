<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import BoardView from './components/BoardView.vue';
import ListView from './components/ListView.vue';
import MetadataDisplay from './components/MetadataDisplay.vue';
import TaskModal from './components/TaskModal.vue';
import ViewModeSwitcher from './components/ViewModeSwitcher.vue';
import { useKanban } from './composables/useKanban';
import type { Task, WorkflowState } from '../../types';

const kanban = useKanban();
const modalOpen = ref(false);
const modalMode = ref<'create' | 'edit'>('create');
const selectedTask = ref<Task | null>(null);

onMounted(() => {
  void kanban.loadBoard();
});

function openCreateModal() {
  modalMode.value = 'create';
  selectedTask.value = null;
  modalOpen.value = true;
}

function openEditModal(task: Task) {
  modalMode.value = 'edit';
  selectedTask.value = task;
  modalOpen.value = true;
}

async function handleSave(payload: { title: string; description: string; state: WorkflowState; tags: string[] }) {
  try {
    if (modalMode.value === 'create') {
      await kanban.createTask({ title: payload.title, description: payload.description, tags: payload.tags });
    } else if (selectedTask.value) {
      await kanban.updateTask(selectedTask.value.id, payload);
    }
    modalOpen.value = false;
  } catch (err) {
    kanban.setError(err instanceof Error ? err.message : 'Unable to save task');
  }
}

async function handleDelete() {
  if (!selectedTask.value) return;
  try {
    await kanban.deleteTask(selectedTask.value.id);
    modalOpen.value = false;
  } catch (err) {
    kanban.setError(err instanceof Error ? err.message : 'Unable to delete task');
  }
}

function handleMove(taskId: number, state: WorkflowState) {
  void kanban.moveTask(taskId, state).catch((err) => kanban.setError(err instanceof Error ? err.message : 'Unable to move task'));
}

const tasks = computed(() => kanban.tasks.value);
const viewMode = computed(() => kanban.viewMode.value);
</script>

<template>
  <div class="kanban-shell">
    <header class="kanban-header">
      <div><h1>Kanban Board</h1></div>
      <div class="kanban-toolbar">
        <ViewModeSwitcher :value="viewMode" @change="kanban.setViewMode" />
        <button type="button" class="primary-button" @click="openCreateModal">+ New task</button>
      </div>
    </header>

    <MetadataDisplay :metadata="kanban.metadata.value" />
    <div v-if="kanban.loading.value" class="empty-state">Loading board…</div>
    <div v-else-if="kanban.error.value" class="empty-state" style="color: #dc2626;">{{ kanban.error.value }}</div>
    <template v-else>
      <BoardView v-if="viewMode === 'board'" :tasks="tasks" @task-click="openEditModal" @move-task="handleMove" />
      <ListView v-else :tasks="tasks" @task-click="openEditModal" />
    </template>

    <TaskModal
      :mode="modalMode"
      :task="selectedTask"
      :open="modalOpen"
      @close="modalOpen = false"
      @save="handleSave"
      @delete="handleDelete"
    />
  </div>
</template>
