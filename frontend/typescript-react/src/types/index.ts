export type WorkflowState = 'To Do' | 'In Progress' | 'Done';
export type ViewMode = 'board' | 'list';

export interface Task {
  id: number;
  title: string;
  description: string;
  state: WorkflowState;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

export interface Board {
  states: WorkflowState[];
  tasks: Task[];
}

export interface TechnologyMetadata {
  frontendName: string;
  frontendFrameworkVersion: string;
  frontendApplicationVersion: string;
  backendName: string;
  backendFrameworkVersion: string;
  backendApplicationVersion: string;
}
