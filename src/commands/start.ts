import { Command } from 'commander';
import { TaskService } from '../services/task-service.js';
import {
  TaskNotFoundError,
  InvalidStatusTransitionError,
} from '../errors.js';

export function registerStartCommand(
  program: Command,
  taskService: TaskService
): void {
  program
    .command('start <id>')
    .description('タスクを開始する（ブランチを自動作成）')
    .action(async (idStr: string) => {
      const id = parseInt(idStr, 10);
      if (isNaN(id)) {
        console.error('タスクIDは数値で指定してください');
        process.exitCode = 1;
        return;
      }

      try {
        const task = await taskService.startTask(id);
        console.log(`タスク #${task.id} を開始しました`);
        if (task.branch) {
          console.log(`ブランチ '${task.branch}' を作成しました`);
        }
      } catch (error) {
        if (error instanceof TaskNotFoundError) {
          console.error(
            `${error.message}\n` +
              '`task list --all` で利用可能なタスクを確認してください'
          );
          process.exitCode = 1;
          return;
        }
        if (error instanceof InvalidStatusTransitionError) {
          console.error(
            `${error.message}\n` +
              'タスクのステータスが "open" の場合のみ開始できます'
          );
          process.exitCode = 1;
          return;
        }
        throw error;
      }
    });
}
