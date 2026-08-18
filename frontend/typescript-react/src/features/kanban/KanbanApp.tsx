import { useEffect, useMemo, useState } from 'react';
import type { Task, WorkflowState } from '../../types';
import { useTaskContext } from './context/TaskContext';
import { BoardView } from './components/BoardView';
import { ListView } from './components/ListView';
import { MetadataDisplay } from './components/MetadataDisplay';
import { TaskModal } from './components/TaskModal';
import { ViewModeSwitcher } from './components/ViewModeSwitcher';

export function KanbanApp() {
  const { tasks, metadata, loading, error, viewMode, setViewMode, loadBoard, createTask, updateTask, deleteTask, moveTask } = useTaskContext();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  const visibleTasks = useMemo(() => tasks, [tasks]);

  function openCreateModal() {
    setModalMode('create');
    setSelectedTask(null);
    setModalOpen(true);
  }

  function openEditModal(task: Task) {
    setModalMode('edit');
    setSelectedTask(task);
    setModalOpen(true);
  }

  async function handleSave(payload: { title: string; description: string; state: WorkflowState; tags: string[] }) {
    if (modalMode === 'create') {
      await createTask({ title: payload.title, description: payload.description, tags: payload.tags });
    } else if (selectedTask) {
      await updateTask(selectedTask.id, { ...payload, id: selectedTask.id });
    }
    setModalOpen(false);
  }

  async function handleDelete() {
    if (selectedTask) {
      await deleteTask(selectedTask.id);
      setModalOpen(false);
    }
  }

  return (
    <div className="kanban-shell">
      <header className="kanban-header">
        <div>
          <h1>Kanban Board</h1>
        </div>
        <div className="kanban-toolbar">
          <ViewModeSwitcher value={viewMode} onChange={setViewMode} />
          <button type="button" className="primary-button" onClick={openCreateModal}>+ New task</button>
        </div>
      </header>

      <MetadataDisplay metadata={metadata} />

      {loading && <div className="empty-state">Loading board…</div>}
      {error && <div className="empty-state" style={{ color: '#dc2626' }}>{error}</div>}

      {!loading && !error && (
        <>
          {viewMode === 'board' ? (
            <BoardView tasks={visibleTasks} onTaskClick={openEditModal} onMoveTask={(id, state) => void moveTask(id, state)} />
          ) : (
            <ListView tasks={visibleTasks} onTaskClick={openEditModal} />
          )}
        </>
      )}

      <TaskModal
        mode={modalMode}
        task={selectedTask}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        onDelete={modalMode === 'edit' ? handleDelete : undefined}
      />
    </div>
  );
}
