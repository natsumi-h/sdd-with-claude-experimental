# タスクリスト

## 🚨 タスク完全完了の原則

**このファイルの全タスクが完了するまで作業を継続すること**

### 必須ルール
- **全てのタスクを`[x]`にすること**
- 「時間の都合により別タスクとして実施予定」は禁止
- 「実装が複雑すぎるため後回し」は禁止
- 未完了タスク（`[ ]`）を残したまま作業を終了しない

### 実装可能なタスクのみを計画
- 計画段階で「実装可能なタスク」のみをリストアップ
- 「将来やるかもしれないタスク」は含めない
- 「検討中のタスク」は含めない

### タスクスキップが許可される唯一のケース
以下の技術的理由に該当する場合のみスキップ可能:
- 実装方針の変更により、機能自体が不要になった
- アーキテクチャ変更により、別の実装方法に置き換わった
- 依存関係の変更により、タスクが実行不可能になった

スキップ時は必ず理由を明記:
```markdown
- [x] ~~タスク名~~（実装方針変更により不要: 具体的な技術的理由）
```

### タスクが大きすぎる場合
- タスクを小さなサブタスクに分割
- 分割したサブタスクをこのファイルに追加
- サブタスクを1つずつ完了させる

---

## フェーズ1: プロジェクトセットアップ

- [x] 依存ライブラリのインストール（commander, chalk, cli-table3, simple-git）
- [x] package.jsonに`bin`フィールドを追加（`"task": "./dist/cli.js"`）
- [x] tsconfig.jsonの調整（declaration出力の有効化は不要、CLIとして動作すればよい）

## フェーズ2: 基盤コード実装

- [x] `src/models/task.ts` を作成（Task型、TaskStatus列挙型、ステータス遷移マップ）
- [x] `src/errors.ts` を作成（TaskNotFoundError, InvalidStatusTransitionError, StorageError, GitOperationError）
- [x] `src/utils/slug.ts` を作成（タイトル→ケバブケースのスラッグ変換）
- [x] `src/utils/formatter.ts` を作成（テーブル表示、ステータス色分け）

## フェーズ3: サービス層実装

- [x] `src/services/storage-service.ts` を作成（JSON読み書き、アトミック書き込み、初期化）
- [x] `src/services/git-service.ts` を作成（リポジトリ検出、ブランチ作成・チェックアウト）
- [x] `src/services/task-service.ts` を作成（CRUD操作、ステータス遷移、ID採番、Git連携呼び出し）

## フェーズ4: CLIコマンド実装

- [x] `src/cli.ts` を作成（Commanderプログラム定義、エントリポイント）
- [x] `src/commands/add.ts` を作成（タスク追加コマンド）
- [x] `src/commands/list.ts` を作成（タスク一覧コマンド、--all, --statusオプション）
- [x] `src/commands/show.ts` を作成（タスク詳細表示コマンド）
- [x] `src/commands/edit.ts` を作成（タスク編集コマンド）
- [x] `src/commands/delete.ts` を作成（タスク削除コマンド、確認プロンプト）
- [x] `src/commands/start.ts` を作成（タスク開始コマンド、Git連携）
- [x] `src/commands/done.ts` を作成（タスク完了コマンド）
- [x] `src/commands/archive.ts` を作成（タスクアーカイブコマンド）

## フェーズ5: テスト実装

- [x] `src/utils/slug.test.ts` を作成（スラッグ変換のユニットテスト）
- [x] `src/services/storage-service.test.ts` を作成（JSON読み書き、初期化のテスト）
- [x] `src/services/git-service.test.ts` を作成（ブランチ操作、リポジトリ不在時のテスト）
- [x] `src/services/task-service.test.ts` を作成（CRUD、ステータス遷移、エラーケースのテスト）

## フェーズ6: 品質チェックと修正

- [x] すべてのテストが通ることを確認
  - [x] `npm test`（55テスト全パス）
- [x] リントエラーがないことを確認
  - [x] `npm run lint`
- [x] 型エラーがないことを確認
  - [x] `npm run typecheck`
- [x] ビルドが成功することを確認
  - [x] `npm run build`

## フェーズ7: ドキュメント更新

- [x] 実装後の振り返り（このファイルの下部に記録）

---

## 実装後の振り返り

### 実装完了日
2026-03-09

### 計画と実績の差分

**計画と異なった点**:
- GitServiceの `basePath` プロパティが未使用だったため削除（TypeScript strict modeの `noUnusedLocals` に対応）
- task-service.test.ts で `vi` のインポートが未使用だったため削除（ESLintの `no-unused-vars` に対応）

**新たに必要になったタスク**:
- なし。計画通りに実装完了

**技術的理由でスキップしたタスク**:
- なし。全タスク完了

### 学んだこと

**技術的な学び**:
- Commander.js v14はESM対応が安定しており、`type: "module"` のプロジェクトでも問題なく動作する
- simple-gitはテスト環境で実際のGitリポジトリを操作するため、テストが遅くなる（1テストあたり1秒以上）。将来的にはモックの活用を検討
- TypeScript strict modeの `noUnusedLocals` はコンストラクタでのプロパティ宣言漏れを早期に検出でき有益
- アトミック書き込み（tmp → rename）はNode.jsのfsモジュールで簡単に実装可能

**プロセス上の改善点**:
- ステアリングファイルのタスク粒度が適切で、1タスク = 1ファイル作成のペースで進められた
- フェーズ分けにより依存関係の順序が明確で、手戻りなく実装できた

### 次回への改善提案
- CLI層（コマンド）の統合テストをタスクリストに含めるべき。サービス層だけでなくCLI → サービス → ストレージの一連のフローをテストすることで、カバレッジ80%目標を達成できる
- formatter.tsのテストもタスクリストに含めるべき
- Git連携のテストはモックを使うことで、テスト実行時間を大幅に短縮できる可能性がある
