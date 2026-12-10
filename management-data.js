export const SKILLS={
  make:"工作",precision:"手順の正確さ",creative:"飾りの工夫",carry:"運搬",
  tech:"技術",plan:"段取り",sport:"運動",welcome:"声かけ",cook:"調理"
};

// The order follows the class roster. Ratings are used internally, not shown to players.
export const STRENGTHS={
  okuba:{make:1,precision:3,creative:1,carry:2,tech:0,plan:3,sport:3,welcome:1,cook:4},
  obenjo:{make:3,precision:1,creative:4,carry:1,tech:0,plan:1,sport:2,welcome:3,cook:1},
  katana:{make:3,precision:1,creative:2,carry:1,tech:0,plan:1,sport:2,welcome:1,cook:1},
  teaver:{make:1,precision:1,creative:2,carry:2,tech:1,plan:2,sport:4,welcome:4,cook:1},
  ham:{make:2,precision:3,creative:1,carry:4,tech:0,plan:1,sport:3,welcome:2,cook:2},
  volde:{make:2,precision:3,creative:4,carry:1,tech:2,plan:4,sport:1,welcome:2,cook:1},
  hustler:{make:1,precision:3,creative:2,carry:1,tech:4,plan:3,sport:1,welcome:1,cook:1},
  akane:{make:3,precision:3,creative:2,carry:1,tech:1,plan:4,sport:2,welcome:3,cook:2}
};

const action=(label,note,changes,points,extra={})=>({label,note,changes,points,...extra});
export const ACTIONS={
  okuba:{
    listen:action("何が嫌だったか聞く","やり直したところを見てもらうと、奥歯くんは作業に戻った。",{problem:-22,trust:2,ready:1},{"共感力":2,"個別対応力":1},{tags:["okuba_listened"]}),
    lead:action("手順を決める係を頼む","奥歯くんが手順を短くまとめた。あかねくんは確認係の仕事を一つ手放せた。",{problem:-10,ready:2,cross:{akane:{burden:-13}}},{"協調性":2,"公平性":1}),
    scold:action("大きな声で急がせる","奥歯くんは一度手を動かしたが、顔がかたくなった。",{problem:22,trust:-2,ready:1},{},{appropriate:false})
  },
  obenjo:{
    freedom:action("ひらめきを使える仕事を任せる","おべんじょちゃんは見本と違う飾りを、別の小道具に作り替えた。",{mood:1,ready:2,problem:-8},{"個別対応力":2,"観察力":1}),
    instruct:action("見本どおりに一つ作ってもらう","見本と同じ形にできた。",{ready:2,problem:-8},{"忍耐力":2},{specific:"obenjo",miss:"おべんじょちゃんは独自の飾りを足した。型を合わせるなら手直しが要る。"}),
    repair:action("違ったところだけ一緒に直す","作ったものを捨てずに、必要な部分だけ直した。",{repair:true,ready:1,problem:-7},{"個別対応力":2})
  },
  katana:{
    show:action("実物を見せて一手順ずつ伝える","カタナちゃんが見本と同じ順番でできた。",{ready:2,problem:-7},{"個別対応力":2,"忍耐力":1},{specific:"katana",miss:"カタナちゃんは別の手順で始めた。本人は困っていないので、位置を示して直せそう。",tags:["katana_patient"]}),
    repair:action("できた所は残し、置く位置を指す","間違えた部分だけをその場で直し、やり直しを少なくした。",{repair:true,ready:1,problem:-8},{"個別対応力":2}),
    accept:action("その場で分かった分だけ任せる","言葉を増やさず、一人で進められる部分を渡した。",{ready:1,mood:1},{"観察力":2})
  },
  teaver:{
    broadcast:action("おしゃべりを合図係にする","ティーバーちゃんの声が案内になり、あかねくんが同じ説明を繰り返さずに済んだ。",{ready:2,mood:1,cross:{akane:{burden:-10}}},{"協調性":2}),
    listen:action("話を一つ聞いてから作業へ戻す","話し終えたティーバーちゃんが、自分から手を動かし始めた。",{problem:-15,ready:1,trust:2},{"共感力":2})
  },
  ham:{
    relieve:action("箱を置いて、自分の番に戻ってもらう","ハムくんは荷物を置いて、少し遅れて「ありがとう」と言った。",{burden:-29,trust:2,mood:1,cross:{teaver:{ready:1}}},{"観察力":2,"公平性":2},{tags:["ham_noticed"]}),
    load:action("残りの荷物もまとめて運んでもらう","運搬が一気に進んだ。ハムくんは笑ったが、持ち手を握り直していた。",{burden:22,ready:3,cross:{okuba:{ready:1}}},{},{appropriate:false})
  },
  volde:{
    redirect:action("直す案を一つだけ出してもらう","ぼるでちゃんが笑い声を切り上げ、代わりの案を出した。奥歯くんも聞く気になった。",{ready:2,problem:-12,cross:{okuba:{problem:-14}}},{"協調性":2,"共感力":1},{tags:["volde_listened"]}),
    banter:action("冗談で場を盛り上げてもらう","何人かは笑った。奥歯くんだけが口を結び、まだ言い返したそうだ。",{ready:2,cross:{teaver:{mood:1},okuba:{problem:21}}},{"協調性":1})
  },
  hustler:{
    design:action("設計や仕組みづくりを任せる","ハスラーくんが自分から案を書き始めた。段取り係の手も少し空いた。",{mood:2,ready:2,cross:{akane:{burden:-10}}},{"個別対応力":2,"先回りする力":1}),
    repeat:action("同じ作業をまとめて片づけてもらう","一つだけ終えると、ハスラーくんは次の材料に手を伸ばさなくなった。",{mood:-2,problem:11,ready:1},{},{appropriate:false})
  },
  akane:{
    share:action("段取り表を預かり、自分の番を作る","あかねくんが紙を渡し、ようやく自分の支度を始めた。",{burden:-29,trust:2,mood:1,cross:{ham:{burden:-8}}},{"公平性":2,"観察力":2},{tags:["akane_noticed"]}),
    delegate:action("残りも全部取りまとめてもらう","確認が一気に進んだ。あかねくんは自分の作業の前で、また立ち止まった。",{burden:23,ready:3,cross:{ham:{ready:1}}},{},{appropriate:false})
  }
};

