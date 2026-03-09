import { Command } from 'commander';
import { TaskService } from '../services/task-service.js';
import { TaskNotFoundError } from '../errors.js';

export function registerEditCommand(
  program: Command,
  taskService: TaskService
): void {
  program
    .command('edit <id>')
    .description('タスクを編集する')
    .requiredOption('-t, --title <title>', '新しいタイトル')
    .action((idStr: string, options: { title: string }) => {
      const id = parseInt(idStr, 10);
      if (isNaN(id)) {
        console.error('タスクIDは数値で指定してください');
        process.exitCode = 1;
        return;
      }

      try {
        const task = taskService.editTask(id, options.title);
        console.log(
          `タスク #${task.id} を更新しました: ${task.title}`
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
        throw error;
      }
    });
}
