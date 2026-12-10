# NEXUS幼稚園のクリスマス会

全11章・全667ノードの選択肢型ノベルゲームです。初回45〜60分を想定し、イラストや音声が1点もなくても、HTML/CSSプレースホルダーとWeb Audioの仮効果音で最後まで遊べます。

## 起動

リポジトリのルートを静的サーバーで配信してください。

```bash
python3 -m http.server 4173
```

ブラウザで `http://localhost:4173` を開きます。ファイル直開きでは素材台帳JSONの読み込みが制限される場合があります。

## 運営パート

工作、飾り付け、スポーツ、クリスマス会準備で、園児の様子を観察してから3回まで対応できます。次に、三つの仕事の担当と補助を決めます。一人が担当できるのは一つの仕事だけで、担当を外れた子は休めます。表情や発言の変化も手がかりです。

作業の完了数と、プレイヤーの対応の評価はそれぞれ記録されます。運営中も「メニュー」からセーブでき、オートセーブで行動回数や選んだ担当を復元できます。

## テスト

```bash
npm test
npm run check
```

## 公開

Netlifyでは、ルートに `index.html` のある静的サイトとして配信します。ビルドコマンドは不要です。

GitHub Pages でも公開しています。メインブランチの更新時に、ゲーム本体が自動で反映されます。

- [GitHub Pagesで遊ぶ](https://yuzuran0902-crypto.github.io/nexus-kindergarten-christmas/)
- Netlify と GitHub Pages のセーブは別々です。続きを移すには、元のサイトのメニューから「バックアップ」で保存し、移動先のメニューの「復元」で読み込んでください。

## イラスト素材の追加

1. `design-reference/` と `ASSET_LIST.md` の確定デザインを確認する。
2. `ASSET_LIST.md` の正確な保存先へWebPを置く。
3. `asset-manifest.json` の対象表情へパスを登録する。
4. シナリオ変更は不要。読み込み失敗時は自動でプレースホルダーに戻ります。

キャラクター差分は `assets/characters/{character_id}/{expression}.webp` に配置します。容姿・服装は `design-reference/` の確定資料に準拠します。

シナリオの `chars` は従来の `"okuba"` に加え、`{"id":"okuba","expression":"angry"}` を受け付けます。指定差分が未登録なら `normal.webp`、それもなければCSSプレースホルダーへ自動フォールバックします。

## 音声素材の追加

`assets/audio/bgm/` と `assets/audio/ambient/` に配置し、`asset-manifest.json` の `path` を更新します。シーンごとにBGMと環境音を切り替えられ、未登録時も無音またはWeb Audio仮音で進行します。BGM/SE音量、ミュートは設定画面に保存されます。

## セーブ仕様

- `localStorage` の `nexus-christmas-v1` にオートセーブと手動3枠を保存。
- `nexus-christmas-meta-v1` にクリア履歴と解放情報を別保存。
- 判定済み乱数は `rolls` に保存し、再読み込みで引き直せません。
- 適用済みノードは `applied` に保存し、ロード時の評価・パラメーター二重加算を防ぎます。
- メニューからJSONバックアップの書き出し・復元ができます。

## 開発用素材確認

URL末尾に `?assets=1` を付けると、登録済み背景・立ち絵と欠落素材を確認できます。欠落はゲーム停止を起こしません。
