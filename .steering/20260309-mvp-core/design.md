# 設計書

## アーキテクチャ概要

レイヤードアーキテクチャを採用。CLI層、サービス層、データ層の3層構造で責務を分離する。

```
┌──────────────────────────────────┐
│  CLI Layer (Commander.js)        │  コマンド解析・ユーザー対話
│  src/commands/*.ts               │
├──────────────────────────────────┤
│  Service Layer                   │  ビジネスロジック
│  src/services/task-service.ts    │
├──────────────────────────────────┤
│  Data Layer                      │  永続化・外部システム連携
│  src/services/storage-service.ts │  JSON読み書き
│  src/services/git-service.ts     │  Git操作
└──────────────────────────────────┘
```

## コンポーネント設計

### 1. CLI Layer (`src/cli.ts` + `src/commands/`)

**責務**:
- Commander.jsによるコマンド・オプション定義
- ユーザー入力のパース
- TaskServiceの呼び出し
- 出力のフォーマットと表示

**実装の要点**:
- エントリポイント `src/cli.ts` でCommander.jsのプログラムを定義
- 各コマンドは `src/commands/` 以下に分離
- `package.json` の `bin` フィールドで `task` コマンドを登録

### 2. TaskService (`src/services/task-service.ts`)

**責務**:
- タスクのCRUD操作のビジネスロジック
- ステータス遷移の検証
- ID採番
- Git連携の呼び出し

**実装の要点**:
- StorageServiceとGitServiceをコンストラクタで受け取る（依存性注入）
- ステータス遷移ルールを明確に定義
- エラー時にカスタムエラーをスロー

### 3. StorageService (`src/services/storage-service.ts`)

**責務**:
- `.task/tasks.json` の読み書き
- アトミック書き込み（一時ファイル経由）
- ディレクトリ・ファイルの初期化

**実装の要点**:
- ファイルが存在しない場合は自動作成
- 書き込みは一時ファイルに書いてからリネーム（データ破損防止）
- Node.js `fs` モジュールを使用

### 4. GitService (`src/services/git-service.ts`)

**責務**:
- Gitリポジトリの検出
- ブランチの作成・チェックアウト
- 現在のブランチ取得

**実装の要点**:
- `simple-git` ライブラリを使用
- Gitリポジトリでない場合は操作をスキップ（エラーにしない）
- ブランチの存在確認後に作成またはチェックアウト

### 5. Task Model (`src/models/task.ts`)

**責務**:
- タスクの型定義（TypeScript interface）
- ステータスの列挙型定義
- ステータス遷移マップの定義

**実装の要点**:
- `Task` インターフェースにID、タイトル、ステータス、ブランチ名、作成日時、更新日時を含める
- `TaskStatus` 列挙型で4つのステータスを定義

### 6. Utilities (`src/utils/`)

**責務**:
- スラッグ生成（タイトル→ケバブケース変換）
- テーブルフォーマット
- カラー表示

**実装の要点**:
- `chalk` でカラー表示
- `cli-table3` でテーブル表示
- スラッグ生成はASCII文字以外を除去し、ケバブケースに変換

## データフロー

### タスク作成 (`task add`)
```
1. CLI: コマンド引数からタイトルを取得
2. TaskService.addTask(title): 新しいTaskオブジェクトを生成（ID自動採番）
3. StorageService.save(tasks): tasks.jsonに書き込み
4. CLI: 作成結果を表示
```

### タスク開始 (`task start`)
```
1. CLI: コマンド引数からIDを取得
2. TaskService.startTask(id):
   a. StorageService.load()でタスク読み込み
   b. ステータス遷移を検証（open → in_progress）
   c. GitService.createBranch(branchName)でブランチ作成
   d. タスクにブランチ名を記録
   e. StorageService.save(tasks)で保存
3. CLI: 開始結果を表示
```

### タスク一覧 (`task list`)
```
1. CLI: オプション（--all, --status）を取得
2. TaskService.listTasks(options): タスク一覧を取得
3. CLI: テーブルフォーマットで色付き表示
```

## エラーハンドリング戦略

### カスタムエラークラス

```typescript
// src/errors.ts
export class TaskNotFoundError extends Error { taskId: number }
export class InvalidStatusTransitionError extends Error { from: TaskStatus, to: TaskStatus }
export class StorageError extends Error { }
export class GitOperationError extends Error { }
```

### エラーハンドリングパターン

- サービス層: カスタムエラーをスロー
- CLI層: エラーをキャッチして、ユーザーフレンドリーなメッセージを表示
- エラーメッセージは「何が起きたか」「なぜか」「どうすればいいか」の3要素を含める

## テスト戦略

### ユニットテスト
- TaskService: CRUD操作、ステータス遷移の正常系・異常系
- StorageService: 読み書き、ファイル不在時の初期化
- GitService: ブランチ作成、リポジトリ不在時のスキップ
- スラッグ生成ユーティリティ

### 統合テスト
- CLI → TaskService → StorageService の一連のフロー
- テスト用の一時ディレクトリを使い、実ファイルの読み書きを検証

## 依存ライブラリ

```json
{
  "dependencies": {
    "commander": "^12.0.0",
    "chalk": "^5.3.0",
    "cli-table3": "^0.6.5",
    "simple-git": "^3.27.0"
  }
}
```

## ディレクトリ構造

```
src/
├── cli.ts                    # CLIエントリポイント
├── commands/
│   ├── add.ts                # task add
│   ├── list.ts               # task list
│   ├── show.ts               # task show
│   ├── edit.ts               # task edit
│   ├── delete.ts             # task delete
│   ├── start.ts              # task start
│   ├── done.ts               # task done
│   └── archive.ts            # task archive
├── models/
│   └── task.ts               # Task型定義・ステータス定義
├── services/
│   ├── task-service.ts       # ビジネスロジック
│   ├── storage-service.ts    # JSON永続化
│   └── git-service.ts        # Git操作
├── errors.ts                 # カスタムエラー
└── utils/
    ├── slug.ts               # スラッグ生成
    └── formatter.ts          # テーブル・カラー表示
tests/
├── services/
│   ├── task-service.test.ts
│   ├── storage-service.test.ts
│   └── git-service.test.ts
└── utils/
    └── slug.test.ts
```

## 実装の順序

1. 依存ライブラリのインストール
2. モデル定義（Task型、ステータス列挙型）
3. カスタムエラー定義
4. ユーティリティ（スラッグ生成）
5. StorageService実装
6. GitService実装
7. TaskService実装
8. CLIコマンド実装（add → list → show → edit → delete → start → done → archive）
9. テスト実装
10. 品質チェック（lint, typecheck, build）

## セキュリティ考慮事項

- `.task/tasks.json` にはセキュリティ上の機密情報を含めない
- コマンドインジェクション防止: ユーザー入力をシェルに直接渡さない（simple-gitのAPIを使用）
- ファイルパスのバリデーション: パストラバーサル攻撃を防ぐ

## パフォーマンス考慮事項

- Git操作を伴わないコマンドは100ms以内で応答
- タスク一覧は全件メモリに読み込むが、MVP段階では問題ない（10,000件以下を想定）
- JSONファイルの読み書きは同期APIを使用（CLIツールのため非同期の利点が少ない）

## 将来の拡張性

- StorageServiceをインターフェース化し、将来的にSQLiteバックエンドに差し替え可能にする
- コマンドをモジュール化し、新しいサブコマンドの追加を容易にする
- GitServiceをインターフェース化し、将来的にGitLab対応を可能にする
