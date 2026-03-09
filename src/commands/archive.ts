import { Command } from 'commander';
import { TaskService } from '../services/task-service.js';
import {
  TaskNotFoundError,
  InvalidStatusTransitionError,
} from '../errors.js';

export function registerArchiveCommand(
  program: Command,
  taskService: TaskService
): void {
  program
    .command('archive <id>')
    .description('タスクをアーカイブする')
    .action((idStr: string) => {
      const id = parseInt(idStr, 10);
      if (isNaN(id)) {
        console.error('タスクIDは数値で指定してください');
        process.exitCode = 1;
        return;
      }

      try {
        const task = taskService.archiveTask(id);
        console.log(
          `タスク #${task.id} "${task.title}" をアーカイブしました`
        );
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
              'タスクのステータスが "completed" の場合のみアーカイブできます'
          );
          process.exitCode = 1;
          return;
        }
        throw error;
      }
    });
}
