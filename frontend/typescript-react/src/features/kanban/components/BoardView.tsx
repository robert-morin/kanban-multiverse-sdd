import type { Task, WorkflowState } from '../../types';
import { orderTasksForBoard } from '../utils/ordering';
import { TaskCard } from './TaskCard';

type BoardViewProps = {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onMoveTask?: (taskId: number, state: WorkflowState) => void;
};

const states: WorkflowState[] = ['To Do', 'In Progress', 'Done'];

export function BoardView({ tasks, onTaskClick, onMoveTask }: BoardViewProps) {
  const ordered = orderTasksForBoard(tasks);

  return (
    <div className="board-columns" data-testid="board-view">
      {states.map((state) => (
        <div key={state} className="board-column" data-testid={`board-column-${state}`}>
          <div className="column-header">
            <span>{state}</span>
            <span className={`state-chip ${state === 'To Do' ? 'todo' : state === 'In Progress' ? 'inprogress' : 'done'}`}>
              {ordered[state].length}
            </span>
          </div>
          {ordered[state].length === 0 ? (
            <div className="empty-state">No tasks in {state}</div>
          ) : (
            ordered[state].map((task) => (
              <TaskCard key={task.id} task={task} onClick={onTaskClick} />
            ))
          )}
          {onMoveTask && (
            <div className="task-meta">
              <button type="button" className="secondary-button" onClick={() => onMoveTask(ordered[state][0]?.id ?? 0, state)}>
                Move first
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
