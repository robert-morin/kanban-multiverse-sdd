import { useEffect, useRef, useState } from 'react';
import type { Task, WorkflowState } from '../../types';

type TaskModalProps = {
  mode: 'create' | 'edit';
  task: Partial<Task> | null;
  open: boolean;
  onClose: () => void;
  onSave: (payload: { title: string; description: string; state: WorkflowState; tags: string[] }) => void;
  onDelete?: () => void;
};

const states: WorkflowState[] = ['To Do', 'In Progress', 'Done'];

export function TaskModal({ mode, task, open, onClose, onSave, onDelete }: TaskModalProps) {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [state, setState] = useState<WorkflowState>((task?.state as WorkflowState) ?? 'To Do');
  const [tagsInput, setTagsInput] = useState((task?.tags ?? []).join(', '));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setTitle(task?.title ?? '');
    setDescription(task?.description ?? '');
    setState((task?.state as WorkflowState) ?? 'To Do');
    setTagsInput((task?.tags ?? []).join(', '));
    setErrors({});
  }, [task, open]);

  useEffect(() => {
    if (!open) return undefined;

    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    titleInputRef.current?.focus();

    return () => {
      if (previouslyFocusedRef.current?.isConnected) previouslyFocusedRef.current.focus();
      previouslyFocusedRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  function validate() {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = 'Title is required.';
    else if (title.trim().length > 200) nextErrors.title = 'Title must be 200 characters or fewer.';
    if (description.length > 2000) nextErrors.description = 'Description is too long.';
    const normalizedTags = tagsInput.split(',').map((tag) => tag.trim()).filter(Boolean);
    const duplicate = normalizedTags.find((tag, index) => normalizedTags.findIndex((item) => item.toLowerCase() === tag.toLowerCase()) !== index);
    if (duplicate) nextErrors.tags = `Duplicate tag: ${duplicate}`;
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    onSave({
      title: title.trim(),
      description,
      state,
      tags: tagsInput.split(',').map((tag) => tag.trim()).filter(Boolean),
    });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={mode === 'create' ? 'Create task' : 'Edit task'}>
      <div className="modal">
        <div className="modal-header">
          <h2>{mode === 'create' ? 'Create task' : 'Edit task'}</h2>
          <button type="button" className="secondary-button" onClick={onClose}>Close</button>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="task-title">Title</label>
            <input ref={titleInputRef} id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} aria-describedby={errors.title ? 'task-title-error' : undefined} />
            {errors.title && <span id="task-title-error" className="error-text">{errors.title}</span>}
          </div>

          <div className="field">
            <label htmlFor="task-description">Description</label>
            <textarea id="task-description" value={description} onChange={(e) => setDescription(e.target.value)} aria-describedby={errors.description ? 'task-description-error' : undefined} />
            {errors.description && <span id="task-description-error" className="error-text">{errors.description}</span>}
          </div>

          <div className="field">
            <label htmlFor="task-state">State</label>
            <select id="task-state" value={state} onChange={(e) => setState(e.target.value as WorkflowState)}>
              {states.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="task-tags">Tags</label>
            <input id="task-tags" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} aria-describedby={errors.tags ? 'task-tags-error' : undefined} />
            {errors.tags && <span id="task-tags-error" className="error-text">{errors.tags}</span>}
          </div>

          <div className="field read-only">
            <label>ID</label>
            <input value={task?.id ?? 'New task'} readOnly />
          </div>

          <div className="field read-only">
            <label>Created</label>
            <input value={task?.createdAt ?? ''} readOnly />
          </div>

          <div className="field read-only">
            <label>Updated</label>
            <input value={task?.updatedAt ?? ''} readOnly />
          </div>
        </div>

        <div className="modal-actions">
          <div className="button-row">
            {mode === 'edit' && onDelete && (
              <button type="button" className="danger-button" onClick={onDelete}>Delete</button>
            )}
          </div>
          <div className="button-row">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button type="button" className="primary-button" onClick={handleSave}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
