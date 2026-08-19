<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { Task, WorkflowState } from '../../types';

const props = defineProps<{ mode: 'create' | 'edit'; task: Partial<Task> | null; open: boolean }>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'save', payload: { title: string; description: string; state: WorkflowState; tags: string[] }): void; (e: 'delete'): void }>();

const states: WorkflowState[] = ['To Do', 'In Progress', 'Done'];
const title = ref('');
const description = ref('');
const state = ref<WorkflowState>('To Do');
const tagsInput = ref('');
const errors = ref<Record<string, string>>({});

watch(() => props.task, () => {
  title.value = props.task?.title ?? '';
  description.value = props.task?.description ?? '';
  state.value = (props.task?.state as WorkflowState) ?? 'To Do';
  tagsInput.value = (props.task?.tags ?? []).join(', ');
  errors.value = {};
}, { immediate: true });

function validate() {
  const nextErrors: Record<string, string> = {};
  if (!title.value.trim()) nextErrors.title = 'Title is required.';
  else if (title.value.trim().length > 200) nextErrors.title = 'Title must be 200 characters or fewer.';
  if (description.value.length > 2000) nextErrors.description = 'Description is too long.';
  const tags = tagsInput.value.split(',').map((tag) => tag.trim()).filter(Boolean);
  const duplicate = tags.find((tag, index) => tags.findIndex((item) => item.toLowerCase() === tag.toLowerCase()) !== index);
  if (duplicate) nextErrors.tags = `Duplicate tag: ${duplicate}`;
  errors.value = nextErrors;
  return Object.keys(nextErrors).length === 0;
}

function handleSave() {
  if (!validate()) return;
  emit('save', {
    title: title.value.trim(),
    description: description.value,
    state: state.value,
    tags: tagsInput.value.split(',').map((tag) => tag.trim()).filter(Boolean),
  });
}

function handleDelete() {
  if (window.confirm('Delete this task?')) emit('delete');
}

const modalTitle = computed(() => (props.mode === 'create' ? 'Create task' : 'Edit task'));

</script>

<template>
  <div v-if="props.open" class="modal-backdrop" role="dialog" aria-modal="true" :aria-label="modalTitle">
    <div class="modal">
      <div class="modal-header">
        <h2>{{ modalTitle }}</h2>
        <button type="button" class="secondary-button" @click="emit('close')">Close</button>
      </div>

      <div class="form-grid">
        <div class="field">
          <label for="task-title">Title</label>
          <input id="task-title" v-model="title" />
          <span v-if="errors.title" class="error-text">{{ errors.title }}</span>
        </div>

        <div class="field">
          <label for="task-description">Description</label>
          <textarea id="task-description" v-model="description" />
          <span v-if="errors.description" class="error-text">{{ errors.description }}</span>
        </div>

        <div class="field">
          <label for="task-state">State</label>
          <select id="task-state" v-model="state">
            <option v-for="option in states" :key="option" :value="option">{{ option }}</option>
          </select>
        </div>

        <div class="field">
          <label for="task-tags">Tags</label>
          <input id="task-tags" v-model="tagsInput" />
          <span v-if="errors.tags" class="error-text">{{ errors.tags }}</span>
        </div>

        <div class="field read-only">
          <label>ID</label>
          <input :value="props.task?.id ?? 'New task'" readonly />
        </div>

        <div class="field read-only">
          <label>Created</label>
          <input :value="props.task?.createdAt ?? ''" readonly />
        </div>

        <div class="field read-only">
          <label>Updated</label>
          <input :value="props.task?.updatedAt ?? ''" readonly />
        </div>
      </div>

      <div class="modal-actions">
        <div class="button-row">
          <button v-if="props.mode === 'edit'" type="button" class="danger-button" @click="handleDelete">Delete</button>
        </div>
        <div class="button-row">
          <button type="button" class="secondary-button" @click="emit('close')">Cancel</button>
          <button type="button" class="primary-button" @click="handleSave">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>