const person=(status,clue,actions)=>({status,clue,actions:actions.split(" ")});
const task=(title,description,lead,help,target,extra={})=>({title,description,lead,help,target,...extra});
export const ROUNDS={
  craft:{
    title:"工作の立て直し",intro:"三つのことにしか手を出せない。窓の見本と自由な小道具を、同じ作り方にする必要はない。",limit:3,
    people:{
      okuba:person("星を折り直している","同じところで失敗し、周りの笑い声が気になっている。","listen lead scold"),
      obenjo:person("見本にない屋根を作っている","手は一番よく動いている。自由に作ると面白いものができそう。","freedom instruct repair"),
      katana:person("紙を裏表にして眺めている","わかったと言ったが、見本とは別の角を持っている。","show repair accept"),
      teaver:person("手を止めてみんなに話している","声は机の端まで届く。合図なら役立ちそう。","broadcast listen"),
      ham:person("材料箱を引き受けている","自分の星は塗りかけ。箱が増えるたび持ち替えている。","relieve load"),
      volde:person("星の配色に口を挟んでいる","直す案はありそうだが、言い方に奥歯くんが反応している。","redirect banter"),
      hustler:person("輪を一つ作ってのりを閉めた","余った紙に手順を図にしている。","design repeat"),
      akane:person("道具の貸し借りを追っている","自分の紙が白いまま、また頼みを引き受けた。","share delegate")
    },
    tasks:[
      task("窓に並べる見本を作る","角と寸法をそろえる。形を間違えたら貼る前に直したい。","precision","make",77,{precise:"lead"}),
      task("舞台の小道具を作る","同じ形でなくてよい。変わった形にも使い道がある。","creative","make",75),
      task("材料と道具を振り分ける","箱を運ぶ人と、次に使う人を確かめる人が欲しい。","carry","plan",78)
    ]
  },
  decorate:{
    title:"飾り付けの下準備",intro:"本番の壁へ貼る前に、仮の並べ方を試す。年長さんに頼めるのは一人だけ。",limit:3,seniors:true,
    people:{
      okuba:person("星を順に並べている","先に理由を聞いてほしそう。勝手に変えると揉めそうだ。","listen lead"),
      obenjo:person("余りの飾りを組み合わせている","決まった位置より、自由に並べる場所で活躍できそう。","freedom instruct repair"),
      katana:person("二種類のリボンを持っている","上と下を一度に頼まれると、指示と違う方を選びそう。","show repair accept"),
      teaver:person("離れた机に声をかけている","誰が運ぶか伝えれば、動きが重ならずに済みそう。","broadcast listen"),
      ham:person("脚立と箱をまとめている","ほかの子が先に壁へ行っても、まだ入口にいる。","relieve load"),
      volde:person("色が偏っていることに気づいた","直す案はありそうだが、黙って星をずらしている。","redirect banter"),
      hustler:person("LEDの試験点灯を待っている","電源と色の指定が決まると、一気に動きそう。","design repeat"),
      akane:person("貼る順番と搬入順を確認している","質問が来るたびに、自分の持ち場を空けている。","share delegate")
    },
    tasks:[
      task("入口の飾りを仮置きする","客席から見える色と、貼る位置を確かめる。","precision","creative",81,{precise:"lead"}),
      task("LEDの点灯を試す","技術担当と合図を管理する担当が必要。","tech","plan",85),
      task("残りの飾りを会場へ運ぶ","箱が多い。運ぶ人を一人で往復させないようにしたい。","carry","welcome",76)
    ]
  },
  sports:{
    title:"スポーツ大会の準備",intro:"試合の前に動線を確かめる。準備係が参加する時間も取っておこう。",limit:3,seniors:true,
    people:{
      okuba:person("ラインの引き直しを急いでいる","直す手順が決まれば動ける。からかわれると止まりそう。","listen lead"),
      obenjo:person("応援の掛け声を考えている","決まりどおりより、自分で考える内容が得意そう。","freedom instruct repair"),
      katana:person("入る列を確かめている","線を言葉で示すだけでは違う列に立ってしまう。","show repair accept"),
      teaver:person("ボールを足元に置いて待っている","声も足もよく動く。パス練習を回せそう。","broadcast listen"),
      ham:person("ボールかごを運んでいる","順番が近いのに、空いた手で片付けまで始めた。","relieve load"),
      volde:person("相手が開ける場所を見ている","速く走るより、配置を読んで指示するほうが向いている。","redirect banter"),
      hustler:person("得点表の書き方を直している","単純な集計は嫌そうだが、表を設計するのは早い。","design repeat"),
      akane:person("列とタイマーの両方を見ている","全員の順番を覚えているのに、自分の順番がない。","share delegate")
    },
    tasks:[
      task("パスの練習を回す","走る人と、空いた場所を知らせる人の組み合わせが大事。","sport","welcome",84),
      task("得点と交代の手順を整える","交代を間違えると列が止まる。分かりやすい表が欲しい。","plan","precision",80,{precise:"lead"}),
      task("用具を分けてスタートを案内する","かごを置いてから、迷っている子に場所を知らせる。","carry","welcome",76)
    ]
  },
  party:{
    title:"クリスマス会の仕上げ",intro:"ここでは調理前の支度と会場の分担をする。ケーキ本体は奥歯くん、サンタへの贈り物はあかねくんが担当する。",limit:3,seniors:true,
    people:{
      okuba:person("ケーキの道具を広げている","先に調理台を整えられると落ち着きそう。","listen lead"),
      obenjo:person("空いた場所で飾りを作っている","きっちりした計量より、自由な工夫が得意そう。","freedom instruct repair"),
      katana:person("皿と道具を見比べている","置く場所を示せば、作業内容が伝わりそう。","show repair accept"),
      teaver:person("開演の合図を練習している","離れた照明卓にも声が届きそうだ。","broadcast listen"),
      ham:person("ボウルと箱をいっぺんに持っている","声をかけるまで、荷物を置こうとしない。","relieve load"),
      volde:person("配膳台と照明の位置を見ている","見え方を具体的に説明してもらえば役に立ちそう。","redirect banter"),
      hustler:person("照明卓に手順を書いている","操作が一つで済むようにしたいらしい。","design repeat"),
      akane:person("招待の順とプレゼントを見ている","自分の箱に手をかけたところで、また呼ばれた。","share delegate")
    },
    tasks:[
      task("ケーキの調理台を整える","道具の並べ方と材料箱の運搬。調理や材料の選択とは別。","cook","carry",82,{precise:"help"}),
      task("照明と開演の合図を合わせる","合図の声が照明卓に届くか確認する。","tech","welcome",85),
      task("プレゼント台と案内カードを準備する","案内カードは工夫できる。置く場所は順番を確認しよう。","plan","creative",80)
    ]
  }
};

export const SENIORS={
  chigero:{label:"血反吐ちゃんに仲裁を頼む",targets:["okuba","volde"],changes:{problem:-17,ready:1},note:"血反吐ちゃんが二人の話を区切って聞き、作業に戻るきっかけを作った。"},
  toshi:{label:"としくんに見本を見せてもらう",targets:["katana","obenjo","hustler"],changes:{ready:1},note:"としくんが見本を一つずつ示した。本人の受け取り方は、作業が始まるまで分からない。"},
  maeda:{label:"前田くんに気分を変えてもらう",targets:["okuba","teaver","ham","akane"],changes:{problem:-8,mood:1},note:"前田くんが間に入り、一息つけた。やり残した仕事はあとで分ける必要がある。"}
};
