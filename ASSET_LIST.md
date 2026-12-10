# 素材台帳

イラストは本開発では制作していません。推奨形式はWebP、キャラクターは透過背景です。`dist/asset-manifest.json` が機械可読台帳です。

## 背景（16:9、1920×1080、透過不要）

| 素材ID | 背景名 | 使用イベント | ファイル | 優先度 | 必須 |
|---|---|---|---|---|---|
| kindergarten_exterior | 幼稚園外観 | OP、DAY2朝 | `dist/assets/backgrounds/kindergarten_exterior.webp` | 高 | 必須 |
| entrance | 玄関 | OP | `dist/assets/backgrounds/entrance.webp` | 中 | 任意 |
| classroom | 年中組教室 | ケーキ計画、プレゼント | `dist/assets/backgrounds/classroom.webp` | 高 | 必須 |
| craft_classroom | 工作中の教室 | DAY1飾り制作 | `dist/assets/backgrounds/craft_classroom.webp` | 高 | 必須 |
| snack_time | おやつの時間 | カルピス事件 | `dist/assets/backgrounds/snack_time.webp` | 高 | 必須 |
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

保存先はすべて `dist/assets/characters/{素材ID}/`。`normal.webp` は必須、下記差分のみ制作対象とします。

| 素材ID | キャラクター | 表情・ポーズ（正確なファイル名） | 主な使用イベント | 優先度 |
|---|---|---|---|---|
| okuba | 奥歯くん | `normal.webp`, `angry.webp`, `sad.webp`, `explosion.webp` | 工作、カルピス、ケーキ、大喧嘩 | 最高 |
| obenjo | おべんじょちゃん | `normal.webp`, `happy.webp`, `hardworking.webp`, `sad.webp` | OP、カルピス、手紙、ケーキ | 高 |
| katana | カタナちゃん | `normal.webp`, `confused.webp`, `proud.webp` | 工作、背丈いじり、スポーツ | 高 |
| teaver | ティーバーちゃん | `normal.webp`, `talking.webp`, `active.webp` | 工作、スポーツ | 中 |
| ham | ハムくん | `normal.webp`, `troubled.webp`, `speaking_up.webp` | カルピス、スポーツ、大喧嘩 | 高 |
| volde | ぼるでちゃん | `normal.webp`, `teasing.webp`, `angry.webp`, `toshi_happy.webp` | 工作、手紙、背丈いじり、大喧嘩 | 最高 |
| hustler | ハスラーくん | `normal.webp`, `coding.webp`, `shocked.webp` | ステーキ、LED | 中 |
| akane | あかねくん | `normal.webp`, `happy.webp`, `speaking_up.webp` | スポーツ、プレゼント、大喧嘩 | 高 |
| toshi | としくん | `normal.webp`, `advising.webp` | DAY2飾り付け | 中 |
| maeda | 前田くん | `normal.webp`, `smile.webp` | DAY2飾り付け | 中 |
| chigero | 血反吐ちゃん | `normal.webp`, `mediating.webp` | DAY2飾り付け | 中 |
| breaker | ブレーカー先生 | `normal.webp`, `kind.webp`, `santa_happy.webp`, `santa_neutral.webp`, `santa_cough.webp` | 全編、サンタ | 最高 |
| takao | たかお先生 | `normal.webp`, `coding.webp`, `moved.webp` | 喫煙所、LED、ED | 高 |
| yamaken | やまけん園長 | `normal.webp`, `crafting.webp` | DAY1工作 | 低 |
| nishida | 西田先生 | `santa.webp`, `disappointed.webp` | クライマックス | 高 |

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
