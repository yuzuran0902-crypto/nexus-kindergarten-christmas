export const CHARACTERS={
  narrator:{name:"",face:"✦"},player:{name:"わたし",face:"◇"},breaker:{name:"ブレーカー先生",face:"🎄"},takao:{name:"たかお先生",face:"💻"},yamaken:{name:"やまけん園長",face:"✂️"},nishida:{name:"西田理事長",face:"👤"},nishida_santa:{name:"西田サンタ",face:"🎅"},momo:{name:"ももさん",face:"🍑"},
  okuba:{name:"奥歯くん",face:"🍰"},obenjo:{name:"おべんじょちゃん",face:"🫧"},katana:{name:"カタナちゃん",face:"⚔️"},teaver:{name:"ティーバーちゃん",face:"⚽"},ham:{name:"ハムくん",face:"💪"},volde:{name:"ぼるでちゃん",face:"🌹"},hustler:{name:"ハスラーくん",face:"⌨️"},akane:{name:"あかねくん",face:"🎁"},
  toshi:{name:"としくん",face:"⭐"},maeda:{name:"前田くん",face:"☺️"},chigero:{name:"血反吐ちゃん",face:"🛡️"},children:{name:"園児たち",face:"🎄"},santa:{name:"サンタさん",face:"🎅"},yamaken_reindeer:{name:"トナカイ",face:"🦌"}
};

export const EVENTS={
  opening:"オープニング",cake_plan:"サンタさんのケーキを考えよう",craft:"クリスマスの飾りを作ろう",calpis:"カルピス事件",steak:"40万円ステーキ事件",letters:"サンタさんに手紙を書こう",belongings:"帰りの会・忘れ物チェック",smoking1:"夕暮れの喫煙所",arrival:"朝の登園",decorate:"年長組と飾り付け",sports:"スポーツレクリエーション",cake:"サンタさんのケーキ作り",gift:"サンタさんへのプレゼント",party:"クリスマスパーティー",fight:"大喧嘩",ending:"職場体験の終わり"
};

export const LETTERS={
  okuba:{from:"奥歯くん",signature:"おくばくん",lines:["あした けーきを つくります。","たのしみに していて ください。"]},
  obenjo:{from:"おべんじょちゃん",lines:["サンタさんはなんでサンタを選んだの？","おばあちゃんが笑いながら言ってたよ","サンタさんは社畜人間だって"]},
  katana:{from:"カタナちゃん",signature:"かたなちゃん",lines:["いつも おりがみを がんばっています。","ほしを じょうずに おりたいです。"]},
  teaver:{from:"ティーバーちゃん",signature:"てぃーばーちゃん",lines:["いつも さっかーを がんばっています。","こんど ぱすを みてください！"]},
  ham:{from:"ハムくん",signature:"はむくん",lines:["おうちで おてつだいを しています。","おさらを はこぶのが じょうずに なりました。"]},
  volde:{from:"ぼるでちゃん",lines:["ともだちと かざりを つくりました。","あした みにきて ください。"]},
  hustler:{from:"ハスラーくん",signature:"はすらーくん",lines:["ぱそこんで いろんなものを つくっています。","ぴかぴか ひかるのが すきです。"]},
  akane:{from:"あかねくん",lines:["ぷれぜんとが あります。","おともだちと あそぶのが だいすきです。"]}
};

