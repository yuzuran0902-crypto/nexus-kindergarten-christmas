# 素材台帳

イラストは本開発では制作していません。推奨形式はWebP、キャラクターは透過背景です。`dist/asset-manifest.json` が機械可読台帳です。

外見の確定資料は `design-reference/adults.png`、`design-reference/older-children.png`、`design-reference/middle-children.png`。これらは確認資料でありゲーム用立ち絵には使用しません。個別立ち絵は資料と同じ髪型、顔立ち、眼鏡、服装、頭身、体格で制作してください。

## 正式背景（横長、WebP）

背景は `assets/backgrounds/` に保存しています。

| ファイル | 主な場面 |
|---|---|
| `kindergarten_exterior.webp` | 一・二日目の登園、園庭での休み時間、年長組との初対面、降園 |
| `classroom_normal.webp` | 自己紹介、材料の相談、工作、手紙、飾り付け前・途中、調理室、年長組の教室 |
| `classroom_christmas.webp` | 入口と会場の飾り付けがそろった後、最終準備、出し物、サンタ登場から仲直りまで |
| `staff_room.webp` | 名簿の受け取りと職場体験の説明 |
| `hallway.webp` | 年中組の教室への移動、自己紹介前の声かけ、年長組と年中組の自由時間、教室の戸口での別れ |
| `restaurant_luxury.webp` | 到着、食事、ステーキの伝票と会計 |
| `gymnasium.webp` | スポーツ大会、チーム編成、ミニサッカー、試合後 |
| `smoking_area_sunset.webp` | 一・二日目の先生の会話、最終評価、エンディングの手紙 |

会場の飾り付けが途中で終わったときは、通常の教室に進捗に応じた星や輪飾りを重ねます。LEDと巨大な星は作業結果・選択に連動します。専用の素材が未登録の遠足回想では、場所名つきの背景を表示します。

## イベントCG（WebP）

| ファイル | 表示する台詞 | 音 |
|---|---|---|
| `assets/events/event_wooden_photo_frame.webp` | プレゼントの包みを開けたとき。原寸1536×1024 | 包み紙の音 |
| `assets/events/event_christmas_cake.webp` | サンタがケーキをいただくと言うとき | 明るいチャイム |
| `assets/events/event_steak_400000.webp` | 金額の判明、沈黙、最初の反応 | ピアノが停止し、金額の判明時に衝撃音 |
| `assets/events/event_spilled_calpis.webp` | カルピスをこぼした直後と最初の反応 | こぼした瞬間の水音 |

現行のBGMと効果音は `audio-score.js` の譜面と `audio-manager.js` の合成・再生処理で生成します。場面への割り当ては `audio-scenes.js` にあり、開発用の `?audio` から試聴できます。

## キャラクター（推奨1600×2400、2:3、透過必須）

保存先はすべて `dist/assets/characters/{素材ID}/`。奥歯くん（320×512）、おべんじょちゃん（448×512）、カタナちゃん・ティーバーちゃん・ぼるでちゃん・ハスラーくん・あかねくん・血反吐ちゃん・としくん（480×520）、ハムくん（360×416）は透過PNGを登録済み。他の園児の通常画像は `normal.webp` を使用します。

