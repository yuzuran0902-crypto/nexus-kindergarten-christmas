# 素材台帳

イラストは本開発では制作していません。推奨形式はWebP、キャラクターは透過背景です。`dist/asset-manifest.json` が機械可読台帳です。

外見の確定資料は `design-reference/adults.png`、`design-reference/older-children.png`、`design-reference/middle-children.png`。これらは確認資料でありゲーム用立ち絵には使用しません。個別立ち絵は資料と同じ髪型、顔立ち、眼鏡、服装、頭身、体格で制作してください。

## 背景（16:9、1920×1080、透過不要）

| 素材ID | 背景名 | 使用イベント | ファイル | 優先度 | 必須 |
|---|---|---|---|---|---|
| kindergarten_exterior | 幼稚園外観 | OP、DAY2朝 | `dist/assets/backgrounds/kindergarten_exterior.webp` | 高 | 必須 |
| entrance | 玄関 | OP | `dist/assets/backgrounds/entrance.webp` | 中 | 任意 |
| classroom | 年中組教室 | ケーキ計画、プレゼント | `dist/assets/backgrounds/classroom.webp` | 高 | 必須 |
| craft_classroom | 工作中の教室 | DAY1飾り制作 | `dist/assets/backgrounds/craft_classroom.webp` | 高 | 必須 |
| snack_time | 水分休憩 | カルピス事件 | `dist/assets/backgrounds/snack_time.webp` | 高 | 必須 |
| restaurant | レストラン | ステーキ事件 | `dist/assets/backgrounds/restaurant.webp` | 中 | 必須 |
| letter_classroom | 手紙を書く教室 | DAY1手紙 | `dist/assets/backgrounds/letter_classroom.webp` | 中 | 必須 |
| kochi_flashback | 高知遠足の回想 | 忘れ物回想 | `dist/assets/backgrounds/kochi_flashback.webp` | 低 | 任意 |
| tokushima_bus | 徳島バス乗換 | 忘れ物回想 | `dist/assets/backgrounds/tokushima_bus.webp` | 低 | 任意 |
| gym | 園庭・体育館 | スポーツ | `dist/assets/backgrounds/gym.webp` | 高 | 必須 |
| kitchen | 調理スペース | ケーキ作り | `dist/assets/backgrounds/kitchen.webp` | 高 | 必須 |
| party_before | 飾り付け前会場 | DAY2飾り付け | `dist/assets/backgrounds/party_before.webp` | 高 | 必須 |
| party_led | LED会場 | パーティー、大喧嘩 | `dist/assets/backgrounds/party_led.webp` | 最高 | 必須 |
| smoking_sunset | 夕焼けの喫煙所 | DAY1終盤、ED | `dist/assets/backgrounds/smoking_sunset.webp` | 最高 | 必須 |
| letter_paper | 手紙背景 | エンディング | `dist/assets/backgrounds/letter_paper.webp` | 高 | 必須 |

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
| breaker | ブレーカー先生 | `normal.webp`, `kind.webp`, `santa_happy.webp`, `santa_neutral.webp`, `santa_cough.webp` | 全編、サンタ | 最高 |
| takao | たかお先生 | `normal.webp`, `coding.webp`, `moved.webp` | 喫煙所、LED、ED | 高 |
| yamaken | やまけん園長 | `normal.webp`, `crafting.webp` | DAY1工作 | 低 |
| nishida | 西田先生 | `santa.webp`, `disappointed.webp` | クライマックス | 高 |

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
