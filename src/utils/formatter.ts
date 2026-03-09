import chalk from 'chalk';
import Table from 'cli-table3';
import { Task, TaskStatus } from '../models/task.js';

const STATUS_COLORS: Record<TaskStatus, (text: string) => string> = {
  [TaskStatus.Open]: (text: string) => text,
  [TaskStatus.InProgress]: chalk.yellow,
  [TaskStatus.Completed]: chalk.green,
  [TaskStatus.Archived]: chalk.gray,
};

export function colorizeStatus(status: TaskStatus): string {
  const colorFn = STATUS_COLORS[status];
  return colorFn(status);
}

export function formatTaskTable(tasks: Task[]): string {
  if (tasks.length === 0) {
    return 'タスクがありません';
  }

  const table = new Table({
    head: ['ID', 'Status', 'Title', 'Branch'],
    style: { head: ['cyan'] },
  });

  for (const task of tasks) {
    table.push([
      task.id.toString(),
      colorizeStatus(task.status),
      task.title,
      task.branch ?? '-',
    ]);
  }

  return table.toString();
}

export function formatTaskDetail(task: Task): string {
  const lines = [
    `ID:        ${task.id}`,
    `Title:     ${task.title}`,
    `Status:    ${colorizeStatus(task.status)}`,
    `Branch:    ${task.branch ?? '-'}`,
    `Created:   ${task.createdAt}`,
    `Updated:   ${task.updatedAt}`,
  ];
  return lines.join('\n');
}