| 素材ID | キャラクター | 表情・ポーズ（正確なファイル名） | 主な使用イベント | 優先度 |
|---|---|---|---|---|
| okuba | 奥歯くん | `okuba_normal.png`, `okuba_happy.png`, `okuba_frustrated.png`, `okuba_angry.png`, `okuba_surprised.png`, `okuba_sorry.png` | 工作、カルピス、ケーキ、大喧嘩 | 最高 |
| obenjo | おべんじょちゃん | `obenjo_normal.png`, `obenjo_confident.png`, `obenjo_surprised.png`, `obenjo_angry.png`, `obenjo_laughing.png`, `obenjo_sorry.png` | OP、カルピス、手紙、ケーキ | 高 |
| katana | カタナちゃん | `katana_normal.png`, `katana_blank.png`, `katana_confused.png`, `katana_angry.png`, `katana_happy.png`, `katana_awkward.png` | 工作、背丈いじり、スポーツ | 高 |
| teaver | ティーバーちゃん | `teaver_normal.png`, `teaver_confident.png`, `teaver_surprised.png`, `teaver_angry.png`, `teaver_laugh.png`, `teaver_excited.png` | 自己紹介、工作、レストラン、スポーツ、クリスマス会 | 中 |
| ham | ハムくん | `hamu_normal.png`, `hamu_eating.png`, `hamu_surprised.png`, `hamu_angry.png`, `hamu_confident.png`, `hamu_crying.png` | カルピス、スポーツ、大喧嘩 | 高 |
| volde | ぼるでちゃん | `bolde_normal.png`, `bolde_happy.png`, `bolde_thinking.png`, `bolde_angry.png`, `bolde_mocking.png`, `bolde_embarrassed.png` | 工作、飾り付け、スポーツ、大喧嘩 | 高 |
| hustler | ハスラーくん | `hustler_normal.png`, `hustler_happy.png`, `hustler_thinking.png`, `hustler_angry.png`, `hustler_mocking.png`, `hustler_delighted.png` | ステーキ、LED | 中 |
| akane | あかねくん | `akane_normal.png`, `akane_happy.png`, `akane_thinking.png`, `akane_angry.png`, `akane_confident.png`, `akane_awkward.png` | スポーツ、プレゼント、大喧嘩 | 高 |
| toshi | としくん | `toshi_normal.png`, `toshi_happy.png`, `toshi_thinking.png`, `toshi_surprised.png`, `toshi_confident.png`, `toshi_kind.png` | 休み時間、相談、飾り付け、帰りの挨拶 | 中 |
| maeda | 前田くん | `maeda_normal.png`, `maeda_laughing.png`, `maeda_thinking.png`, `maeda_surprised.png`, `maeda_confident.png`, `maeda_happy.png` | 休み時間、飾り付けの支援、司会・余興 | 中 |
| chigero | 血反吐ちゃん | `chihedo_normal.png`, `chihedo_happy.png`, `chihedo_thinking.png`, `chihedo_scolding.png`, `chihedo_confident.png`, `chihedo_awkward.png` | 休み時間、飾り付け、大喧嘩の仲裁 | 中 |
| breaker | ブレーカー先生 | `breaker_normal.png`, `breaker_happy.png`, `breaker_surprised.png`, `breaker_thinking.png`, `breaker_troubled.png`, `breaker_angry.png` | 初対面、自己紹介、カルピス、ステーキ、最終講評、手紙 | 最高 |
| breaker（サンタ衣装） | サンタさん | `breaker_santa_normal.png`, `breaker_santa_happy.png`, `breaker_santa_surprised.png`, `breaker_santa_thinking.png`, `breaker_santa_troubled.png`, `breaker_santa_angry.png` | 登場、贈り物、ケーキ、喧嘩、サンタの話 | 高 |
| takao | たかお先生 | `takao_normal.png`, `takao_happy.png`, `takao_surprised.png`, `takao_thinking.png`, `takao_troubled.png`, `takao_angry.png` | 初登場、LEDの設計と試験、喫煙所、手紙 | 高 |
| momo | ももさん | `momo_normal.png`, `momo_happy.png`, `momo_surprised.png`, `momo_thinking.png`, `momo_troubled.png`, `momo_angry.png` | 初対面、工作、カルピス、クリスマス会の準備・片付け、見送り | 中 |
| yamaken | やまけん園長 | `yamaken_normal.png`, `yamaken_happy.png`, `yamaken_surprised.png`, `yamaken_thinking.png`, `yamaken_troubled.png`, `yamaken_angry.png` | 初対面、工作の説明・リアクション、引き継ぎ | 中 |
| nishida | 西田理事長（スーツ） | `nishida_normal.png`, `nishida_cheerful.png`, `nishida_thinking.png`, `nishida_surprised.png`, `nishida_angry.png`, `nishida_troubled.png` | 自己紹介、園児との掛け合い、伝票を見た反応 | 高 |
| yamaken_reindeer | やまけん園長（トナカイ） | `yamaken_reindeer_normal.png`, `yamaken_reindeer_happy.png`, `yamaken_reindeer_surprised.png`, `yamaken_reindeer_thinking.png`, `yamaken_reindeer_troubled.png`, `yamaken_reindeer_angry.png` | 登場、写真立て、ケーキ事件、西田サンタのオチ | 高 |
| nishida_santa | 西田理事長（サンタ） | `nishida_santa_normal.png`, `nishida_santa_cheerful.png`, `nishida_santa_thinking.png`, `nishida_santa_surprised.png`, `nishida_santa_angry.png`, `nishida_santa_troubled.png` | クライマックス | 高 |

