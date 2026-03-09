#!/usr/bin/env node

import { Command } from 'commander';
import { StorageService } from './services/storage-service.js';
import { GitService } from './services/git-service.js';
import { TaskService } from './services/task-service.js';
import { registerAddCommand } from './commands/add.js';
import { registerListCommand } from './commands/list.js';
import { registerShowCommand } from './commands/show.js';
import { registerEditCommand } from './commands/edit.js';
import { registerDeleteCommand } from './commands/delete.js';
import { registerStartCommand } from './commands/start.js';
import { registerDoneCommand } from './commands/done.js';
import { registerArchiveCommand } from './commands/archive.js';

const program = new Command();

program
  .name('task')
  .description('TaskCLI - Gitと一体化したタスク管理CLIツール')
  .version('0.1.0');

const storage = new StorageService();
const git = new GitService();
const taskService = new TaskService(storage, git);

registerAddCommand(program, taskService);
registerListCommand(program, taskService);
registerShowCommand(program, taskService);
registerEditCommand(program, taskService);
registerDeleteCommand(program, taskService);
registerStartCommand(program, taskService);
registerDoneCommand(program, taskService);
registerArchiveCommand(program, taskService);

program.parse();
