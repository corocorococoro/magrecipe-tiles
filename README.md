# マグレシピ

マグビルドで作りたいものを探して、親子で一つずつ手順を確かめながら作れる非公式のレシピ集です。ログインせずに使えます。

[レシピを探す](https://magrecipe-tiles.crcrccr3.chatgpt.site/) ・ [4台いっせい発進を作る](https://magrecipe-tiles.crcrccr3.chatgpt.site/#fourcars) ・ [走らせて遊ぶ](https://magrecipe-tiles.crcrccr3.chatgpt.site/#drive)

## 使い方

- 「走らせる」などの遊び方から選ぶか、「トミカ」「駐車場」などで検索します。まとめ投稿も作品ごとに開けます。
- 写真をタップすると大きく表示されます。もう一度タップすると元の大きさに戻ります。途中で閉じても、同じブラウザで開けば前回の写真から再開できます。
- また作りたい作品はハートで保存できます。お気に入り、手持ちパーツ、写真の続きは端末のブラウザに保存します。別の端末には同期しません。

一覧には82件のレシピがあります。内訳は写真で作るレシピが34件、独自の図解が39件、完成写真から組み方を推定した図解が9件です。手順を確認できなかった30件は「参考作品」として、関連するレシピの詳細から開けます。

### 手元のパーツで作れるものを探す

「絞り込み」から「独自図解の難易度・ピース数・手持ち」を開き、「手持ちパーツを編集」で数を登録します。初期値はスロープ72ピースです。保存したら、もう一度「絞り込み」を開き、「手持ち枚数で絞る独自図解」を選んで「適用する」を押します。

手持ち判定は独自図解のパーツ数に基づく目安です。レール用に確保した丸穴パネルの残りや窓枠を、一部の壁に使えるものとして数えます。実物での組み立ては未確認です。製品の対象年齢と注意事項を守り、大人と一緒に遊んでください。

### 外出先で使う

一覧と図解は自動で保存されます。写真も保存しておくと、外出先で通信できなくても手順を確認できます。元の投稿や動画を開くには通信が必要です。

iPhoneで写真を保存する手順は次のとおりです。

1. Safariの共有メニューから「ホーム画面に追加」を選びます。
2. 追加したアイコンからマグレシピを開きます。
3. 右上のダウンロードボタンをタップし、「写真をまとめて保存」を押します。

起動時にリダイレクトのエラーが出た場合は、通信できる状態で[起動ファイルの修復](https://magrecipe-tiles.crcrccr3.chatgpt.site/repair)を開きます。お気に入りや保存した写真を消さずに更新できます。

## 開発環境

Node.js 22以上とnpmを使います。

```sh
git clone https://github.com/corocorococoro/magrecipe-tiles.git
cd magrecipe-tiles
npm ci
npm run dev
```

[ローカルのレシピ一覧](http://127.0.0.1:4173/)を開きます。起動時に一度ビルドします。編集後は別のターミナルで `npm run build` を実行し、開いているタブをすべて閉じてから開き直してください。

| コマンド | 内容 |
| --- | --- |
| `npm run build` | `public/` と `src/` から配信用の `dist/` を作り直し、オフライン用のファイル一覧を生成します。 |
| `npm test` | ビルド後、検索、手持ち判定、図解の接続、写真、参考作品からの復帰、オフライン起動を検査します。 |
| `npm run format` | Prettierでソースコードとテストを整形します。 |

テストではjsdomで配信用のHTMLを読み込み、カードやボタンを操作します。外部投稿の閲覧可否、実機での操作感、実物の強度は自動テストの対象外です。

## レシピを追加する

作品IDは共有リンクとお気に入りに使います。公開済みのIDは変更せず、新しい作品には固有のIDを付けてください。

### 投稿から写真の手順を作る場合

1. [4台いっせい発進のデータ](src/catalog/entries/vehicles.js)を参考に、`src/catalog/entries/` に作品を1件追加します。ファイルを新設したら [entries.js](src/catalog/entries.js) から読み込みます。
2. `sources` に投稿者、元の投稿URL、該当する秒数やページを記録します。同じ投稿に複数の作品がある場合は [collections.js](src/catalog/collections.js) で投稿情報を共有します。
3. 利用できる写真を `public/thumbs/` に置きます。表紙は `<id>.jpg`、手順は `<id>-p1.jpg` から始まる連番です。写真と同じ順で `book.captions` に説明を入れます。
4. 組み立ての順番を追える写真には `book.mode` に `steps` を指定します。完成品を別の角度から撮った写真には `views` を指定します。
5. 手順に抜けがある場合は `missing` に理由を書き、[relations.js](src/catalog/relations.js) の `examples` で関連レシピからたどれるようにします。

完成写真から組み方を推定した場合は、[reconstructions.js](src/diagrams/content/reconstructions.js) に同じIDの図解を追加します。手順と図解の工程数が一致することを確認してください。表示区分は [recipeKind](src/catalog/library.js) で判定します。

### 独自の図解を作る場合

[建物の作例](src/diagrams/content/buildings.js)を参考に、`src/diagrams/content/` に作品名、手順、組み立て処理をまとめて書きます。正方形の一辺を1とし、右がX軸、上がY軸、奥がZ軸です。`assemble` の中で `next()` を呼ぶと次の工程に移ります。パーツ数は図形から集計します。

追加後は `npm test` を実行し、作品を一覧から開いて最初から最後まで作り方を確認します。[公開済みの作品ID](tests/published.json)は、共有リンクが消えたり、参考作品がレシピに混ざったりするのを検出するための記録です。

## コードの構成と公開

| 場所 | 担当 |
| --- | --- |
| [src/main.js](src/main.js) と [src/navigation.js](src/navigation.js) | 起動、一覧の状態、共有リンク、戻る操作 |
| [src/catalog/](src/catalog/) | 作品データ、出典、検索、並び順、関連作品 |
| [src/ui/](src/ui/) と [src/detail/](src/detail/) | 一覧、絞り込み、お気に入り、手順の表示 |
| [src/diagrams/](src/diagrams/) と [src/inventory.js](src/inventory.js) | 立体の組み立て、SVG描画、手持ち判定 |
| [src/pwa.js](src/pwa.js) と [public/sw.js](public/sw.js) | インストール案内、写真の保存、オフライン起動 |

静的ホスティングには `dist/` の中身をHTTPSで配信します。`dist/` はビルド時に置き換わります。修正は `src/` か `public/` に加えてください。配信先で `/index.html` から `/` に転送する場合も、Service Workerが保存する起動ページは転送のない `/` です。修復ページのURLは `/repair` から `repair.html` を配信する設定を想定しています。

## 出典とライセンス

写真と動画の権利は各投稿者に帰属します。各作品の詳細から元の投稿を確認できます。素材を再利用する際は権利者の利用条件を確認してください。[マグビルド公式サイト](https://kitwell-jp.com/blocks/magbuild/lp/)もご覧ください。

フォントは [Zen Maru Gothic](public/OFL.txt) です。

日本語の推敲用に [yomiyasu v3.6.1](https://github.com/nanaism/yomiyasu/tree/c39bffbcac7461f8d93c4f7c0c379d691ad947bc/skills/yomiyasu) を [.agents/skills/yomiyasu/](.agents/skills/yomiyasu/) に同梱しています。Codexで `$yomiyasu` を指定して使えます。スキルの利用条件は [MITライセンス](.agents/skills/yomiyasu/LICENSE) のとおりです。
