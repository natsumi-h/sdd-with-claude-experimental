import { Command } from 'commander';
import { TaskService } from '../services/task-service.js';
import { TaskNotFoundError } from '../errors.js';
import { formatTaskDetail } from '../utils/formatter.js';

export function registerShowCommand(
  program: Command,
  taskService: TaskService
): void {
  program
    .command('show <id>')
    .description('タスクの詳細を表示する')
    .action((idStr: string) => {
      const id = parseInt(idStr, 10);
      if (isNaN(id)) {
        console.error('タスクIDは数値で指定してください');
        process.exitCode = 1;
        return;
      }

      try {
        const task = taskService.getTask(id);
        console.log(formatTaskDetail(task));
      } catch (error) {
        if (error instanceof TaskNotFoundError) {
          console.error(
            `${error.message}\n` +
              '`task list --all` で利用可能なタスクを確認してください'
          );
          process.exitCode = 1;
          return;
        }
        throw error;
      }
    });
}
