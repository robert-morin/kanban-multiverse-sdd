import React from 'react';
import ReactDOM from 'react-dom/client';
import '../../shared/styles/global.css';
import '../../shared/styles/kanban.css';
import '../../shared/styles/modal.css';
import { KanbanApp } from './features/kanban/KanbanApp';
import { TaskProvider } from './features/kanban/context/TaskContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TaskProvider>
      <KanbanApp />
    </TaskProvider>
  </React.StrictMode>,
);
