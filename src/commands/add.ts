import { Command } from 'commander';
import { TaskService } from '../services/task-service.js';

export function registerAddCommand(
  program: Command,
  taskService: TaskService
): void {
  program
    .command('add <title>')
    .description('新しいタスクを作成する')
    .action((title: string) => {
      const task = taskService.addTask(title);
      console.log(`タスク #${task.id} を作成しました: ${task.title}`);
    });
}