const n=(speaker,text,next,extra={})=>({speaker,text,next,...extra});
const c=(speaker,text,choices,extra={})=>({speaker,text,choices,...extra});
export const SCENES={
  opening_01:n("player","楽しみだな〜二日間の職場体験〜〜","opening_02",{thought:true,bg:"幼稚園外観",meta:{day:1,period:"朝",eventId:"opening"}}),
  opening_02:n("player","ブレーカー先生こんにちは！","opening_03",{bg:"玄関",chars:["breaker"]}),
  opening_03:n("breaker","こんにちは。ブレーカーです。","opening_03b"),
  opening_03b:n("breaker","年中組を担当しています。今日から二日間、よろしくね。","opening_04"),
  opening_04:n("player","（やけにいい声の先生だ……）\n（華やかな煙草の匂いがする……）\n（アラサーくらいかな？）","opening_05",{thought:true}),
  opening_05:n("volde","先生彼女いるの〜？","opening_06",{chars:["volde","obenjo"]}),
  opening_06:n("obenjo","先生の好きな味噌は〜？","opening_07"),
  opening_07:n("player","みんな良い子だな〜。","cake_plan_01",{thought:true}),

  cake_plan_01:n("breaker","明日のクリスマス会で、サンタさんにケーキを作ります。みんなには好きな具材をひとつ持ってきてもらおう。","cake_plan_ingredients_01",{bg:"年中組教室",chars:["breaker","children"],meta:{eventId:"cake_plan",period:"午前"}}),
  cake_plan_02:c("breaker","今の話を聞いて、先にお家の人へ確認したほうがよさそうな二人を選んでくれる？",[
    {id:"contact_correct",label:"おべんじょちゃん と ぼるでちゃん",next:"cake_plan_correct",effects:{flags:{contactCorrect:true}},evaluate:{target:"obenjo,volde",appropriate:true,points:{"観察力":3,"先回りする力":3},tags:["parent_contact_correct"]}},
    {id:"contact_kind",label:"カタナちゃん と ティーバーちゃん",next:"cake_plan_wrong",evaluate:{target:"katana,teaver",appropriate:false}},
    {id:"contact_solid",label:"奥歯くん と ハスラーくん",next:"cake_plan_wrong",evaluate:{target:"okuba,hustler",appropriate:false}},
    {id:"contact_helpers",label:"ハムくん と あかねくん",next:"cake_plan_wrong",evaluate:{target:"ham,akane",appropriate:false}}
  ]),
  cake_plan_correct:n("player","保護者から了承の返信が届いた。明日の持ち物も、もう一度確認してくれるそうだ。","craft_01",{thought:true,effects:{progress:5}}),
  cake_plan_wrong:n("player","保護者から、確認しておきますと返信が届いた。","craft_01",{thought:true,effects:{progress:2}}),

  craft_01:n("yamaken","折り紙、モール、紙の星。","craft_01b",{bg:"工作中の教室",chars:["yamaken","okuba","obenjo"],meta:{eventId:"craft",period:"午前"}}),
  craft_01b:n("yamaken","好きなものから作ってみよう。わからないときは呼んでね。","craft_02"),
  craft_02:n("okuba","星の角がそろわない……。もう一回やる。","craft_03"),
  craft_03:n("obenjo","奥歯くんの星、角がぜんぶ左向いてるね〜！","craft_03b"),
  craft_03b:n("obenjo","目をつけてもいい？ みんなで左見てるみたいにしたい！","craft_okuba_photo_snap"),
  craft_okuba_photo_snap:n("okuba","目は描くな！ まだ完成してないって見たらわかるだろ！","craft_04"),
  craft_04:n("teaver","星ってサッカーボールにもついてるよね、それで昨日の試合がね、それから恋バナなんだけど——","craft_choice",{chars:["teaver","katana","obenjo"]}),
  craft_choice:c("player","みんなの作業が少しずつ止まっている。どうしよう。",[
    {id:"craft_listen",label:"奥歯くんの気持ちを聞いて、作業を小さく分ける",next:"craft_okuba",effects:{problem:{okuba:-12},progress:8},evaluate:{target:"okuba",points:{"個別対応力":3,"共感力":3,"忍耐力":2},tags:["okuba_listened"]}},
    {id:"craft_katana",label:"カタナちゃんに見本を見せながら、順番に伝える",next:"craft_katana_result",check:{key:"craft-katana",baseRate:.72,specific:"katana",success:"craft_katana_success",fail:"craft_katana_fail"},evaluate:{target:"katana",points:{"個別対応力":3,"忍耐力":3},tags:["katana_patient"]}},
    {id:"craft_obenjo",label:"おべんじょちゃんと一緒に、同じ飾りを一つ作る",next:"craft_obenjo_result",check:{key:"craft-obenjo",baseRate:.8,specific:"obenjo",success:"craft_obenjo_success",fail:"craft_obenjo_fail"},evaluate:{target:"obenjo",points:{"個別対応力":3,"忍耐力":2}}},
    {id:"craft_do_all",label:"自分で全員分を仕上げる",next:"craft_do_all",effects:{progress:12},evaluate:{target:"all",appropriate:false}}
  ]),
  craft_okuba:n("okuba","……ちゃんと完成させたいんだ。切る係ならできる。","craft_volde_windup",{effects:{progress:7}}),
  craft_katana_result:n("narrator","","craft_volde_windup"),
  craft_katana_success:n("katana","あ、こういうことね。","craft_katana_success_b",{effects:{progress:9,problem:{katana:-8}}}),
  craft_katana_success_b:n("katana","見て、星になった！","craft_volde_windup"),
  craft_katana_fail:n("katana","わかった！ クリスマスの刀だね！","craft_volde_windup",{effects:{progress:3,problem:{katana:4}}}),
  craft_obenjo_result:n("narrator","","craft_volde_windup"),
  craft_obenjo_success:n("obenjo","同じお星さまできた〜！ 味噌色も塗っていい？","craft_volde_windup",{effects:{progress:8,problem:{obenjo:-7}}}),
  craft_obenjo_fail:n("obenjo","お星さまのとなりに、味噌のおうちも作ったよ〜！","craft_volde_windup",{effects:{progress:3}}),
  craft_do_all:n("player","飾りは増えたけれど、みんなの手は止まったままだ。","craft_volde_windup",{thought:true}),
  craft_explosion:n("okuba","数えてないで手伝えよ！ ぼくはちゃんと作ってんだよ！！","calpis_01",{se:"explosion",shake:true,effects:{problem:{okuba:10,volde:6}}}),

  calpis_01:n("obenjo","カルピスこぼしちゃった〜","calpis_02",{bg:"水分休憩",chars:["obenjo","okuba"],meta:{eventId:"calpis",period:"水分休憩"}}),
  calpis_02:n("okuba","最後にまとめて拭けばいいよ","calpis_03"),
  calpis_03:n("obenjo","はーい！","calpis_choice"),
  calpis_choice:c("player","床に白い水たまりが広がっている。",[
    {id:"calpis_together",label:"今すぐおべんじょちゃんと一緒に拭く",next:"calpis_together",effects:{problem:{obenjo:-9},progress:2},evaluate:{target:"obenjo",points:{"先回りする力":3,"個別対応力":2,"責任感":2}}},
    {id:"calpis_later",label:"奥歯くんの言う通り、最後に拭く",next:"calpis_later",effects:{problem:{okuba:8}},evaluate:{target:"okuba",appropriate:false}},
    {id:"calpis_self",label:"自分で拭いておく",next:"calpis_self",effects:{progress:2},evaluate:{target:"all",points:{"先回りする力":2,"協調性":1}}},
    {id:"calpis_ham",label:"ハムくんにお願いする",next:"calpis_ham",effects:{burden:{ham:18}},evaluate:{target:"ham",appropriate:false}}
  ]),
  calpis_together:n("obenjo","端っこから拭くんだね。次はすぐ言うね！","steak_01"),
  calpis_self:n("breaker","気づいて動いてくれて助かったよ。次は本人も一緒にできると、もっといいね。","steak_01"),
  calpis_ham:n("ham","うん、ぼくがやるよ。モールもあとで直しておくね。","steak_01"),
  calpis_later:n("breaker","お迎えに来た人に拭かせるってどういうこと？","calpis_scold_02",{chars:["breaker","okuba"]}),
  calpis_scold_02:n("okuba","最後に拭こうと思ってて……","calpis_scold_03"),
  calpis_scold_03:n("breaker","最後に拭くつもりだったかどうかじゃないよね？","calpis_scold_04"),
  calpis_scold_04:n("okuba","……はい","steak_01"),

  steak_01:n("hustler","このステーキ、一皿ください。","steak_02",{bg:"レストラン",chars:["hustler","breaker","children"],meta:{eventId:"steak",period:"昼食"}}),
  steak_02:n("volde","メニュー、ずいぶん長い数字に見えるけど。","steak_03"),
  steak_03:n("hustler","区切りが細かいだけ。これにする。","steak_04"),
  steak_04:n("narrator","ハスラーくんは値段を見てうなずき、ステーキを一皿注文した。","steak_05"),
  steak_05:n("narrator","大きな皿に載ったステーキが運ばれてきた。","steak_06"),
  steak_06:n("hustler","焼き加減も温度も完璧。","steak_07"),
  steak_07:n("narrator","ハスラーくんは満足そうに、最後の一切れまで食べた。","steak_08"),
  steak_08:n("narrator","食事が終わり、店員さんが伝票を持ってきた。","steak_09"),
  steak_09:n("narrator","金額は、40万円だった。","steak_pause"),
  steak_pause:n("narrator","…………。","steak_react_01"),
  steak_react_01:n("teaver","40万円！？","steak_react_02"),
  steak_react_02:n("obenjo","味噌汁、何杯ぶん？","steak_react_03"),
  steak_react_03:n("volde","だから数字が長いって言ったじゃん。","steak_react_04"),
  steak_react_04:n("hustler","……ちょっと待って。ぼくが読んだのと違う。","steak_react_05"),
  steak_react_05:n("hustler","メニューの桁を読み間違えた。","steak_choice"),
  steak_choice:c("player","まず何をしよう。",[
    {id:"steak_report",label:"すぐブレーカー先生に報告して、お店と相談する",next:"steak_report",evaluate:{target:"hustler",points:{"協調性":3,"先回りする力":2}}},
    {id:"steak_hustler",label:"ハスラーくんだけで解決するように伝える",next:"steak_alone",evaluate:{target:"hustler",appropriate:false}},
    {id:"steak_hide",label:"伝票を裏返しておく",next:"steak_alone",evaluate:{target:"hustler",appropriate:false}}
  ]),
  steak_report:n("breaker","教えてくれてありがとう。ハスラーくん、一緒に事情を話そう。","letters_01",{effects:{problem:{hustler:-8}}}),
  steak_alone:n("hustler","報告の遅延は解決を難しくする。先生を呼んでくる。","letters_01",{effects:{problem:{hustler:6}}}),

  letters_01:n("breaker","サンタさんに、伝えたいことを書いてみよう。ゆっくりでいいよ。","letters_02",{bg:"手紙を書く教室",chars:["breaker","children"],meta:{eventId:"letters",period:"午後"}}),
  letters_02:n("volde","ねえ、おべんじょちゃんの恋バナ知ってる？","letters_reveal_pause",{chars:["volde","obenjo"]}),
  letters_reveal_pause:n("obenjo","ぼるでちゃん、それは言わないで。","letters_reveal"),
  letters_reveal:n("volde","好きな子とちゅーする直前、げっぷかけたんだよ！","letters_03"),
  letters_03:n("obenjo","それ言わないでって言ったのに〜！","letters_choice"),
  letters_choice:c("player","おべんじょちゃんは手紙を胸元に隠した。",[
    {id:"letter_feelings",label:"おべんじょちゃんの気持ちを聞き、ぼるでちゃんにも確かめる",next:"letters_good",effects:{problem:{obenjo:-8,volde:-5}},evaluate:{target:"obenjo,volde",points:{"公平性":3,"共感力":3},tags:["volde_listened"]}},
    {id:"letter_stop",label:"その話は禁止、とだけ伝える",next:"letters_stop",effects:{problem:{volde:2}},evaluate:{target:"volde",points:{"先回りする力":1}}},
    {id:"letter_change",label:"サンタさんの好きな食べ物の話に変える",next:"letters_change",evaluate:{target:"all",points:{"協調性":1}}}
  ]),
  letters_good:n("volde","……面白いと思ったけど、嫌だったならごめん。","belong_01"),
  letters_stop:n("obenjo","まだ、ちょっとやだ。","belong_01"),
  letters_change:n("obenjo","サンタさん、味噌も好きかなあ。","belong_01"),

  belong_01:n("teaver","忘れ物っていえば、ぼるでちゃんのスーツケース！","belong_02",{bg:"高知遠足の回想",chars:["teaver","volde"],meta:{eventId:"belongings",period:"夕方"}}),
  belong_02:n("volde","またその話するの？","belong_03",{bg:"徳島のバス乗り換え場所"}),
  belong_03:n("teaver","高知の遠足の帰り、徳島でバスを乗り換えたときね。","belong_04"),
  belong_04:n("teaver","ぼるでちゃん、スーツケースを最初のバスに置いてきたの！","belong_05"),
  belong_05:n("volde","後から届いたし。みんなだって一回くらい忘れるでしょ。","belong_choice"),
  belong_choice:c("player","帰りの会で、どう確認しよう。",[
    {id:"belong_pair",label:"二人組で持ち物を読み上げて確認する",next:"smoking1_01",effects:{progress:3},evaluate:{target:"all",points:{"観察力":2,"協調性":2}}},
    {id:"belong_self",label:"自分一人で全員分を確認する",next:"smoking1_01",effects:{progress:3},evaluate:{target:"all",points:{"観察力":1}}},
    {id:"belong_ham",label:"ハムくんに全員分を確認してもらう",next:"smoking1_01",effects:{burden:{ham:15}},evaluate:{target:"ham",appropriate:false}}
  ]),

  smoking1_01:n("breaker","今日もハゲって言われまして。あれ、地味に気にしてるんですよ。","smoking1_02",{bg:"夕焼けの喫煙所",chars:["breaker","takao"],meta:{eventId:"smoking1",period:"夕暮れ"}}),
  smoking1_02:n("takao","言葉って、近い相手ほどまっすぐ飛んでくるからね。","smoking1_02b"),
  smoking1_02b:n("takao","先生のことを、よく見てるってことでもあるけど。","smoking1_03"),
  smoking1_03:n("breaker","明日は帽子、深めにかぶってみます。","day2_01"),
  day2_01:n("narrator","DAY 1 終了。オートセーブしました。","arrival_01",{meta:{day:2,period:"朝",eventId:"arrival"},effects:{flags:{day1Complete:true}}}),

  arrival_01:n("player","ハムくん、おはよう！","arrival_02",{bg:"幼稚園外観",chars:["ham"],meta:{eventId:"arrival"}}),
  arrival_02:n("ham","おはよう。宮城から歩いたら、太ももがちょっと張ってる。","decorate_01"),

  decorate_01:n("toshi","困ったら呼んでね。やり方を一緒に考えるよ。","decorate_02",{bg:"飾り付け前のクリスマス会場",chars:["toshi","maeda","chigero"],meta:{eventId:"decorate",period:"午前"},effects:{unlock:{support:true}}}),
  decorate_02:n("volde","としさん、次は私も隣でやる！ いちばん難しいところ任せて！","decorate_short_01",{chars:["volde","toshi"]}),
  decorate_short_01:n("volde","カタナちゃん、背が低いね〜〜。","decorate_short_look",{chars:["volde","katana"]}),
  decorate_short_look:n("volde","あれ、カタナちゃんどこいった〜？","decorate_short_invisible"),
  decorate_short_invisible:n("volde","見えな〜い。","decorate_short_02"),
  decorate_short_02:n("katana","ここにいるよ。低いところの飾り、ぜんぶ私がつけられるし。","decorate_short_choice"),
  decorate_short_choice:c("player","ぼるでちゃんは笑っている。カタナちゃんは飾りを握ったまま見上げている。",[
    {id:"short_both",label:"カタナちゃんの得意な高さを活かし、ぼるでちゃんにも言い方を考えてもらう",next:"decorate_short_good",effects:{problem:{katana:-7,volde:-6},progress:6},evaluate:{target:"katana,volde",points:{"公平性":3,"共感力":3,"個別対応力":2},tags:["volde_listened"]}},
    {id:"short_laugh",label:"場を盛り上げるため一緒に笑う",next:"decorate_short_bad",effects:{problem:{katana:10}},evaluate:{target:"katana",appropriate:false}},
    {id:"short_scold",label:"ぼるでちゃんをすぐ強く叱る",next:"decorate_short_scold",effects:{problem:{volde:8}},evaluate:{target:"volde",points:{"先回りする力":1}}}
  ]),
  decorate_short_good:n("volde","……じゃあ私、上の星つける。","decorate_short_good_b"),
  decorate_short_good_b:n("volde","カタナちゃんは下のリボン。曲がってたら教えて。","decorate_03"),
  decorate_short_bad:n("katana","低いところ、先にやってくるね。","decorate_03"),
  decorate_short_scold:n("volde","別に、本当にいなくなったって言ってないし。","decorate_03"),
  decorate_03:n("takao","ハスラー、LEDの制御を見てもらえる？","decorate_tension_01",{chars:["takao","hustler"]}),
  decorate_choice:c("player","飾り付けはまだ半分。誰に協力をお願いしよう。",[
    {id:"support_toshi",label:"としくんにカタナちゃんへの説明を手伝ってもらう",next:"decorate_result",check:{key:"decorate-katana",baseRate:.5,support:"toshi",specific:"katana",success:"decorate_success",fail:"decorate_fail"},evaluate:{target:"katana",points:{"協調性":3,"個別対応力":2},tags:["used_support","katana_patient"]}},
    {id:"support_maeda",label:"前田くんに奥歯くんの機嫌回復を手伝ってもらう",next:"decorate_result",check:{key:"decorate-maeda",baseRate:.45,support:"maeda",success:"decorate_maeda_success",fail:"decorate_maeda_fail"},evaluate:{target:"okuba",points:{"協調性":3,"共感力":2},tags:["used_support"]}},
    {id:"support_chigero",label:"血反吐ちゃんに言い合いの仲裁を手伝ってもらう",next:"decorate_result",check:{key:"decorate-chigero",baseRate:.5,support:"chigero",success:"decorate_chigero_success",fail:"decorate_chigero_fail"},evaluate:{target:"okuba,volde",points:{"協調性":3,"公平性":2},tags:["used_support"]}},
    {id:"support_self",label:"年中組にも役割を選んでもらい、自分で全体をつなぐ",next:"decorate_result",check:{key:"decorate-self",baseRate:.65,success:"decorate_self_success",fail:"decorate_self_fail"},evaluate:{target:"children",points:{"判断力":3,"個別対応力":3},tags:["shared_roles"]}}
  ]),
  decorate_result:n("narrator","","decorate_success"),
  decorate_success:n("children","できたー！","sports_01",{bg:"LEDで装飾されたクリスマス会場",effects:{progress:12}}),
  decorate_fail:n("katana","リボンを縦につなげたよ。これも長くていいでしょ。","sports_01",{effects:{progress:5}}),
  decorate_maeda_success:n("maeda","奥歯くん、怒った顔で星を持つと太陽みたい！","decorate_maeda_success_b",{effects:{problem:{okuba:-14},progress:10}}),
  decorate_maeda_success_b:n("okuba","……それ、ちょっと面白い。","c6_after_01"),
  decorate_maeda_fail:n("maeda","奥歯くんの眉毛、いま八時二十分！","decorate_maeda_fail_b"),
  decorate_maeda_fail_b:n("okuba","時計にするな！ もっと怒った！","c6_after_01",{effects:{problem:{okuba:5},progress:4}}),
  decorate_chigero_success:n("chigero","一人ずつ話そう。ぼるでちゃんは何が気になった？","decorate_chigero_success_b",{effects:{problem:{volde:-10,okuba:-10},progress:9}}),
  decorate_chigero_success_b:n("volde","色の順番。言い方は、ちょっと余計だった。","c6_after_01"),
  decorate_chigero_fail:n("chigero","まず奥歯くん、その次ぼるでちゃん。順番に——","decorate_chigero_fail_b"),
  decorate_chigero_fail_b:n("obenjo","順番なら、私は三番目に味噌を貼る〜。","c6_after_01",{effects:{progress:4}}),
  decorate_self_success:n("akane","自分で選んだ役なら、みんな迷わないね。","decorate_self_success_b",{effects:{progress:11}}),
  decorate_self_success_b:n("player","困ったところだけ、年長さんにも聞こう。","c6_after_01"),
  decorate_self_fail:n("narrator","役割を選ぶ相談だけで、予定より時間がかかった。","decorate_self_fail_b",{effects:{progress:3}}),
  decorate_self_fail_b:n("toshi","一度に決めなくていいよ。近い作業から始めよう。","c6_after_01"),

  sports_01:n("akane","みんなが一回ずつボールに触れるルールにしたよ。得意な人はパスしてね。","sports_02",{bg:"園庭または体育館",chars:["akane","teaver"],meta:{eventId:"sports",period:"昼"}}),
  sports_02:n("teaver","右あいてるよ！ カタナちゃん、そのままボールに向かって！","sports_katana_dash",{chars:["teaver","katana"]}),
  sports_katana_dash:n("narrator","カタナちゃんはボールに向かって猛烈なスピードで突進した。止まる気配がない。","sports_teaver_pass"),
  sports_teaver_pass:n("narrator","ティーバーちゃんは相手二人のすき間に、細く速いパスを通した。転がる先にはカタナちゃんが走り込んでくる。","sports_03"),
  sports_03:n("narrator","ボールはカタナちゃんの右足が出る一歩先にぴたりと届いた。カタナちゃんは走ったままパスを受けた。","sports_03b"),
  sports_03b:n("narrator","いつものおしゃべりが、今日はみんなを助けている。","sports_04"),
  sports_04:n("volde","思ったところに飛ばない。もう一回。","sports_05",{chars:["volde","ham"]}),
  sports_05:n("ham","ぼくも走——","sports_burst",{se:"burst"}),
  sports_burst:n("narrator","パァン！","sports_burst_b"),
  sports_burst_b:n("narrator","ハムくんの太もものところで、ズボンが大きな音を立てた。","sports_burst_c"),
  sports_burst_c:n("narrator","露出はしていない。","sports_choice"),
  sports_choice:c("player","ハムくんは困った顔で動きを止めた。",[
    {id:"pants_teacher",label:"上着で隠せるようにして、先生と替えのズボンを探す",next:"sports_good",effects:{problem:{ham:-4}},evaluate:{target:"ham",points:{"先回りする力":3,"共感力":3},tags:["ham_noticed"]}},
    {id:"pants_akane",label:"あかねくんに替えを探してもらう",next:"sports_akane",effects:{burden:{akane:16}},evaluate:{target:"akane",appropriate:false}},
    {id:"pants_continue",label:"競技が終わるまで続けてもらう",next:"sports_bad",effects:{problem:{ham:10}},evaluate:{target:"ham",appropriate:false}}
  ]),
  sports_good:n("teaver","こっちは私が進める！ 次、ゆっくりパスね！","cake_01"),
  sports_akane:n("akane","うん、探してくる。次の競技の準備もしておくね。","cake_01"),
  sports_bad:n("ham","……うん。あと少しなら。","cake_01"),

  cake_01:n("okuba","材料、順番に入れるよ。まずクリーム。","cake_02",{bg:"ケーキ作りの調理スペース",chars:["okuba","children"],meta:{eventId:"cake",period:"午後"}}),
  cake_02:n("narrator","歌舞伎揚げ、ジャンボもなか、ココアシガレット。","cake_02b"),
  cake_02b:n("narrator","コーンフレーク、生ハム、アポロチョコ。","cake_02c"),
  cake_02c:n("narrator","最後はパイナップル。","cake_02d"),
  cake_02d:n("narrator","持ち寄った材料が、調理台に全部並んだ。","cake_contact"),
  cake_contact:n("player","お母さんから何か言われなかった？","cake_contact_2",{condition:"contactCorrect"}),
  cake_contact_2:n("obenjo","言われたよ〜！","cake_contact_3"),
  cake_contact_3:n("volde","ケーキに合うものって言われたから、生ハムにしたの！","cake_03"),
  cake_03:n("okuba","生ハムはクリームの間。アポロは……一個だけ味見。","gift_01",{effects:{progress:14}}),

  gift_01:n("player","サンタさんへのプレゼント？","gift_02",{bg:"年中組教室",chars:["akane"],meta:{eventId:"gift",period:"夕方"}}),
  gift_02:n("akane","うん。サンタさんが来るまで、ここに置いとくね。","party_01",{evaluateAuto:{target:"akane",points:{"観察力":1},tags:["akane_noticed"]}}),

  party_01:n("narrator","飾りとLEDが光り、ケーキが中央に置かれた。重たい扉の向こうから鈴の音が近づく。","party_02",{bg:"LEDで装飾されたクリスマス会場",chars:["children"],meta:{eventId:"party",period:"クリスマス会"},se:"santa"}),
  party_02:n("santa","ふぉっふぉっふぉ。みんな、メリークリスマス。","party_santa_voice",{chars:["santa"]}),
  party_santa_voice:n("narrator","お腹の底から響く低い声だった。笑い声まで絵本のサンタさんみたいだ。","party_santa_children"),
  party_santa_children:n("teaver","見て見て！ 本物のサンタさんだ！","party_santa_listen",{chars:["santa","children"]}),
  party_santa_listen:n("narrator","いつもなら真っ先に口を挟む子たちまで、白いひげの向こうから響く声に聞き入っていた。","party_03"),
  party_03:n("player","華やかなタバコの匂い。ブレーカー先生だ。声だけじゃ絶対わからなかった。","party_04",{thought:true}),
  party_04:n("akane","サンタさん、これプレゼント！","party_05",{chars:["akane","santa"]}),
  party_05:n("narrator","箱の中にはアイコスが入っていた。サンタさんは心からうれしそうに笑った。","party_akane_realization"),
  party_akane_realization:n("narrator","あかねくんは何も言わず、みんなの列に戻った。","party_06",{chars:["children","santa"]}),
  party_06:n("santa","では、ケーキをいただこう。","party_07"),
  party_07:n("narrator","サンタさんは笑顔で一口食べた。\n\nしばらく動かない。\n\n笑顔が消えた。","party_08"),
  party_08:n("santa","……っ、げほっ！","party_santa_worry",{se:"cough",meta:{eventId:"fight"}}),
  party_santa_worry:n("children","サンタさん、大丈夫？","party_santa_water",{chars:["santa","children"]}),
  party_santa_water:n("narrator","ハムくんが水を差し出した。サンタさんはひと口飲んで、うなずいた。","party_volde_chef",{chars:["santa","ham","okuba","volde"]}),
  party_volde_chef:n("volde","で、料理係は大丈夫〜？ 奥歯シェフの顔も真っ赤だよ〜！","fight_01"),

  fight_01:n("okuba","ぼくのせいにすんなよ！ どうしてこんな具材ばっかりなんだよ！","fight_02",{chars:["okuba","obenjo","volde"]}),
  fight_02:n("obenjo","ざくざくした食感が私たちの個性を表してると思ったの！","fight_crumb_reply"),
  fight_crumb_reply:n("okuba","味見でざくざくなのはわかったよ！ ケーキにどれだけ入れるかは別だろ！","fight_crumb_obenjo"),
  fight_crumb_obenjo:n("obenjo","じゃあ混ぜる前に私にも聞いてよ！ さいごにのせたかったの！","fight_03"),
  fight_03:n("volde","いちごとチーズにハム合わせて食べるの、流行ってるし！","fight_03b"),
  fight_03b:n("volde","甘いの飽きそうだから、上にバラみたいに載せるつもりだったの！","fight_04"),
  fight_04:n("okuba","クリームの間に敷き詰めた。そっちの方が全部の層に入るから。","fight_volde_chef"),
  fight_volde_chef:n("volde","全層に生ハム！ 奥歯シェフ特製だ〜！","fight_05"),
  fight_05:n("volde","浸透圧もわかんないわけ！？","fight_okuba_snap",{shake:true,se:"explosion"}),
  fight_okuba_snap:n("okuba","さっきからシェフシェフってうるさい！ 笑う前にどうしたかったか言えよ！！","fight_cake_plate",{shake:true,se:"explosion"}),
  fight_cake_plate:n("volde","だから上に飾りたかったの！ ハムくん、お皿ちょうだい！","fight_cake_tray"),
  fight_cake_tray:n("okuba","今やり直したら崩れるだろ！ ハムくん、先にケーキの台押さえて！","fight_cake_crumbs"),
  fight_cake_crumbs:n("obenjo","ざくざくも上にのせられるよ〜！ ハムくん、そこの袋取って！","fight_cake_crowd"),
  fight_cake_crowd:n("narrator","みんながケーキをのぞき込もうと席を立った。押された椅子が配膳台の脚にぶつかった。","fight_cake_rattle"),
  fight_cake_rattle:n("narrator","取り皿が台の端まで滑った。カタナちゃんが一枚つかんだが、残りが床に散らばった。","fight_cake_maeda"),
  fight_cake_maeda:n("maeda","はい皆さん、いったん席にお戻りくださーい！","fight_led_hustler",{chars:["maeda","okuba","volde","obenjo","ham"]}),
  fight_led_hustler:n("hustler","先生、見て。星だけ順番に点くようにした。","fight_led_takao",{chars:["hustler","takao"]}),
  fight_led_takao:n("takao","お〜、いいねえ。最後の一個だけ一拍遅らせてみるかい？","fight_led_player"),
  fight_led_player:n("narrator","会場の隅の照明卓で、二人は点滅する星から目を離さなかった。前田くんの声も届いていない。","fight_cake_overlap"),
  fight_cake_overlap:n("narrator","三人が同時に喋り出した。ハムくんは空のお皿を両手に持ったまま立ち止まった。","fight_cake_ham_pause",{chars:["ham","okuba","volde","obenjo"]}),
  fight_cake_ham_pause:n("ham","待って。いったん、このお皿置くね。","fight_06"),
  fight_06:n("ham","手伝いたいけど、いっぺんに言われたら何からやればいいかわかんない。","fight_06b"),
  fight_06b:n("ham","全部ぼくに頼まれると疲れちゃうよ。できるかどうか、先に聞いてほしい。","fight_07"),
  fight_07:n("akane","ぼくも準備は好きだよ。でも係を決めたり探し物したりしてると、遊ぶ番がなくなる。","fight_07b",{chars:["akane","ham","okuba","obenjo","volde"]}),
  fight_07b:n("akane","一人で準備して待ってるの、ちょっとさみしかった。次は誰か一緒にやってほしい。","fight_again_pause"),
  fight_again_pause:n("narrator","一瞬、声が途切れた。おべんじょちゃんが歌舞伎揚げの袋を自分で取った。","fight_again_obenjo"),
  fight_again_obenjo:n("obenjo","じゃあ私がやる！ ざくざくを上にのせるくらいなら今からできるもん！","fight_again_okuba"),
  fight_again_okuba:n("okuba","勝手に触るな！ ぼくだって最初から一人でやりたかったわけじゃない！","fight_again_volde",{se:"explosion",shake:true}),
  fight_again_volde:n("volde","じゃあ途中で呼んでよ！ 冷蔵庫に入れてから本番まで待てって言ったの誰〜？","fight_again_table"),
  fight_again_table:n("narrator","三人が配膳台を囲んでまた言い合い始めた。後ろの子まで立ち上がり、椅子を引く音が重なった。","fight_cake_player"),
  fight_cake_player:n("player","床にもお皿が落ちてる。拾いに行きたいけど、みんなが動いたら踏んじゃう。","fight_08",{thought:true}),
  fight_08:n("player","みんな、喧嘩はやめてー！ お皿が落ちてるから動かないで！","fight_again_unheard"),
  fight_again_unheard:n("okuba","だって先に人のケーキ笑ったのはぼるでちゃんだろ！","fight_again_volde_reply"),
  fight_again_volde_reply:n("volde","笑ったけど、なんで笑ったかはまだ聞いてないじゃん！","fight_again_noise"),
  fight_again_noise:n("narrator","おべんじょちゃんも言い返し、ハムくんの「まだ話してるよ」がその声にかき消された。","fight_santa_stands"),
  fight_santa_stands:n("narrator","サンタさんがゆっくり立ち上がった。低い声が、言い合いの上から会場の奥まで届いた。","santa_words_01",{chars:["santa","children"]}),
  santa_speech:n("santa","喧嘩をすることは悪いことではないぞ。","santa_words_02"),
  santa_pause:n("narrator","…………。","santa_pause_room",{bgm:null,ambient:null}),
  santa_pause_room:n("narrator","誰も口を開かなかった。奥歯くんが、握っていたお皿をそっと台に戻した。","nishida_door"),
  nishida_door:n("narrator","ガチャリ。会場の戸が開いた。","nishida_santa_entrance"),
  nishida_santa_entrance:n("narrator","赤いサンタ服を着た西田先生が、白ひげを揺らしながら大きな袋を担いで入ってきた。","nishida_01",{chars:["nishida_santa"]}),
  nishida_01:n("nishida_santa","メリークリスマース！","nishida_02",{chars:["nishida_santa"],se:"santa"}),
  nishida_02:n("children","あ、西田先生じゃん！","nishida_03",{chars:["nishida_santa"]}),
  nishida_03:n("children","お金ちょうだい〜〜！","nishida_04",{chars:["nishida_santa"]}),
  nishida_04:n("narrator","西田先生は、袋を持ったまま肩を落とした。","ending_01",{chars:[{id:"nishida_santa",expression:"troubled"}]}),

  ending_01:n("player","もっと上手にできると思っていたんですけど……","ending_feedback",{bg:"夕焼けの喫煙所",chars:["breaker","takao"],meta:{eventId:"ending",period:"夕暮れ"}}),
  ending_feedback:{type:"feedback",next:"ending_takao"},
  ending_takao:n("takao","ワイだって全部うまくいく日なんてないからねえ。","ending_breaker"),
  ending_breaker:n("breaker","二日間、ありがとう","report",{bg:"夕焼けの喫煙所",chars:["breaker","takao"]}),
  report:{type:"report",next:"letter_intro"},
  letter_intro:n("narrator","園児たちがサンタさんへ書いた手紙を、順番に開いていく。","letters_end",{bg:"手紙の背景"}),
  letters_end:{type:"endingLetters"}
};

