import { Command } from 'commander';
import { TaskService } from '../services/task-service.js';
import {
  TaskNotFoundError,
  InvalidStatusTransitionError,
} from '../errors.js';

export function registerDoneCommand(
  program: Command,
  taskService: TaskService
): void {
  program
    .command('done <id>')
    .description('タスクを完了する')
    .action((idStr: string) => {
      const id = parseInt(idStr, 10);
      if (isNaN(id)) {
        console.error('タスクIDは数値で指定してください');
        process.exitCode = 1;
        return;
      }

      try {
        const task = taskService.completeTask(id);
        console.log(
          `タスク #${task.id} "${task.title}" を完了しました`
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
              'タスクのステータスが "in_progress" の場合のみ完了できます'
          );
          process.exitCode = 1;
          return;
        }
        throw error;
      }
    });
}
