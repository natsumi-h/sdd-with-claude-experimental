import { Command } from 'commander';
import readline from 'node:readline';
import { TaskService } from '../services/task-service.js';
import { TaskNotFoundError } from '../errors.js';

function confirm(message: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(`${message} (y/N): `, (answer) => {
      rl.close();
      resolve(answer.toLowerCase() === 'y');
    });
  });
}

export function registerDeleteCommand(
  program: Command,
  taskService: TaskService
): void {
  program
    .command('delete <id>')
    .description('タスクを削除する')
    .option('-y, --yes', '確認をスキップする')
    .action(async (idStr: string, options: { yes?: boolean }) => {
      const id = parseInt(idStr, 10);
      if (isNaN(id)) {
        console.error('タスクIDは数値で指定してください');
        process.exitCode = 1;
        return;
      }

      try {
        const task = taskService.getTask(id);

        if (!options.yes) {
          const confirmed = await confirm(
            `タスク #${task.id} "${task.title}" を削除しますか？`
          );
          if (!confirmed) {
            console.log('削除をキャンセルしました');
            return;
          }
        }

        taskService.deleteTask(id);
        console.log(
          `タスク #${id} "${task.title}" を削除しました`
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
