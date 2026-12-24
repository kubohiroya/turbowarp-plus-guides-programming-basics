# プラとモコのScratch／TurboWarp Plusプログラミング入門

[講座を開く](https://kubohiroya.github.io/turbowarp-plus-guides-programming-basics/talk-lessons/) ・ [全講座一覧](https://kubohiroya.github.io/turbowarp-plus-packages/courses.html)

プログラミング未経験者を対象に、標準Scratchブロックで対話的な作品を自分で組み、試して改善できる全16単元（約565分、所要時間は実授業で未評価）。40分体験・Plusエディター案内は任意の補助教材。アカウント、独自拡張、外部AIは学習者の実習の前提ではありません。

- `story/units.json`: 単元原案、目標、問い、操作、確認、会話の正本。
- `scripts/projects.py`: 開始・完成例SB3（標準ブロックのみ、図形資産は本講座向けに作成）。
- `scripts/materials.mjs`: 上記から共通テンプレート形式の台本、目標、確認課題、独立実習ページを生成。`story/lessons/` と `story/course.json` は教育課程対応の固定証拠としてコミット。
- `docs/`: ビルド生成物（Pagesへ配布）。会話付き作品は Plus Editor で提供元を確認して再生し、学習者の新規・開始・完成例SB3とは区別する。
- 日本語の詳細教材・図解・記録課題、英語の単元一覧。日本語の詳細教材の英訳は別工程。

## 開発

Node.js 24、Python 3.12。共通テンプレート0.5.1、紙芝居App 4.0.126と公式ベースのSHA-256を固定。各版の更新は明示的に実施。

```sh
npm ci --legacy-peer-deps --ignore-scripts
npm run build
npm test
```

全作品のSB3構造・資産、VMによる読込/旗開始/再開、代表の入力・繰り返し・状態・リスト・定義・引数・不具合修正を確認。ヘッドレスVMは描画の検証とは区別する。授業での達成率・時間、物理端末での操作は別途評価する。

関連: kubohiroya/turbowarp-plus-packages#387、turbowarp-plus-curriculum。

## 教材品質改訂（#3）

全16単元の会話・詳細ステップ・予想と実際の記録・段階別ヒント・評価課題の正本は `story/unit-details.json`。図版は `scripts/figures.mjs` から生成し、DSLの図版アセットとして会話内と独立実習ページから提供します。01〜13の独立実習と14の制作計画、15の制作、16の改善記録を区別しています。04・08・12には統合課題を設けています。学習記録は端末へテキストで保存でき、送信やアカウントは不要です。

所要時間（565分）は教材の拡充に伴う設計上の目安で、実授業の所要時間・難易度・学習成果を測定したものではありません。
