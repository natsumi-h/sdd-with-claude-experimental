import fs from 'node:fs';
import path from 'node:path';
import { Task } from '../models/task.js';
import { StorageError } from '../errors.js';

const DEFAULT_DIR = '.task';
const DEFAULT_FILE = 'tasks.json';

export interface TaskData {
  nextId: number;
  tasks: Task[];
}

export class StorageService {
  private readonly filePath: string;
  private readonly dirPath: string;

  constructor(basePath: string = process.cwd()) {
    this.dirPath = path.join(basePath, DEFAULT_DIR);
    this.filePath = path.join(this.dirPath, DEFAULT_FILE);
  }

  load(): TaskData {
    try {
      if (!fs.existsSync(this.filePath)) {
        return { nextId: 1, tasks: [] };
      }
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(raw) as TaskData;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new StorageError(
          `タスクデータの読み込みに失敗しました: ${this.filePath} のJSONが不正です`
        );
      }
      throw new StorageError(
        `タスクデータの読み込みに失敗しました: ${(error as Error).message}`
      );
    }
  }

  save(data: TaskData): void {
    try {
      if (!fs.existsSync(this.dirPath)) {
        fs.mkdirSync(this.dirPath, { recursive: true });
      }

      const tmpPath = this.filePath + '.tmp';
      const json = JSON.stringify(data, null, 2);
      fs.writeFileSync(tmpPath, json, 'utf-8');
      fs.renameSync(tmpPath, this.filePath);
    } catch (error) {
      throw new StorageError(
        `タスクデータの保存に失敗しました: ${(error as Error).message}`
      );
    }
  }

  getFilePath(): string {
    return this.filePath;
  }
}
