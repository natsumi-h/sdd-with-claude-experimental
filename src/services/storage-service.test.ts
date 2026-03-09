import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { StorageService } from './storage-service';
import { TaskStatus } from '../models/task';
import { StorageError } from '../errors';

describe('StorageService', () => {
  let tmpDir: string;
  let service: StorageService;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'taskcli-test-'));
    service = new StorageService(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('load', () => {
    it('ファイルが存在しない場合、空のデータを返す', () => {
      const data = service.load();
      expect(data).toEqual({ nextId: 1, tasks: [] });
    });

    it('既存のデータを正しく読み込む', () => {
      const taskDir = path.join(tmpDir, '.task');
      fs.mkdirSync(taskDir, { recursive: true });
      const taskData = {
        nextId: 3,
        tasks: [
          {
            id: 1,
            title: 'Test task',
            status: TaskStatus.Open,
            branch: null,
            createdAt: '2025-01-01T00:00:00.000Z',
            updatedAt: '2025-01-01T00:00:00.000Z',
          },
        ],
      };
      fs.writeFileSync(
        path.join(taskDir, 'tasks.json'),
        JSON.stringify(taskData),
        'utf-8'
      );

      const data = service.load();
      expect(data.nextId).toBe(3);
      expect(data.tasks).toHaveLength(1);
      expect(data.tasks[0].title).toBe('Test task');
    });

    it('不正なJSONの場合、StorageErrorをスローする', () => {
      const taskDir = path.join(tmpDir, '.task');
      fs.mkdirSync(taskDir, { recursive: true });
      fs.writeFileSync(
        path.join(taskDir, 'tasks.json'),
        '{invalid json',
        'utf-8'
      );

      expect(() => service.load()).toThrow(StorageError);
    });
  });

  describe('save', () => {
    it('データをファイルに保存する', () => {
      const taskData = {
        nextId: 2,
        tasks: [
          {
            id: 1,
            title: 'Saved task',
            status: TaskStatus.Open,
            branch: null,
            createdAt: '2025-01-01T00:00:00.000Z',
            updatedAt: '2025-01-01T00:00:00.000Z',
          },
        ],
      };

      service.save(taskData);

      const filePath = path.join(tmpDir, '.task', 'tasks.json');
      expect(fs.existsSync(filePath)).toBe(true);

      const raw = fs.readFileSync(filePath, 'utf-8');
      const loaded = JSON.parse(raw);
      expect(loaded.nextId).toBe(2);
      expect(loaded.tasks[0].title).toBe('Saved task');
    });

    it('ディレクトリが存在しない場合、自動作成する', () => {
      const taskData = { nextId: 1, tasks: [] };
      service.save(taskData);

      const dirPath = path.join(tmpDir, '.task');
      expect(fs.existsSync(dirPath)).toBe(true);
    });

    it('一時ファイルが残らない（アトミック書き込み）', () => {
      const taskData = { nextId: 1, tasks: [] };
      service.save(taskData);

      const tmpFile = path.join(tmpDir, '.task', 'tasks.json.tmp');
      expect(fs.existsSync(tmpFile)).toBe(false);
    });
  });

  describe('getFilePath', () => {
    it('正しいファイルパスを返す', () => {
      const filePath = service.getFilePath();
      expect(filePath).toBe(
        path.join(tmpDir, '.task', 'tasks.json')
      );
    });
  });
});
