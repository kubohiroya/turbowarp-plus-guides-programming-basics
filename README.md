# プラとモコのScratch／TurboWarp Plusプログラミング入門

[講座を開く](https://kubohiroya.github.io/turbowarp-plus-guides-programming-basics/talk-lessons/) ・ [全講座一覧](https://kubohiroya.github.io/turbowarp-plus-packages/courses.html)

プログラミング未経験者を対象に、標準Scratchブロックで対話的な作品を自分で組み、試して改善できる全19単元（約670分、所要時間は実授業で未評価）。40分体験・Plusエディター案内は任意の補助教材。アカウント、独自拡張、外部AIは学習者の実習の前提ではありません。

- `story/units.json`: 単元原案、目標、問い、操作、確認、会話の正本。
- `scripts/projects.py`: 開始・完成例SB3（標準ブロックのみ、図形資産は本講座向けに作成）。
- `scripts/materials.mjs`: 上記から共通テンプレート形式の台本、目標、確認課題、独立実習ページを生成。`story/lessons/` と `story/course.json` は教育課程対応の固定証拠としてコミット。
- `story/guide.json`: とびだすガイドの台詞・指すブロック・操作した結果の図の正本（下記）。
- `docs/`: ビルド生成物（Pagesへ配布）。会話付き作品は Plus Editor で提供元を確認して再生し、学習者の新規・開始・完成例SB3とは区別する。
- `story/locales/en/`: 英語版の訳の正本（下記）。英語版の会話、実習、図解、記録課題は日本語版と同じ構成で `docs/en/` に生成します。

## 開発

Node.js 24、Python 3.12。共通テンプレート（版は package.json を参照）、紙芝居App 4.0.126と公式ベースのSHA-256を固定。各版の更新は明示的に実施。

```sh
npm ci --legacy-peer-deps --ignore-scripts
npm run build
npm run check:locales
npm test
```

`npm test` は共通の `npm run check:variable-panel` を実行します。実習単体と会話付き作品を照合し、変数・リストの表示対象がある8単元に「変数」ボタンの案内があることも確認します。

全作品のSB3構造・資産、VMによる読込/旗開始/再開、代表の入力・繰り返し・状態・リスト・定義・引数・不具合修正を確認。ヘッドレスVMは描画の検証とは区別する。授業での達成率・時間、物理端末での操作は別途評価する。

## 操作の案内と結果の図

会話付き作品で値を確かめるときは、上部の「変数」を押して変数一覧を開きます。「会話に戻る」で続きを読めます。単体の完成例やその図では、変数やリストはステージに表示されます。

操作や編集を頼むときは、台詞だけで終わらせません。「使い方」の場面で、次の二つを1組にします。

1. **プラが頼む**: `ask` の台詞と同時に、とびだすガイドが `point` の場所を指します。`{"block": 命令, "nth": 何番目, "input": 入力欄}` は完成例のブロック、`sprite.list` などの名前はエディターの部品です。
2. **モコが結果を見せる**: `see` の台詞に、操作した後の図を添えます。値を変える操作では変更後のブロック、動かす操作では実行後のステージを出します。

各単元で、いちばん大事な操作と、間違えやすい操作（順番、置き場所、二か所の直し忘れなど）を選びます。会話中は旗と矢印キーが話の進行に使われるので、旗の代わりに一番上の「実習スタートを送る」（全スプライトが始まる）を、キーやクリックの代わりにその帽子の文字の部分をクリックしてもらいます。「実習スタートを受け取ったとき」のクリックではそのスプライトしか始まりません。

図は手で描きません。`npm run figures:guide -- 単元ID` が、実際の Plus Editor で `edit` と `do` のとおりに操作し、その時のブロック・位置・変数・吹き出しからSVGを作ります（先に `npm i --no-save playwright`）。生成したSVGはコミットします。値の変更では済まない「変更後」の作品は `scripts/projects.py` の `edited` に書きます。

## 英語版

[英語版を開く](https://kubohiroya.github.io/turbowarp-plus-guides-programming-basics/en/)

英語版は、日本語の正本に `story/locales/en/` の訳を当てて作ります。`docs/en/` を直接編集しません。

- `<単元ID>.yml`: 会話、実習の作品、目標の訳。`common.yml` は全単元で共通の訳、`course.yml` は講座名と部の名前。
- `practice/<単元ID>.yml`: 独立実習ページの手順・確認・評価の訳。`practice/page.yml` は実習ページの共通の文、`practice/figures.yml` は図の中の文。
- `pages/connections.html`: 手書きの「次に学ぶ講座」。
- `figures/`: 英語の図。`figures/<単元ID>.svg` は `npm run build` が、`figures/guide/` は `npm run figures:guide -- 単元ID --locale=en` が英語のエディターから作ります。どちらもコミットします。

どの訳にも原文 `ja` と訳文 `en` を書きます。日本語の原文を変えたのに訳を直していないと、ビルドが止まります。`npm run check:locales` は、日本語版とのブロック構造の一致、残った日本語、リンクを検査します。

関連: kubohiroya/turbowarp-plus-packages#387、turbowarp-plus-curriculum。

## 教材品質改訂（#3）

全19単元の会話・詳細ステップ・予想と実際の記録・段階別ヒント・評価課題の正本は `story/unit-details.json`。図版は `scripts/figures.mjs` から生成し、DSLの図版アセットとして会話内と独立実習ページから提供します。01〜16の独立実習と17の制作計画、18の制作、19の改善記録を区別しています。04・08・12には統合課題を設けています。学習記録は端末へテキストで保存でき、送信やアカウントは不要です。

所要時間（670分）は教材の拡充に伴う設計上の目安で、実授業の所要時間・難易度・学習成果を測定したものではありません。
