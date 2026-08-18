import type { Task } from '../../types';
import { orderTasksForList } from '../utils/ordering';

type ListViewProps = {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
};

export function ListView({ tasks, onTaskClick }: ListViewProps) {
  const ordered = orderTasksForList(tasks);

  return (
    <table className="list-table" data-testid="list-view">
      <thead>
        <tr>
          <th>ID</th>
          <th>Title</th>
          <th>State</th>
          <th>Tags</th>
        </tr>
      </thead>
      <tbody>
        {ordered.map((task) => (
          <tr key={task.id} onClick={() => onTaskClick(task)} style={{ cursor: 'pointer' }}>
            <td>#{task.id}</td>
            <td>{task.title}</td>
            <td>{task.state}</td>
            <td>{task.tags.join(', ') || '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
