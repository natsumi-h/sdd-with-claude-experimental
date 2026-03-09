import {
  Task,
  TaskStatus,
  isValidTransition,
} from '../models/task.js';
import {
  TaskNotFoundError,
  InvalidStatusTransitionError,
} from '../errors.js';
import { StorageService } from './storage-service.js';
import { GitService } from './git-service.js';
import { toBranchName } from '../utils/slug.js';

export interface ListOptions {
  all?: boolean;
  status?: TaskStatus;
}

export class TaskService {
  constructor(
    private readonly storage: StorageService,
    private readonly git: GitService
  ) {}

  addTask(title: string): Task {
    const data = this.storage.load();
    const now = new Date().toISOString();
    const task: Task = {
      id: data.nextId,
      title,
      status: TaskStatus.Open,
      branch: null,
      createdAt: now,
      updatedAt: now,
    };
    data.nextId++;
    data.tasks.push(task);
    this.storage.save(data);
    return task;
  }

  listTasks(options: ListOptions = {}): Task[] {
    const data = this.storage.load();
    let tasks = data.tasks;

    if (options.status) {
      tasks = tasks.filter((t) => t.status === options.status);
    } else if (!options.all) {
      tasks = tasks.filter((t) => t.status !== TaskStatus.Archived);
    }

    return tasks;
  }

  getTask(id: number): Task {
    const data = this.storage.load();
    const task = data.tasks.find((t) => t.id === id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }
    return task;
  }

  editTask(id: number, title: string): Task {
    const data = this.storage.load();
    const task = data.tasks.find((t) => t.id === id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }
    task.title = title;
    task.updatedAt = new Date().toISOString();
    this.storage.save(data);
    return task;
  }

  deleteTask(id: number): void {
    const data = this.storage.load();
    const index = data.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new TaskNotFoundError(id);
    }
    data.tasks.splice(index, 1);
    this.storage.save(data);
  }

  async startTask(id: number): Promise<Task> {
    const data = this.storage.load();
    const task = data.tasks.find((t) => t.id === id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }

    if (!isValidTransition(task.status, TaskStatus.InProgress)) {
      throw new InvalidStatusTransitionError(
        task.status,
        TaskStatus.InProgress
      );
    }

    task.status = TaskStatus.InProgress;
    task.updatedAt = new Date().toISOString();

    const branchName = toBranchName(task.id, task.title);
    const isRepo = await this.git.isGitRepository();
    if (isRepo) {
      await this.git.createAndCheckoutBranch(branchName);
      task.branch = branchName;
    }

    this.storage.save(data);
    return task;
  }

  completeTask(id: number): Task {
    const data = this.storage.load();
    const task = data.tasks.find((t) => t.id === id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }

    if (!isValidTransition(task.status, TaskStatus.Completed)) {
      throw new InvalidStatusTransitionError(
        task.status,
        TaskStatus.Completed
      );
    }

    task.status = TaskStatus.Completed;
    task.updatedAt = new Date().toISOString();
    this.storage.save(data);
    return task;
  }

  archiveTask(id: number): Task {
    const data = this.storage.load();
    const task = data.tasks.find((t) => t.id === id);
    if (!task) {
      throw new TaskNotFoundError(id);
    }

    if (!isValidTransition(task.status, TaskStatus.Archived)) {
      throw new InvalidStatusTransitionError(
        task.status,
        TaskStatus.Archived
      );
    }

    task.status = TaskStatus.Archived;
    task.updatedAt = new Date().toISOString();
    this.storage.save(data);
    return task;
  }
}
