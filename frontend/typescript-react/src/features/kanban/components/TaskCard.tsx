import type { Task } from '../../types';

type TaskCardProps = {
  task: Task;
  onClick: (task: Task) => void;
};

export function TaskCard({ task, onClick }: TaskCardProps) {
  return (
    <button type="button" className="task-card" onClick={() => onClick(task)}>
      <h4>{task.title}</h4>
      <div className="task-meta">#{task.id} • {task.state}</div>
      <div className="task-tags">
        {task.tags.map((tag) => (
          <span key={`${task.id}-${tag}`} className="tag">{tag}</span>
        ))}
      </div>
    </button>
  );
}
