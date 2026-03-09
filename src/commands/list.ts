import { Command } from 'commander';
import { TaskService } from '../services/task-service.js';
import { TaskStatus } from '../models/task.js';
import { formatTaskTable } from '../utils/formatter.js';

export function registerListCommand(
  program: Command,
  taskService: TaskService
): void {
  program
    .command('list')
    .description('タスク一覧を表示する')
    .option('-a, --all', 'アーカイブ済みを含む全タスクを表示')
    .option(
      '-s, --status <status>',
      'ステータスで絞り込み (open, in_progress, completed, archived)'
    )
    .action((options: { all?: boolean; status?: string }) => {
      const status = options.status as TaskStatus | undefined;
      if (
        status &&
        !Object.values(TaskStatus).includes(status)
      ) {
        console.error(
          `無効なステータスです: ${options.status}\n` +
            `有効な値: ${Object.values(TaskStatus).join(', ')}`
        );
        process.exitCode = 1;
        return;
      }

      const tasks = taskService.listTasks({
        all: options.all,
        status,
      });
      console.log(formatTaskTable(tasks));
    });
}
