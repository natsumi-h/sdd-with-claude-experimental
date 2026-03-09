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
import simpleGit from 'simple-git';
import { GitService } from './git-service';

describe('GitService', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(
      path.join(os.tmpdir(), 'taskcli-git-test-')
    );
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('isGitRepository', () => {
    it('Gitリポジトリでない場合、falseを返す', async () => {
      const service = new GitService(tmpDir);
      const result = await service.isGitRepository();
      expect(result).toBe(false);
    });

    it('Gitリポジトリの場合、trueを返す', async () => {
      await simpleGit(tmpDir).init();
      const service = new GitService(tmpDir);
      const result = await service.isGitRepository();
      expect(result).toBe(true);
    });
  });

  describe('createAndCheckoutBranch', () => {
    it('Gitリポジトリでない場合、何もしない', async () => {
      const service = new GitService(tmpDir);
      await expect(
        service.createAndCheckoutBranch('feature/test')
      ).resolves.toBeUndefined();
    });

    it('新しいブランチを作成してチェックアウトする', async () => {
      const git = simpleGit(tmpDir);
      await git.init();
      // 初回コミットが必要（ブランチ作成のため）
      const dummyFile = path.join(tmpDir, 'dummy.txt');
      fs.writeFileSync(dummyFile, 'dummy', 'utf-8');
      await git.add('dummy.txt');
      await git.commit('initial commit');

      const service = new GitService(tmpDir);
      await service.createAndCheckoutBranch('feature/test-branch');

      const branch = await git.revparse(['--abbrev-ref', 'HEAD']);
      expect(branch.trim()).toBe('feature/test-branch');
    });

    it('既存のブランチにチェックアウトする', async () => {
      const git = simpleGit(tmpDir);
      await git.init();
      const dummyFile = path.join(tmpDir, 'dummy.txt');
      fs.writeFileSync(dummyFile, 'dummy', 'utf-8');
      await git.add('dummy.txt');
      await git.commit('initial commit');

      // ブランチを作成して戻る
      await git.checkoutLocalBranch('feature/existing');
      await git.checkout('main');

      const service = new GitService(tmpDir);
      await service.createAndCheckoutBranch('feature/existing');

      const branch = await git.revparse(['--abbrev-ref', 'HEAD']);
      expect(branch.trim()).toBe('feature/existing');
    });
  });

  describe('getCurrentBranch', () => {
    it('Gitリポジトリでない場合、nullを返す', async () => {
      const service = new GitService(tmpDir);
      const result = await service.getCurrentBranch();
      expect(result).toBeNull();
    });

    it('現在のブランチ名を返す', async () => {
      const git = simpleGit(tmpDir);
      await git.init();
      const dummyFile = path.join(tmpDir, 'dummy.txt');
      fs.writeFileSync(dummyFile, 'dummy', 'utf-8');
      await git.add('dummy.txt');
      await git.commit('initial commit');

      const service = new GitService(tmpDir);
      const branch = await service.getCurrentBranch();
      expect(branch).toBe('main');
    });
  });
});
