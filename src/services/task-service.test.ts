import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
} from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { TaskService } from './task-service';
import { StorageService } from './storage-service';
import { GitService } from './git-service';
import { TaskStatus } from '../models/task';
import {
  TaskNotFoundError,
  InvalidStatusTransitionError,
} from '../errors';

describe('TaskService', () => {
  let tmpDir: string;
  let storage: StorageService;
  let git: GitService;
  let service: TaskService;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(
      path.join(os.tmpdir(), 'taskcli-service-test-')
    );
    storage = new StorageService(tmpDir);
    git = new GitService(tmpDir);
    service = new TaskService(storage, git);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('addTask', () => {
    it('新しいタスクを作成する', () => {
      const task = service.addTask('テストタスク');

      expect(task.id).toBe(1);
      expect(task.title).toBe('テストタスク');
      expect(task.status).toBe(TaskStatus.Open);
      expect(task.branch).toBeNull();
    });

    it('連続でタスクを作成するとIDが増える', () => {
      const task1 = service.addTask('タスク1');
      const task2 = service.addTask('タスク2');

      expect(task1.id).toBe(1);
      expect(task2.id).toBe(2);
    });

    it('タスクがストレージに永続化される', () => {
      service.addTask('永続化テスト');

      const data = storage.load();
      expect(data.tasks).toHaveLength(1);
      expect(data.tasks[0].title).toBe('永続化テスト');
    });
  });

  describe('listTasks', () => {
    it('空のリストを返す', () => {
      const tasks = service.listTasks();
      expect(tasks).toHaveLength(0);
    });

    it('archivedを除外してタスクを返す', () => {
      service.addTask('task1');
      service.addTask('task2');

      // task1をアーカイブまで進める
      const data = storage.load();
      data.tasks[0].status = TaskStatus.Archived;
      storage.save(data);

      const tasks = service.listTasks();
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe('task2');
    });

    it('--allですべてのタスクを返す', () => {
      service.addTask('task1');
      service.addTask('task2');

      const data = storage.load();
      data.tasks[0].status = TaskStatus.Archived;
      storage.save(data);

      const tasks = service.listTasks({ all: true });
      expect(tasks).toHaveLength(2);
    });

    it('--statusでフィルタリングする', () => {
      service.addTask('task1');
      service.addTask('task2');

      const data = storage.load();
      data.tasks[0].status = TaskStatus.InProgress;
      storage.save(data);

      const tasks = service.listTasks({
        status: TaskStatus.InProgress,
      });
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe('task1');
    });
  });

  describe('getTask', () => {
    it('IDで1つのタスクを取得する', () => {
      service.addTask('取得テスト');
      const task = service.getTask(1);

      expect(task.title).toBe('取得テスト');
    });

    it('存在しないIDでTaskNotFoundErrorをスローする', () => {
      expect(() => service.getTask(999)).toThrow(
        TaskNotFoundError
      );
    });
  });

  describe('editTask', () => {
    it('タスクのタイトルを更新する', () => {
      service.addTask('古いタイトル');
      const task = service.editTask(1, '新しいタイトル');

      expect(task.title).toBe('新しいタイトル');
    });

    it('存在しないIDでTaskNotFoundErrorをスローする', () => {
      expect(() =>
        service.editTask(999, '更新')
      ).toThrow(TaskNotFoundError);
    });
  });

  describe('deleteTask', () => {
    it('タスクを削除する', () => {
      service.addTask('削除テスト');
      service.deleteTask(1);

      const data = storage.load();
      expect(data.tasks).toHaveLength(0);
    });

    it('存在しないIDでTaskNotFoundErrorをスローする', () => {
      expect(() => service.deleteTask(999)).toThrow(
        TaskNotFoundError
      );
    });
  });

  describe('startTask', () => {
    it('タスクのステータスをin_progressに変更する', async () => {
      service.addTask('開始テスト');
      const task = await service.startTask(1);

      expect(task.status).toBe(TaskStatus.InProgress);
    });

    it('Gitリポジトリでない場合、ブランチはnullのまま', async () => {
      service.addTask('Git外テスト');
      const task = await service.startTask(1);

      expect(task.branch).toBeNull();
    });

    it('存在しないIDでTaskNotFoundErrorをスローする', async () => {
      await expect(service.startTask(999)).rejects.toThrow(
        TaskNotFoundError
      );
    });

    it('in_progressのタスクを再度開始するとInvalidStatusTransitionErrorをスローする', async () => {
      service.addTask('二重開始テスト');
      await service.startTask(1);

      await expect(service.startTask(1)).rejects.toThrow(
        InvalidStatusTransitionError
      );
    });
  });

  describe('completeTask', () => {
    it('in_progressのタスクをcompletedに変更する', async () => {
      service.addTask('完了テスト');
      await service.startTask(1);
      const task = service.completeTask(1);

      expect(task.status).toBe(TaskStatus.Completed);
    });

    it('openのタスクを直接完了するとInvalidStatusTransitionErrorをスローする', () => {
      service.addTask('直接完了テスト');

      expect(() => service.completeTask(1)).toThrow(
        InvalidStatusTransitionError
      );
    });

    it('存在しないIDでTaskNotFoundErrorをスローする', () => {
      expect(() => service.completeTask(999)).toThrow(
        TaskNotFoundError
      );
    });
  });

  describe('archiveTask', () => {
    it('completedのタスクをarchivedに変更する', async () => {
      service.addTask('アーカイブテスト');
      await service.startTask(1);
      service.completeTask(1);
      const task = service.archiveTask(1);

      expect(task.status).toBe(TaskStatus.Archived);
    });

    it('openのタスクを直接アーカイブするとInvalidStatusTransitionErrorをスローする', () => {
      service.addTask('直接アーカイブテスト');

      expect(() => service.archiveTask(1)).toThrow(
        InvalidStatusTransitionError
      );
    });

    it('存在しないIDでTaskNotFoundErrorをスローする', () => {
      expect(() => service.archiveTask(999)).toThrow(
        TaskNotFoundError
      );
    });
  });
});
