import { describe, it, expect } from 'vitest';
import { toSlug, toBranchName } from './slug';

describe('slug', () => {
  describe('toSlug', () => {
    it('英語タイトルをケバブケースに変換する', () => {
      expect(toSlug('User Authentication')).toBe(
        'user-authentication'
      );
    });

    it('大文字を小文字に変換する', () => {
      expect(toSlug('Add Login Endpoint')).toBe(
        'add-login-endpoint'
      );
    });

    it('ASCII以外の文字を除去する', () => {
      expect(toSlug('ユーザー認証機能の実装')).toBe('');
    });

    it('連続するスペースを1つのハイフンに変換する', () => {
      expect(toSlug('add   new   feature')).toBe(
        'add-new-feature'
      );
    });

    it('連続するハイフンを1つにまとめる', () => {
      expect(toSlug('add---new---feature')).toBe(
        'add-new-feature'
      );
    });

    it('前後のスペースを除去する', () => {
      expect(toSlug('  some task  ')).toBe('some-task');
    });

    it('特殊文字を除去する', () => {
      expect(toSlug('fix: bug #123!')).toBe('fix-bug-123');
    });

    it('空文字列を返す', () => {
      expect(toSlug('')).toBe('');
    });
  });

  describe('toBranchName', () => {
    it('タスクIDとタイトルからブランチ名を生成する', () => {
      expect(toBranchName(1, 'User Authentication')).toBe(
        'feature/task-1-user-authentication'
      );
    });

    it('スラッグが空の場合はIDのみのブランチ名を返す', () => {
      expect(toBranchName(5, 'ユーザー認証')).toBe(
        'feature/task-5'
      );
    });

    it('大きなIDでも正しく動作する', () => {
      expect(toBranchName(999, 'fix bug')).toBe(
        'feature/task-999-fix-bug'
      );
    });
  });
});
