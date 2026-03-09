export enum TaskStatus {
  Open = 'open',
  InProgress = 'in_progress',
  Completed = 'completed',
  Archived = 'archived',
}

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  branch: string | null;
  createdAt: string;
  updatedAt: string;
}

export const VALID_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  [TaskStatus.Open]: [TaskStatus.InProgress],
  [TaskStatus.InProgress]: [TaskStatus.Completed],
  [TaskStatus.Completed]: [TaskStatus.Archived],
  [TaskStatus.Archived]: [],
};

export function isValidTransition(
  from: TaskStatus,
  to: TaskStatus
): boolean {
  return VALID_TRANSITIONS[from].includes(to);
}
