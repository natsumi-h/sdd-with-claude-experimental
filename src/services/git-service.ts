import simpleGit, { SimpleGit } from 'simple-git';
import { GitOperationError } from '../errors.js';

export class GitService {
  private git: SimpleGit;
  constructor(basePath: string = process.cwd()) {
    this.git = simpleGit(basePath);
  }

  async isGitRepository(): Promise<boolean> {
    try {
      await this.git.revparse(['--is-inside-work-tree']);
      return true;
    } catch {
      return false;
    }
  }

  async createAndCheckoutBranch(branchName: string): Promise<void> {
    try {
      const isRepo = await this.isGitRepository();
      if (!isRepo) {
        return;
      }

      const branches = await this.git.branchLocal();
      if (branches.all.includes(branchName)) {
        await this.git.checkout(branchName);
      } else {
        await this.git.checkoutLocalBranch(branchName);
      }
    } catch (error) {
      throw new GitOperationError(
        `ブランチ '${branchName}' の操作に失敗しました: ${(error as Error).message}`
      );
    }
  }

  async getCurrentBranch(): Promise<string | null> {
    try {
      const isRepo = await this.isGitRepository();
      if (!isRepo) {
        return null;
      }
      const branch = await this.git.revparse(['--abbrev-ref', 'HEAD']);
      return branch.trim();
    } catch {
      return null;
    }
  }
}
