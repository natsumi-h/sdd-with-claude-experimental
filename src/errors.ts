import { TaskStatus } from './models/task.js';

export class TaskNotFoundError extends Error {
  constructor(public readonly taskId: number) {
    super(`タスク #${taskId} が見つかりません`);
    this.name = 'TaskNotFoundError';
  }
}

export class InvalidStatusTransitionError extends Error {
  constructor(
    public readonly from: TaskStatus,
    public readonly to: TaskStatus
  ) {
    super(
      `ステータスを '${from}' から '${to}' に変更できません`
    );
    this.name = 'InvalidStatusTransitionError';
  }
}

export class StorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StorageError';
  }
}

export class GitOperationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GitOperationError';
  }
}