const LETTER_ORDER=["okuba","katana","teaver","ham","volde","hustler","akane","obenjo"];
export const ENDING_LETTERS=LETTER_ORDER.map((id,index)=>({
  from:LETTERS[id].from,
  signature:LETTERS[id].signature??LETTERS[id].from,
  text:`${id==="obenjo"?"サンタさんへ":"さんたさんへ"}\n${LETTERS[id].lines.join("\n\n")}`,
  final:index===LETTER_ORDER.length-1
}));

export const ALBUM=[
  ["ケーキ事件","2026年のブレーカーさんの誕生日に、みんなでケーキの具材を指定した実際のイベントが元ネタ。具材は実際に選ばれたもの。"],
  ["カルピス事件","沖縄ツアーでカルピスをこぼし、最後に拭くつもりでいたところ参加者が善意で拭いた出来事が元ネタ。ゲームでは保護者に置き換えている。"],
  ["キャリーケース事件","高知での合宿の帰り、徳島での乗り換え時にキャリーケースをバスへ置いていった実話が元ネタ。"],
  ["恋バナ事件","おべんじょが初キスの直前にげっぷをかけてしまった実話が元ネタ。"],
  ["ズボン事件","ハムの太ももが発達しすぎてズボンがはち切れた実話が元ネタ。"],
  ["40万円のステーキ事件","ハスラーがメニューの金額の桁を見間違えて40万円のステーキを食べた実話が元ネタ。"],
  ["スポーツレクリエーション","あかねが企画したスポッチャ大会が元ネタ。ぼるでが怒る場面はゲーム用の脚色で、実際には怒っていない。"],
  ["サンタさんへの手紙","準運営が知っている例の手紙が元ネタ。提供されていない詳細は補完していない。"],
  ["ゲーム内の創作","工作の巨大な星、作業中の掛け合い、クリスマス会の口論と仲直り、プレイヤーの対応による連鎖はゲーム内の創作。"]
];

export const ASSETS={
  backgrounds:["幼稚園外観","玄関","年中組教室","工作中の教室","水分休憩","レストラン","手紙を書く教室","高知遠足の回想","徳島のバス乗り換え場所","夕焼けの喫煙所","園庭または体育館","ケーキ作りの調理スペース","飾り付け前のクリスマス会場","LEDで装飾されたクリスマス会場","手紙の背景"],
  characters:Object.keys(CHARACTERS).filter(k=>!["narrator","player","children"].includes(k))
};
