# NEXUS幼稚園のクリスマス会

サーバー不要の選択肢型ノベルゲームです。イラストや音声が1点もなくても、HTML/CSSプレースホルダーとWeb Audioの仮効果音で最後まで遊べます。

## 起動

`dist/` を静的サーバーで配信してください。

```bash
python3 -m http.server 4173 --directory dist
```

ブラウザで `http://localhost:4173` を開きます。ファイル直開きでは素材台帳JSONの読み込みが制限される場合があります。

## テスト

```bash
npm test
npm run check
```

## 公開

`dist/` をGitHub Pagesなどへ配置できます。相対パスのみを使っているため、サブディレクトリ配信にも対応します。Sites用設定は `.openai/hosting.json` にあります。

## イラスト素材の追加

1. `design-reference/` と `ASSET_LIST.md` の確定デザインを確認する。
2. `ASSET_LIST.md` の正確な保存先へWebPを置く。
3. 必要に応じて `dist/asset-manifest.json` のパスを変更する。
4. シナリオ変更は不要。読み込み失敗時は自動でプレースホルダーに戻ります。

キャラクター差分は `public/assets/characters/{character_id}/{expression}.webp` の命名規則を採用しています（本成果物では公開ルートが `dist/assets/`）。容姿・服装は `design-reference/` の確定資料に準拠します。

シナリオの `chars` は従来の `"okuba"` に加え、`{"id":"okuba","expression":"angry"}` を受け付けます。指定差分が未登録なら `normal.webp`、それもなければCSSプレースホルダーへ自動フォールバックします。

## 音声素材の追加

`dist/assets/audio/bgm/` と `dist/assets/audio/se/` に配置し、`asset-manifest.json` へ登録します。未登録時も無音またはWeb Audio仮音で進行します。BGM/SE音量、ミュートは設定画面に保存されます。

## セーブ仕様

- `localStorage` の `nexus-christmas-v1` にオートセーブと手動3枠を保存。
- `nexus-christmas-meta-v1` にクリア履歴と解放情報を別保存。
- 判定済み乱数は `rolls` に保存し、再読み込みで引き直せません。
- 適用済みノードは `applied` に保存し、ロード時の評価・パラメーター二重加算を防ぎます。
- メニューからJSONバックアップの書き出し・復元ができます。

## 開発用素材確認

URL末尾に `?assets=1` を付ける予定の拡張ポイントを確保しています。現版では `dist/asset-manifest.json` とブラウザのNetworkパネルで登録・欠落を確認してください。欠落はゲーム停止を起こしません。