### 確定外見メモ

| 素材ID | 確定デザイン |
|---|---|
| yamaken | 短い黒髪、丸眼鏡、ふっくらした体格。黒系トップス、ベージュのパンツ、工具入りカーキ色エプロン、黒い靴。 |
| breaker | ゆるく波打つ茶〜黒髪、長方形眼鏡、細身〜標準体格。黒系トップス、ベージュのカーゴパンツ、名札ストラップ、白い靴。 |
| takao | 肩までの黒いウェーブ髪、無精ひげ、耳飾り。黒い羽織とカーゴパンツ、白インナー、端末を持つ姿。 |
| chigero | 短い黒髪、眼鏡なし。強く誇張された元気な表情。黄緑スモック、濃緑の短パン。 |
| toshi | 短い黒髪、眼鏡なし、頬のほくろ。落ち着いた笑顔。黄緑スモック、濃緑の短パン。 |
| maeda | 中央寄りに分けた短い黒髪、眼鏡なし、前歯の見える大きな笑顔。黄緑スモック、濃緑の短パン。 |
| okuba | 短い黒髪、眼鏡なし。年中組では背が高め。水色スモック、紺の短パン。 |
| obenjo | 茶色の肩丈ヘア、流した前髪、眼鏡なし。小柄寄り。水色スモック、紺のボトム。 |
| katana | 長いまっすぐな黒髪、眼鏡なし。年中組で最も小柄。水色スモック、紺のボトム。 |
| teaver | 茶色の高いポニーテール、眼鏡なし。片脚を上げた活発な姿。水色スモック、紺の短パン。 |
| ham | 中央分けの黒髪、丸眼鏡、横幅と筋肉感のある大柄な体格。水色スモック、紺の短パン。 |
| volde | 茶色のボブ、そろえた前髪、丸眼鏡。小柄で半目の冷笑的な表情。水色スモック、紺のボトム。 |
| hustler | 茶色のセンターパート、眼鏡なし、細めの目。標準〜細身体格。水色スモック、紺の短パン。 |
| akane | 黒いセンターパート、眼鏡なし、穏やかな笑顔。標準〜細身体格。水色スモック、紺の短パン。 |

全園児の靴下と室内靴は、資料どおり白を基調に黄色のアクセントを使用する。頭身は園児が約2.5〜3頭身、先生が約3.5〜4頭身。線の太いコミカルなギャグアニメ調とし、シリアスな場面でも基本造形は変えず表情と姿勢で演出する。

## UI・アイテム・イベント差分

| 素材ID | 種類 | 内容 | 推奨サイズ | 透過 | ファイル | 優先度 |
|---|---|---|---|---|---|---|
| stamp_yamaken | UI | やまけん園長承認印 | 512×512 | 要 | `dist/assets/ui/stamp_yamaken.webp` | 中 |
| cake_complete | アイテム | 完成した具材ケーキ | 1200×900 | 要 | `dist/assets/items/cake_complete.webp` | 高 |
| iqos_gift | アイテム | プレゼントのアイコス | 800×800 | 要 | `dist/assets/items/iqos_gift.webp` | 中 |
| ham_pants | イベント | 破れたズボン（露出なし） | 1200×900 | 要 | `dist/assets/events/ham_pants.webp` | 中 |
| title_logo | UI | タイトルロゴ | 1600×900 | 要 | `dist/assets/ui/title_logo.webp` | 任意 |

## 登録状況

全項目「未登録」。未登録時は背景名、キャラクター名、表情名をHTML/CSSで表示し、ゲーム進行を止めません。`?assets=1` の開発画面で登録状況と表示を確認できます。

ももさんはシナリオ上の保育補助スタッフとして登録済みですが、今回は立ち絵を追加せず、既存のプレースホルダー表示を使用します。

## 音声

`dist/asset-manifest.json` の `audio` が機械可読台帳です。BGMは `dist/assets/audio/bgm/`、環境音は `dist/assets/audio/ambient/` を推奨します。必要IDは `chapter_bells`、`bright_kindergarten`、`christmas_preparation`、`warm_teamwork`、`sports_day`、`christmas_party`、`fight_resolution`、`after_party`、`winter_morning`、`classroom`、`paper_scissors`、`pencil`、`evening_school`、`gym`、`kitchen`、`hall`、`party_room`。全項目未登録で、登録までは無音フォールバックします。
