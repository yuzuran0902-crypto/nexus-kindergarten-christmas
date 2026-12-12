import {LETTERS} from "./game-data.js";
import {ROUNDS} from "./management-data.js";

const line=(speaker,text,extra={})=>({speaker,text,...extra});
const writtenLetterLine=(speaker,index)=>line(speaker,LETTERS[speaker].lines[index],{letterText:true});
const n=(speaker,text,next,extra={})=>({speaker,text,next,...extra});
const c=(speaker,text,choices,extra={})=>({speaker,text,choices,...extra});

function sequence(prefix,items,finalNext,defaults={}){
  const out={};
  items.forEach((item,index)=>{
    const id=`${prefix}_${String(index+1).padStart(2,"0")}`;
    const next=index===items.length-1?finalNext:`${prefix}_${String(index+2).padStart(2,"0")}`;
    out[id]={...defaults,...item,next,...(item.extra||{})};delete out[id].extra;
  });
  return out;
}

const chapter=(day,number,title,subtitle,next)=>({type:"chapter",day,number,title,subtitle,next,bgm:"chapter_bells"});
const transition=(title,subtitle,next,extra={})=>({type:"transition",title,subtitle,next,...extra});

function managementSequence(round,next){
  const beats=ROUNDS[round].tasks.flatMap((_,index)=>
    ["work","conflict","retort","outcome"].map(kind=>({managementBeat:{round,index,kind}})));
  return {
    [`manage_${round}`]:{type:"management",round,next:`managed_${round}_01`},
    ...sequence(`managed_${round}`,beats,next)
  };
}

export const ROUTE_OVERRIDES={
  opening_07:"c1_classroom_01",cake_plan_correct:"c2_after_01",cake_plan_wrong:"c2_after_01",
  c2_after_01:"c2_after_12",
  craft_explosion:"c3_after_01",calpis_together:"c4_after_calpis_01",calpis_self:"c4_after_calpis_01",calpis_ham:"c4_after_calpis_01",calpis_scold_04:"c4_after_calpis_01",
  steak_report:"c4_lunch_01",steak_alone:"c4_lunch_01",smoking1_03:"day2_01",day2_01:"chapter_6",
  arrival_02:"c6_arrival_01",decorate_success:"c6_after_01",decorate_fail:"c6_after_01",
  decorate_maeda_success_b:"c6_after_01",decorate_maeda_fail_b:"c6_after_01",
  decorate_chigero_success_b:"c6_after_01",decorate_chigero_fail_b:"c6_after_01",
  decorate_self_success_b:"c6_after_01",decorate_self_fail_b:"c6_after_01",
  sports_good:"c7_after_01",sports_akane:"c7_after_01",sports_bad:"c7_after_01",cake_03:"cake_parallel_01",gift_02:"c8_after_01",
  nishida_04:"chapter_final",
  c1_arrival_08:"c1_breaker_voice",interlude_05:"interlude_takao_intro",
  c3_before_23:"craft_obenjo_paper_01",c8_before_05:"cake_obenjo_taste_01",final_before_14:"final_obenjo_crunch",
  c1_classroom_14:"c1_okuba_miso_snap",c7_before_07:"sports_okuba_score_snap",c8_cake_after_09:"cake_okuba_excavation_snap",
  c3_after_15:"craft_ham_load_01",c5_before_07:"letters_akane_load_01",c7_before_01:"sports_akane_load_01",
  final_before_15:"final_breaker_return",
  craft_04:"craft_assign",c7_before_13:"sports_assign_01",c8_before_15:"party_assign_01",
  letters_good:"c5_after_01",letters_stop:"c5_after_01",letters_change:"c5_after_01"
};

export const CHOICE_NEXT_OVERRIDES={
  belong_pair:"c4_close_01",belong_self:"c4_close_01",belong_ham:"c4_close_01"
};

const VARIANT_OVERRIDES={
  c2_after_01:{variants:[
    {flag:"contactCorrect",text:"連絡を終えると、二人は持ち物を家でも相談すると約束した。"},
    {text:"連絡を終えると、園児たちは明日の持ち物のメモをかばんにしまった。"}
  ]},
  c3_after_01:{variants:[
    {choice:"craft_listen",text:"奥歯くんの気持ちを聞いたあと、大きな音に驚いた手が一斉に止まった。"},
    {choice:"craft_katana",text:"カタナちゃんへの説明を終えた直後、大きな音に教室の手が一斉に止まった。"},
    {choice:"craft_obenjo",text:"おべんじょちゃんと飾りを作った直後、大きな音に教室の手が一斉に止まった。"},
    {choice:"craft_do_all",text:"{playerName}が作業を引き受けた直後、大きな音に教室の手が一斉に止まった。"}
  ]},
  c4_after_calpis_01:{variants:[
    {choice:"calpis_together",text:"おべんじょちゃんと一緒に床を拭くと、テーブルの下から紙の星が一枚出てきた。"},
    {choice:"calpis_self",text:"床を拭き終えると、テーブルの下から紙の星が一枚出てきた。"},
    {choice:"calpis_ham",text:"ハムくんが床を拭くと、テーブルの下から紙の星が一枚出てきた。"},
    {choice:"calpis_later",text:"先生と床を拭き直すと、テーブルの下から紙の星が一枚出てきた。"}
  ]},
  c6_after_01:{variants:[
    {choice:"short_both",text:"カタナちゃんの低い星と、ぼるでちゃんの高い星が、同じ壁でひとつの模様になった。"},
    {choice:"short_laugh",text:"カタナちゃんは黙って低い場所の飾りを仕上げ、少し離れて全体を見直した。"},
    {choice:"short_scold",text:"ぼるでちゃんは口数を減らしたまま、高い場所の星を最後まで貼った。"}
  ]},
  c7_after_01:{variants:[
    {choice:"pants_teacher",text:"先生と替えのズボンを探したため、ハムくんは安心した顔で閉会の列へ戻った。"},
    {choice:"pants_akane",text:"あかねくんが替えのズボンを見つけ、ハムくんは閉会の列へ戻った。"},
    {choice:"pants_continue",text:"競技を終えたハムくんは、少し疲れた顔で閉会の列へ戻った。"}
  ]},
  c7_after_11:{variants:[
    {choice:"pants_akane",text:"あかねくん、ぼくのズボンを探しに行ってる間、一回パスの番が飛んじゃったよね。"},
    {choice:"pants_continue",text:"競技が終わるまで待ったけど、破れたところが気になってパスに集中できなかった。"},
    {text:"先生と一緒に替えを探してくれて、助かったよ。"}
  ]},
  c7_after_12:{variants:[
    {choice:"pants_akane",text:"あかねくんに続けて頼みすぎたね。次は私が探すよ。"},
    {choice:"pants_continue",text:"終わるまで待たせちゃったね。次はその場で止めていいよ。"},
    {text:"困ったときに言ってくれたから、みんなで動けたんだよ。"}
  ]},
  final_before_01:{variants:[
    {minBurden:{id:"ham",value:1},text:"西田先生を囲む声が落ち着くと、片付けが始まった。ハムくんは少し遅れて立ち上がった。"},
    {minBurden:{id:"akane",value:1},text:"西田先生を囲む声が落ち着くと、片付けが始まった。あかねくんは忘れ物を確かめていた。"},
    {text:"西田先生を囲む声が落ち着くと、片付けが始まった。"}
  ]}
};

export const EXPANDED_SCENES={
  ...managementSequence("craft","craft_choice"),
  ...managementSequence("decorate","decorate_choice"),
  ...managementSequence("sports","sports_01"),
  ...managementSequence("party","cake_01"),
  craft_assign:n("player","いったん紙を置こう。形をそろえる星と、好きに作っていい飾りに分けようか。","manage_craft",{chars:["okuba","obenjo","teaver"]}),
  ...sequence("sports_assign",[
    line("teaver","先にパスの練習しようよ！ そっちに蹴るよ！",{chars:["teaver","okuba","ham"]}),
    line("okuba","まだ線を引いてるって！ ボールを追いかけたらまた消えるだろ！"),
    line("player","待って。かごを通す場所もいるから、先に係を決めよう。")
  ],"manage_sports"),
  ...sequence("party_assign",[
    line("volde","材料でいっぱいでーす！ プレゼントはどこに置くんですか〜？",{chars:["volde","okuba","akane","hustler"]}),
    line("okuba","ぼくのボウルを勝手に動かすな！ ケーキはどこで作るんだよ！"),
    line("player","ごめん。同じ台に置くつもりだった。調理台とプレゼント台を分けて係を決めよう。")
  ],"manage_party"),
  chapter_1:chapter(1,"第1章","はじめまして、NEXUS幼稚園","二日間の職場体験が、静かに始まる。","tr_day1_morning"),
  tr_day1_morning:transition("十二月・朝","調布市仙川　NEXUS幼稚園","c1_arrival_01",{meta:{day:1,period:"朝",eventId:"opening"},bg:"幼稚園外観",ambient:"winter_morning"}),
  chapter_2:chapter(1,"第2章","おいしいケーキを作ろう！","好きなものを持ち寄れば、きっと特別になる。","tr_cake_plan"),
  tr_cake_plan:transition("一日目・午前","年中組教室","c2_before_01",{meta:{period:"午前",eventId:"cake_plan"},bg:"年中組教室",ambient:"classroom"}),
  chapter_3:chapter(1,"第3章","みんなでクリスマス工作","八人八色の飾りを、ひとつの会場へ。","tr_craft"),
  tr_craft:transition("一日目・午前","工作中の教室","c3_before_01",{meta:{period:"午前",eventId:"craft"},bg:"工作中の教室",ambient:"paper_scissors"}),
  chapter_4:chapter(1,"第4章","お片付けまでが行事です","こぼしたものも、忘れたものも、みんなで確かめる。","tr_snack"),
  tr_snack:transition("一日目・昼食前の休憩","年中組教室","c4_before_01",{meta:{period:"水分休憩",eventId:"calpis"},bg:"水分休憩",ambient:"classroom"}),
  chapter_5:chapter(1,"第5章","サンタさんへのお手紙","言葉にすると、見えてくる気持ちがある。","tr_letters"),
  tr_letters:transition("一日目・夕方","年中組教室","c5_before_01",{meta:{period:"夕方",eventId:"letters"},bg:"手紙を書く教室",ambient:"pencil"}),
  interlude:chapter(1,"幕間","先生たちの放課後","園児のいない園舎には、別の静けさがある。","tr_after_school"),
  tr_after_school:transition("一日目・放課後","お迎えのあとの年中組教室","work_interlude_01",{meta:{period:"放課後",eventId:"smoking1"},bg:"年中組教室",sceneCut:"time",ambient:"evening_school"}),
  chapter_6:chapter(2,"第6章","年長さんってすごい！","助ける側も、まだまだ練習中。","tr_day2"),
  tr_day2:transition("二日目・朝","NEXUS幼稚園　クリスマス会当日","c6_morning_01",{meta:{day:2,period:"朝",eventId:"arrival"},bg:"幼稚園外観",ambient:"winter_morning"}),
  chapter_7:chapter(2,"第7章","なかよしスポーツ大会","得意なことが、誰かの力になる。","tr_sports"),
  tr_sports:transition("二日目・昼","体育館・スポーツレクリエーション","c7_before_01",{meta:{period:"昼",eventId:"sports"},bg:"園庭または体育館",ambient:"gym"}),
  chapter_8:chapter(2,"第8章","最後の準備","ケーキ、照明、プレゼント。全部を会場へ。","tr_kitchen"),
  tr_kitchen:transition("二日目・午後","調理スペース","c8_before_01",{meta:{period:"午後",eventId:"cake"},bg:"ケーキ作りの調理スペース",ambient:"kitchen"}),
  chapter_9:chapter(2,"第9章","メリークリスマス！","鈴の音と、やけにいい声が近づいてくる。","tr_party"),
  tr_party:transition("二日目・夕方","クリスマス会場","c9_before_01",{meta:{period:"クリスマス会",eventId:"party"},bg:"LEDで装飾されたクリスマス会場",ambient:"party_room"}),
  chapter_final:chapter(2,"最終章","二日間の職場体験","うまくいかなかったことまで、先生たちは見ていた。","tr_final"),
  tr_final:transition("クリスマス会のあと","片付け中のクリスマス会場","final_before_01",{meta:{period:"夕暮れ",eventId:"ending"},bg:"LEDで装飾されたクリスマス会場",ambient:"evening_school"}),
  tr_to_classroom:transition("一日目・朝","年中組教室","c1_classroom_01",{bg:"年中組教室",ambient:"classroom"}),
  tr_intro_hall:transition("一日目・朝","幼稚園の廊下","c1_hall_questions_01",{bg:"幼稚園の廊下",ambient:"classroom"}),
  tr_recess_day1:transition("一日目・休み時間","園庭","older_recess_01",{meta:{period:"休み時間",eventId:"older_first_meeting"},bg:"園庭",ambient:"playground"}),
  tr_free_time_day1:transition("一日目・自由時間","園に戻ったあとの廊下","older_free_01",{meta:{period:"自由時間",eventId:"older_daily"},bg:"幼稚園の廊下",ambient:"classroom"}),

  ...sequence("c1_arrival",[
    line("narrator","冷たい朝の空気の中、園舎の窓だけが橙色に光っている。"),
    line("player","持ち物は名札、筆記用具、上履き。",{thought:true}),
    line("player","昨日、三回確認した。",{thought:true}),
    line("narrator","玄関の向こうから、いくつもの足音と笑い声が重なって聞こえた。"),
    line("breaker","おはよう。職場体験の人だね。靴箱はこっち。"),
    line("player","はい。二日間、よろしくお願いします。"),
    line("breaker","ブレーカーです。年中組を担当しています。"),
    line("breaker","{playerAddress}、今日から二日間よろしくね。"),
    line("momo","ももさんです。困ったら、いつでも声をかけてね。",{chars:["breaker","momo"]}),
    line("momo","朝の荷物、ここに置いておくよ。"),
    line("narrator","ももさんは荷物を置くと、教室のほうへ向かった。"),
    line("narrator","ブレーカー先生から、一枚の名簿を渡された。"),
    line("breaker","年中組八人の名簿。名前の横に顔も載ってるよ。"),
    line("breaker","まずは顔と名前だけ確認しておいて。"),
    line("player","ありがとうございます。"),
    line("breaker","じゃあ、教室へ行こう。")
  ],"tr_intro_hall",{bg:"幼稚園外観",chars:["breaker"],bgm:"bright_kindergarten",ambient:"winter_morning"}),

  c1_breaker_voice:n("breaker","前は声優やってました！","c1_breaker_voice_reaction"),
  c1_breaker_voice_reaction:n("player","だからこんなにいい声なんだ。おはようだけでよく通るもんな。","c1_breaker_scent",{thought:true}),
  c1_breaker_scent:n("player","ブレーカー先生が近くに来ると、華やかなタバコの匂いがした。","c1_arrival_09",{thought:true}),

  ...sequence("c1_hall_questions",[
    line("narrator","教室へ向かっていると、廊下の角から園児が二人のぞき込んできた。"),
    line("volde","彼女いるの〜？",{anonymousSpeaker:true,chars:[{id:"volde",anonymous:true}]}),
    line("obenjo","好きな味噌は〜？",{anonymousSpeaker:true,chars:[{id:"obenjo",anonymous:true}]}),
    line("player","えっと、どっちから答えたらいい？"),
    line("narrator","二人は顔を見合わせて笑うと、先に教室へ駆けていった。",{chars:[]})
  ],"tr_to_classroom",{bg:"幼稚園の廊下",chars:[{id:"volde",anonymous:true},{id:"obenjo",anonymous:true}],hideProblemPanel:true}),
  c1_okuba_miso_snap:n("okuba","味噌と勝負してねえよ！ ぼるでちゃんまで話を長くするな！","c1_classroom_15"),

  ...sequence("c1_classroom",[
    line("narrator","教室には、名簿に載っていた年中組の八人がそろっていた。"),
    line("breaker","ほら、みんな挨拶してー。"),
    line("teaver","ティーバーです！ サッカーが好き！"),
    line("teaver","あと恋バナも好き！ どっちの話から聞く？"),
    line("obenjo","ティーバーちゃん、どっちも話したらお昼になっちゃうよ〜！"),
    line("okuba","奥歯。お菓子が好き。"),
    line("obenjo","奥歯くん、怒るの早いけど棚が壊れたらすぐ直してくれるよ〜。"),
    line("okuba","怒ってない。今のは補足が長いって思っただけ。"),
    line("akane","昨日も工作箱を直してくれたよ。"),
    line("okuba","それは言っていい。"),
    line("obenjo","おべんじょです〜。好きな味噌は白味噌です〜。"),
    line("okuba","名前だけでいいって。"),
    line("obenjo","じゃあ、味噌が好きなおべんじょです〜。"),
    line("obenjo","名前も味噌も言えた！ 味噌の勝ちだね〜！"),
    line("katana","カタナです。"),
    line("breaker","好きな遊びも言える？"),
    line("katana","刀は持ってないよ。"),
    line("obenjo","遊びの話だよ〜。刀じゃなくてもいいんだよ。"),
    line("katana","聞いてたけど、刀の話かと思った。まあいいや。"),
    line("ham","ハムです。よろしくお願いします。"),
    line("teaver","ハムくん、宮城県から毎日歩いてくるんだよ！"),
    line("player","宮城県から、歩いて？"),
    line("ham","うん。慣れると平気だよ。荷物も持つよ。"),
    line("volde","大きいからって、何でも持たせたらだめだけどね。"),
    line("volde","次、私。ぼるで。"),
    line("volde","見ればだいたいわかる。"),
    line("teaver","でもスーツケースは見てなかったよね！"),
    line("volde","その話、今する？"),
    line("teaver","高知の遠足の帰りに、徳島でバスを乗り換えたときね。"),
    line("teaver","ぼるでちゃん、スーツケースをバスに置いてきたの！"),
    line("volde","後から届いたし。自己紹介で勝手に言わないで。"),
    line("hustler","ハスラー。プログラムならだいたい作れる。"),
    line("akane","工作も得意？"),
    line("hustler","同じ紙を何枚も切るのは興味ない。"),
    line("obenjo","紙切る機械も作れるの？ じゃあ私のぶんも切って〜！"),
    line("hustler","必要なら機械を作る。そっちの方が速い。"),
    line("akane","あかねです。今日は椅子と名札を準備しました。"),
    line("breaker","行事の順番も、あかねくんが一緒に確認してくれたよ。"),
    line("akane","忘れないように紙へ書いただけだよ。"),
    line("teaver","八人終わった？ じゃあ質問していい？"),
    line("player","この歳でも、役割みたいなのってあるんだなぁ。",{thought:true}),
    line("breaker","質問はあとでね。まず教室を案内してもらおう。"),
    line("okuba","ぼくがやる。工作の棚は触る前に声かけて。崩れるから。"),
    line("obenjo","奥歯くん、昨日ここ崩してたもんね〜！ どこが危ないか一番くわしいよね！"),
    line("okuba","ぼくが直したんだぞ！ 崩したとこだけ覚えてんな！"),
    line("ham","重い箱は下に置いたよ。落ちたら危ないから。"),
    line("player","ハムくん、運ぶのを手伝おうか？"),
    line("ham","ありがとう。これは大丈夫。"),
    line("ham","二人で持つ箱は、あとでお願いするね。"),
    line("katana","絵本の棚はこっち。背表紙の色で並べた。"),
    line("player","すごく見つけやすいね。"),
    line("katana","でしょ。読む順番はちがっても、戻す場所はわかる。"),
    line("obenjo","私はおままごとの味噌を増やしたよ〜。赤味噌と白味噌。"),
    line("hustler","データ構造としては分類が二段階になった。悪くない。"),
    line("obenjo","味噌を褒められた〜！"),
    line("akane","それから、困ったときのカードをここに置いたよ。"),
    line("akane","言葉で言いにくいとき、カードを先生に渡すんだ。"),
    line("player","みんなが過ごしやすいように、いろいろ考えてあるんだね。"),
    line("breaker","そう。ルールだけじゃなくて、みんなが工夫して作ってる教室なんだ。"),
    line("teaver","案内終わった？ 次はクリスマスの話？ ケーキの話？"),
    line("breaker","うん。みんなが一番楽しみにしてる相談を始めよう。")
  ],"tr_recess_day1",{bg:"年中組教室",chars:["children","breaker"],bgm:"bright_kindergarten",ambient:"classroom"}),

  ...sequence("older_recess",[
    line("narrator","休み時間、園庭の端で大きな段ボールが風にあおられていた。"),
    line("chigero","それ、押さえるよ。年中組の子が下に入らないようにね。"),
    line("chigero","血反吐。困ったときは声をかけて。"),
    line("maeda","前田です。面白いことを始める係です。"),
    line("maeda","今のところ、段ボールが飛びそう。"),
    line("toshi","としくん。話を聞いてから一緒に考えるよ。"),
    line("volde","としさ〜〜ん！！"),
    line("narrator","ぼるでちゃんはぱっと顔を輝かせ、としくんの隣まで駆けていった。"),
    line("volde","としさん、今なにしてるの？ 私も隣でやりたい！"),
    line("obenjo","ぼるでちゃん、としくんのこと大好きだね〜。"),
    line("volde","大好き！ おべんじょちゃん、今気づいたの？"),
    line("maeda","こっちにも同じ音量で挨拶してくれていいよ。"),
    line("volde","前田くんはさっき段ボールに挨拶してたでしょ。返事あった？"),
    line("toshi","段ボールのこっち側、持ってくれる？"),
    line("volde","もちろん！ としさん、終わったら次も一緒にやろ！"),
    line("chigero","昨日、奥歯くんが怒ってたときも、前田くんが笑わせようとしてさらに怒らせてたよね。"),
    line("maeda","あれは笑いの助走が長かっただけ。"),
    line("okuba","助走いらない。"),
    line("maeda","はい、失敗を認めます。"),
    line("player","年長組も、いつも完璧ってわけじゃないんだな。",{thought:true}),
    line("chigero","私だって年中組のころは色々あったよ。"),
    line("maeda","血反吐ちゃんがエナドリ飲みすぎて、幼稚園から脱走した話？"),
    line("chigero","あのあと先生が焦って探しにきたよ。みんなは真似しないでね。"),
    line("teaver","血反吐ちゃん、昔から勢いがすごかったんだ！"),
    line("chigero","勢いだけじゃないよ。戻ってきて、ちゃんと先生に謝った。"),
    line("toshi","今は、走る前に水分の量も決めてる。"),
    line("chigero","そういうこと。失敗したら次のやり方を考える。"),
    line("narrator","年長組の三人は、年中組の子たちに囲まれながら段ボールを片づけた。")
  ],"chapter_2",{bg:"園庭",chars:["chigero","toshi","maeda","children"],bgm:"bright_kindergarten",ambient:"playground"}),

  ...sequence("older_free",[
    line("narrator","レストランから戻る前の自由時間、廊下の長机で年中組と年長組が一緒に休んでいた。"),
    line("maeda","40万円のステーキを食べた顔、誰か再現できる？"),
    line("hustler","再現しなくていい。"),
    line("maeda","では本人による実演です。"),
    line("hustler","やらない。"),
    line("chigero","前田くん、ハスラーくんが嫌がってるなら止めよう。"),
    line("maeda","はい。今日は止めるところまでが余興です。"),
    line("toshi","{playerAddress}、次の確認で迷ってる？"),
    line("player","持ち物確認を、誰にどこまで任せるか迷ってる。"),
    line("toshi","まず一人ずつ声をかけて、最後に二人で見直すといいよ。"),
    line("katana","二人で見るなら、私は一人で見るね。"),
    line("toshi","カタナちゃんは、見る場所を一つに決めるとやりやすいよ。"),
    line("katana","わかった。見る場所は全部。"),
    line("toshi","……まずは入口だけにしよう。"),
    line("chigero","わからないときは、わからないって言っていいからね。"),
    line("obenjo","私、わかった！ 味噌の場所ならわかるよ〜。"),
    line("maeda","味噌の場所だけは、園内地図より正確。"),
    line("volde","としさん、持ち物チェックの見本やろ！ 私は隣ね！"),
    line("teaver","さっきからずっと隣にいるじゃん！"),
    line("volde","そうだよ！ 実況するなら次の情報ちょうだい。"),
    line("narrator","休憩が終わり、年長組は明日の飾り付けも一緒に行うことを伝えた。"),
    line("toshi","明日は会場で一緒に作業しよう。"),
    line("chigero","困ったら三人の誰かを呼んで。全部任せるんじゃなくて、一緒にやろう。"),
    line("maeda","司会と余興は任せて。滑ったら、みんなで笑って。"),
    line("player","明日、もう一度会うのが楽しみだ。",{thought:true})
  ],"belong_01",{bg:"幼稚園の廊下",chars:["chigero","toshi","maeda","children"],bgm:"warm_teamwork",ambient:"classroom"}),

  ...sequence("c2_before",[
    line("narrator","机を大きな輪に動かし、真ん中に白い紙が置かれた。"),
    line("akane","サンタさんに、何をしたら喜んでもらえるかな。"),
    line("okuba","食べるもの。朝から来るなら、お腹すいてると思う。"),
    line("hustler","移動コストを考えると、片手で食べられるものが合理的。"),
    line("volde","サンタさん、写真撮るでしょ。見た目も大事。"),
    line("obenjo","味噌汁は？ あったかいよ〜。"),
    line("katana","クリスマスだから、ケーキがいい。丸いやつ。"),
    line("teaver","ケーキなら飾れるし、ろうそくも立てられるし、歌も歌える！"),
    line("ham","みんなの好きなものを少しずつ入れたら、特別になるね。"),
    line("breaker","いい案だね。じゃあ、明日ひとり一つ具材を持ってこよう。"),
    line("player","持ち物の確認が必要になりそうだ。",{thought:true}),
    line("akane","ぼくはケーキじゃなくて、サンタさんへのプレゼントを考えてもいい？"),
    line("breaker","あかねくん、こういうの得意そうだね。"),
    line("breaker","もちろん。あかねくんに任せるよ。"),
    line("narrator","あかねくんは、先生の顔を一度だけ見てから頷いた。")
  ],"cake_plan_01",{bg:"年中組教室",chars:["children","breaker"],bgm:"christmas_preparation",ambient:"classroom"}),

  ...sequence("cake_plan_ingredients",[
    line("okuba","ぼくのは小さくて、いちごみたいな色のやつ。"),
    line("katana","私は黄色いもの。ケーキに黄色は合うから。"),
    line("teaver","私は細くて、白くて、ちょっとだけ甘いやつ！"),
    line("ham","ぼくのは、朝ごはんにもなるよ。"),
    line("hustler","ぼくのは冷たいやつ。手でも人数分に割れそう。"),
    line("obenjo","私のはざくざくするよ〜。お茶といっしょに食べるとおいしいの！"),
    line("volde","巻くと赤いバラみたいになるやつ！ おつまみの売り場で見たんだよね。")
  ],"cake_plan_02",{chars:["children","breaker"]}),

  ...sequence("c2_after",[
    line("narrator","連絡を終えると、園児たちは紙に具材の絵を描き始めた。"),
    line("okuba","持ってくるものは、名前も書いて。混ざったら困る。"),
    line("volde","見ればわかるでしょ。私はちゃんと映えるものにするし。"),
    line("katana","私は黄色いもの。ケーキに黄色は合うから。"),
    line("player","どんな黄色かは、明日までのお楽しみだね。"),
    line("katana","うん。わかったら面白くない。"),
    line("teaver","私は細くて、白くて、ちょっとだけ甘いやつ！"),
    line("hustler","仕様を口頭で公開すると、最適解に収束する。秘密でいい。"),
    line("ham","ぼくのは、朝ごはんにもなるよ。"),
    line("obenjo","私のは、ざくざくするよ〜。"),
    line("player","みんなの説明を聞くほど、完成形が楽しみになってきた。",{thought:true}),
    line("okuba","明日はぼくが作る。順番も考えてくる。"),
    line("player","料理担当、頼りにしてるね。"),
    line("okuba","……うん。ちゃんと作る。"),
    line("breaker","相談はここまで。次は会場に飾るものを作ろう。"),
    line("narrator","机の上から具材の紙が片づき、色紙とモールが運ばれてきた。")
  ],"chapter_3",{bg:"年中組教室",chars:["children"],bgm:"christmas_preparation",ambient:"classroom"}),

  ...sequence("c3_before",[
    line("yamaken","今日は失敗してもいい材料を、たくさん用意しました。"),
    line("yamaken","切り直しても、貼り直しても大丈夫。まず手を動かしてみよう。"),
    line("momo","材料は色ごとに分けておいたよ。足りないものがあったら教えてね。",{chars:["yamaken","momo","children"]}),
    line("momo","カタナちゃん、その紙はこっちの箱だよ。"),
    line("katana","こっち？ こっちの隣？"),
    line("momo","赤い箱の、右側ね。ゆっくりで大丈夫。"),
    line("okuba","失敗しないようにやれば、一回で終わる。"),
    line("yamaken","一回でできるのも立派。やり直せるのを知るのも立派だよ。"),
    line("hustler","完成条件を先に決めたい。必要個数は？"),
    line("akane","入口に輪飾り二本、窓に星を八個、舞台に大きい飾り一個。"),
    line("hustler","要件が明確なら、分担表を作る。"),
    line("akane","分担表ができたら、輪飾りもお願い。"),
    line("hustler","同じ輪をつなぐだけなら、誰かに任せたい。"),
    line("obenjo","あれ〜？ 輪飾りって言ったらハスラーくん止まっちゃった！"),
    line("hustler","LEDを動かすならやる。単純作業とは別。"),
    line("toshi","去年、僕たちは折り目を先に全部つけてから切ったよ。"),
    line("maeda","前田くんの折り目は、なぜか全部ギャグの顔になったけどね。"),
    line("chigero","でも、みんなが笑って手を動かせたから役には立った。"),
    line("toshi","まず一つ作って、見本にするとわかりやすいよ。"),
    line("katana","見本を見た。丸い刀を作るね。"),
    line("toshi","星の輪飾りだよ。"),
    line("katana","星の輪飾りの丸い刀。"),
    line("obenjo","私は味噌の輪っかにする〜。"),
    line("chigero","二人とも、飾りの場所だけは空けておいてね。"),
    line("maeda","年中組は自由でいい。自由すぎると、僕が司会で回収します。"),
    line("teaver","分担表におしゃべり係ある？"),
    line("volde","それはもう担当してるじゃん。"),
    line("narrator","笑い声の間に、はさみの音が少しずつ増えていった。")
  ],"craft_slump_01",{bg:"工作中の教室",chars:["yamaken","children"],bgm:"christmas_preparation",ambient:"paper_scissors"}),

  ...sequence("craft_obenjo_paper",[
    line("narrator","おべんじょちゃんが、奥歯くんの前に並んでいた赤い紙に手を伸ばした。"),
    line("okuba","おい待て！ それ星に使うから先に数えてたんだよ！"),
    line("obenjo","一枚くらいいいじゃん！ 赤味噌の輪っかに赤がいるの！"),
    line("okuba","一枚足りなくなるから数えてんだよ！"),
    line("obenjo","じゃあ一枚もらうって今言うね。これで数え直せるよ！"),
    line("player","赤い切れ端ならそっちの箱にもあるよ。輪っかにできそう？"),
    line("obenjo","できる！ 奥歯くん、あとで星とのりを貸しっこしよ〜。"),
    line("okuba","星は貸さない。のりはいいよ。")
  ],"c3_before_24"),

  ...sequence("craft_slump",[
    line("narrator","ハスラーくんは輪を一つだけ作ると、のりのふたを閉めた。"),
    line("hustler","あと十九個もまったく同じ？ やる気なくなった。"),
    line("akane","じゃあ半分ずつやる？"),
    line("hustler","輪っかは任せた。ぼくはLEDの点灯パターン考えてくる。"),
    line("narrator","ハスラーくんは紙の束をあかねくんの前に滑らせ、配線の図を描き始めた。"),
    line("okuba","勝手に係を抜けるなよ！ あかねくん、こっちにも仕事あるんだぞ！",{se:"explosion",shake:true}),
    line("player","輪っかは机の真ん中に置こう。手が空いた人から一つずつ頼める？"),
    line("akane","うん。道具もここに置いておくね。")
  ],"craft_01",{chars:["hustler","akane","okuba"]}),

  craft_volde_windup:n("obenjo","奥歯くん、星は何回折り直したの〜？ 私の味噌の家はもう完成したよ！","craft_explosion",{chars:["obenjo","okuba","children"]}),

  ...sequence("c3_after",[
    line("narrator","大きな音のあと、教室の手が一斉に止まった。"),
    line("ham","奥歯くんは、ちゃんと完成させたいんだよね。"),
    line("okuba","みんなで作るって決めたのに、進まないから。"),
    line("akane","じゃあ、できた数じゃなくて、次に何をするか確認しよう。"),
    line("hustler","残りを一覧にした。"),
    line("hustler","星四、輪飾り一、舞台飾り一。"),
    line("katana","私の長いリボン、舞台の端なら使える？"),
    line("yamaken","使えるよ。端から端まで届くのは、これだけだ。"),
    line("katana","じゃあ、これは失敗じゃないね。"),
    line("obenjo","味噌のおうちは、サンタさんの休憩所にする〜。"),
    line("player","本来の指示とは違うけれど、飾る場所は見つけられそうだ。",{thought:true}),
    line("teaver","私、輪っかつなぐ！ 話しながらでも手は動くよ！"),
    line("volde","じゃあ私は色の順番見る。同じ色が続くと写真で沈むから。"),
    line("okuba","切るところ、ぼくがまとめてやる。"),
    line("ham","できた飾りを箱にまとめるのは任せて。"),
    line("akane","みんなの得意なこと、ちゃんと一個ずつあるね。"),
    line("narrator","さっきまで別々だった作業が、一本の流れになっていく。"),
    line("player","奥歯くん、最後の星を台紙に貼るの、手伝おうか？"),
    line("okuba","角を押さえてて。今度はずれない。"),
    line("narrator","星は少しだけ傾いたが、奥歯くんは貼り直さなかった。"),
    line("okuba","これでいい。みんなの飾りと並べる。")
  ],"chapter_4",{bg:"工作中の教室",chars:["children","yamaken"],bgm:"warm_teamwork",ambient:"paper_scissors"}),

  ...sequence("craft_ham_load",[
    line("teaver","じゃあハムくん、輪っかも向こうの作業机に運んでくれる？"),
    line("obenjo","こっちの材料の箱もお願い〜。ハムくんなら一回で持てるよね！"),
    line("ham","うん。箱を持ってから輪っかを……あ、星もまだだった。"),
    line("narrator","ハムくんの席には、塗りかけの星が置きっぱなしだった。"),
    line("player","箱詰めはあとで一緒にやろう。今は自分の星、塗りたい？"),
    line("ham","うん。青いところまで塗ってから行きたい。"),
    line("teaver","じゃあ輪っかは私が持つ！ 箱は二人で持てばいいね。")
  ],"c3_after_16"),

  ...sequence("c4_before",[
    line("breaker","工作はここまで。手を洗ったら、出かける前に飲み物を飲もうね。"),
    line("momo","雑巾、ここに置いておくね。使ったら洗い場へ戻してね。",{chars:["breaker","momo","obenjo"]}),
    line("teaver","今日はカルピス？ 昨日は麦茶で、その前は——"),
    line("akane","コップを運んでから続き聞くね。"),
    line("ham","ぼく、トレー持つよ。"),
    line("player","半分ずつ持とう。みんなの分だから。"),
    line("ham","うん。その方が曲がるところも安全だね。"),
    line("narrator","工作の紙くずを集める袋が、まだ教室の隅に残っている。"),
    line("breaker","飲み終わったら工作の片付け。忘れ物の確認はお昼から戻ってきてからね。"),
    line("okuba","最後にまとめれば早い。"),
    line("player","最後に慌てないよう、今できることも見ておこう。",{thought:true})
  ],"calpis_01",{bg:"水分休憩",chars:["children","breaker"],bgm:"bright_kindergarten",ambient:"classroom"}),

  ...sequence("c4_after_calpis",[
    line("narrator","床がきれいになると、テーブルの下から紙の星が一枚出てきた。"),
    line("katana","それ、私の。"),
    line("katana","名前を書いてないけど、切り方でわかる。"),
    line("player","角が少し丸いね。"),
    line("katana","痛くない星にした。小さい子が触っても大丈夫。"),
    line("breaker","そこまで考えてたんだ。明日の飾りの箱に入れておこう。"),
    line("katana","うん。もうなくさないように、名前書いとく。"),
    line("volde","じゃあ裏にね。表にでっかく書いたら名札になるよ。"),
    line("obenjo","雑巾、洗ってきたよ〜。泡いっぱいにした。"),
    line("player","よく絞ったら、窓際を拭くのに使えるよ。"),
    line("obenjo","今度は一緒にやる〜。"),
    line("hustler","片付けの動線が悪い。ゴミ袋を出口側に移動する。"),
    line("akane","じゃあぼく、忘れ物の箱を入口へ持っていくね。"),
    line("narrator","机の上が片づくと、園児たちは上着を着て玄関に並んだ。"),
    line("breaker","そろったね。お昼ごはんを食べにレストランへ行こう。")
  ],"tr_restaurant",{bg:"水分休憩",chars:["katana","obenjo","breaker"],bgm:"warm_teamwork",ambient:"classroom"}),
  tr_restaurant:transition("一日目・昼食","近くのレストラン","steak_01",{meta:{period:"昼食",eventId:"steak"},bg:"レストラン",ambient:"restaurant"}),

  ...sequence("c4_lunch",[
    line("narrator","店を出たあと、ハスラーくんは伝票の数字を何度も見直していた。"),
    line("hustler","見間違えた原因は、桁区切りを最後まで確認しなかったこと。"),
    line("obenjo","ハスラーくん、次は値段をしゃべる機械を作って〜！"),
    line("hustler","一回の読み間違いで、能力全体を評価しないで。"),
    line("player","次に同じことを防ぐなら、どうする？"),
    line("hustler","注文前に声に出して読む。高額なら先生にも確認する。"),
    line("breaker","次は注文する前に、一緒に確認しよう。"),
    line("teaver","40万円あったらサッカーボール何個？"),
    line("akane","今は数えないで、園に着いたら忘れ物確認しよう。"),
    line("player","あかねくん、次の予定までちゃんと覚えてる。",{thought:true}),
    line("narrator","園に戻ると、玄関に忘れ物箱が待っていた。")
  ],"tr_free_time_day1",{bg:"幼稚園外観",chars:["hustler","breaker","children"],bgm:"bright_kindergarten",ambient:"street"}),

  ...sequence("c4_close",[
    line("narrator","持ち物の確認が終わり、机の上には手袋が一つだけ残った。"),
    line("ham","ぼくのじゃない。ぼくのは大きいから。"),
    line("volde","名前ないけど、縫い目でティーバーちゃんの。"),
    line("teaver","ほんとだ！ 朝、片方だけポケットに入れたんだった！"),
    line("player","ぼるでちゃん、よく気づいたね。"),
    line("volde","見てればわかるよ。みんな、置く場所に癖あるし。"),
    line("akane","忘れ物箱、明日も入口に置いておこう。"),
    line("breaker","賛成。片付けまで終わったら、最後はサンタさんへの手紙です。"),
    line("narrator","窓の外はもう薄い橙色に変わっていた。"),
    line("player","手紙を書いたら、今日は終わりか。",{thought:true})
  ],"chapter_5",{bg:"年中組教室",chars:["children","breaker"],bgm:"warm_teamwork",ambient:"evening_school"}),

  ...sequence("c5_before",[
    line("narrator","便箋と色鉛筆が、机に配られた。"),
    line("narrator","封筒も、ひとりに一枚ずつ置かれている。"),
    line("breaker","上手な字じゃなくていいよ。サンタさんに伝えたいことを書こう。"),
    line("okuba","お願いだけじゃなくて、明日のことを書いてもいい？"),
    line("breaker","もちろん。自分の言葉なら何でもいい。"),
    line("ham","ぼく、長くなりそう。紙もう一枚ある？"),
    line("akane","予備を取ってくるね。"),
    line("player","あかねくん、自分の分を書く時間も残してね。"),
    line("akane","うん。先に一行だけ書いておく。"),
    line("narrator",`あかねくんは『${LETTERS.akane.lines[0]}』と書いた。`),
    line("narrator","それから、便箋を伏せた。"),
    line("volde","ねえ、手紙って好きな人の話を書いてもいいの？")
  ],"letters_01",{bg:"手紙を書く教室",chars:["children","breaker"],bgm:"gentle_letter",ambient:"pencil"}),

  ...sequence("letters_akane_load",[
    line("katana","あかねくん、封筒の表ってどっち？"),
    line("obenjo","私の色鉛筆も探してほしい〜。さっき黄色使ってたの。"),
    line("narrator","あかねくんは自分の鉛筆を置いた。便箋にはまだ名前しか書いていない。"),
    line("akane","封筒を見てから紙を取って……黄色はどこだっけ。"),
    line("player","予備の紙と鉛筆は私が取ってくるよ。封筒も机で一緒に見よう。")
  ],"c5_before_08"),

  ...sequence("c5_after",[
    line("narrator","話が落ち着くと、教室には鉛筆の音が戻ってきた。"),
    line("obenjo","私の手紙、まだ見ないでね〜。最後に読むやつだから。"),
    line("player","わかった。封筒に入れるまで見ないよ。"),
    line("katana","『サンタさんへ』の次、何を書けばいい？"),
    line("player","今日うれしかったことから書いてみたらどうかな。"),
    writtenLetterLine("katana",0),
    writtenLetterLine("katana",1),
    writtenLetterLine("teaver",0),
    writtenLetterLine("teaver",1),
    writtenLetterLine("okuba",0),
    writtenLetterLine("okuba",1),
    writtenLetterLine("ham",0),
    line("player","どんなお手伝いをしてるかも書くと、サンタさんに伝わりそうだね。"),
    writtenLetterLine("ham",1),
    writtenLetterLine("hustler",0),
    writtenLetterLine("hustler",1),
    writtenLetterLine("volde",0),
    writtenLetterLine("volde",1),
    writtenLetterLine("akane",1),
    line("narrator","全員の封筒が、大きな赤い箱へ一通ずつ入っていく。"),
    line("breaker","明日、サンタさんが来たら渡そう。今日はここまで。"),
    line("player","明日も、みんなの話をちゃんと聞こう。",{thought:true})
  ],"interlude",{bg:"手紙を書く教室",chars:["children"],bgm:"gentle_letter",ambient:"pencil"}),

  ...sequence("interlude",[
    line("narrator","園児たちが帰り、教室に椅子を引く音だけが残った。"),
    line("breaker","初日、お疲れさま。想像より忙しかった？"),
    line("player","忙しかったです。でも、同じ行動でも理由が違うんだと思いました。"),
    line("breaker","そこに気づけたなら十分。理由がわかっても、うまくいかない日はあるけどね。"),
    line("yamaken","工作の星、いい出来だったよ。傾いてるのも含めて。"),
    line("takao","明日のLEDは、ハスラーくんが来たらワイと一緒に調整しようか。"),
    line("breaker","あの子、数字のことになると立ち直るの早いですよね。"),
    line("takao","すぐ仕組みにしちゃうもんねえ。ワイも見習いたいなあ。"),
    line("yamaken","俺は先に帰るよ。サンタの袋、職員室に置いたから。"),
    line("breaker","ありがとうございます。帽子も入ってます？"),
    line("yamaken","深めのやつを選んでおいた。"),
    line("narrator","ブレーカー先生は自分の前髪を確かめ、少しだけ息をついた。"),
    line("takao","少し外に出るかい？"),
    line("breaker","はい。五分だけ、明日の相談もいいですか？")
  ],"smoking1_01",{bg:"年中組教室",chars:["breaker","takao","yamaken"],bgm:"sunset",ambient:"evening_school"}),

  interlude_takao_intro:n("narrator","照明のコードを抱えた先生が、教室の扉から顔を出した。","interlude_takao_name",{chars:["takao","breaker","yamaken"]}),
  interlude_takao_name:n("takao","はじめまして。たかおです。年長組を担当してます。","interlude_takao_stage"),
  interlude_takao_stage:n("takao","明日の会はワイが照明と音を見てるよ。困ったら声かけてね。","interlude_takao_reply"),
  interlude_takao_reply:n("player","よろしくお願いします。","interlude_06"),

  ...sequence("c6_morning",[
    line("narrator","二日目の朝、園舎には昨日より早く明かりがついていた。"),
    line("momo","おはよう。昨日はどうだった？ ちゃんと休めた？",{chars:["momo","player"]}),
    line("player","忙しかったけど、少しずつ名前を覚えました。"),
    line("momo","それならよかった。今日も無理しすぎないでね。"),
    line("player","昨日作った飾りの箱が置いてある。今日はこれをみんなで飾るんだ。",{thought:true}),
    line("takao","おはよう。今日は予定が多いから、ひとつずつ確認しよう。",{chars:["takao"]}),
    line("player","はい。年長組との飾り付けと、スポーツ。"),
    line("player","それからケーキ作りと、クリスマス会。"),
    line("takao","よく覚えてるねえ。ハムくんが来る前に大きい箱を動かしとこうか。"),
    line("player","いつも頼られているからですか？"),
    line("takao","そうだねえ。あの箱、気づくともう運んでくれてるからね。"),
    line("narrator","二人で箱を持ち上げると、中から鈴が小さく鳴った。"),
    line("takao","サンタ用。まだ内緒ね。"),
    line("akane","おはよう。鈴の音、聞こえたよ。"),
    line("takao","早いね、あかねくん。",{chars:["takao","akane"]}),
    line("akane","プレゼント、壊れないように先に置きたくて。"),
    line("player","中身はまだ秘密？"),
    line("akane","うん。渡すまではね。"),
    line("narrator","あかねくんは赤い箱を、サンタの袋のすぐ隣に置いた。")
  ],"arrival_01",{bg:"幼稚園外観",chars:["momo"],bgm:"bright_kindergarten",ambient:"winter_morning"}),

  ...sequence("c6_arrival",[
    line("narrator","ハムくんの後ろから、年長組の三人が手を振って入ってきた。"),
    line("toshi","おはよう。今日は年中組のお手伝いに来たよ。"),
    line("maeda","箱の中、もう見た！ 星がいっぱいでいいね。"),
    line("chigero","揉めたら呼んで。話を順番に聞くから。"),
    line("volde","としさ〜〜ん！！ こっちから私の飾り見て！"),
    line("toshi","うん。どこを工夫したか教えて。"),
    line("volde","色が暗くならないように、金色を間に入れたの。"),
    line("volde","としさんに聞いてもらえるなら、金色の話だけでもあと三つあるよ！"),
    line("maeda","奥歯くん、星の角きれいだね。"),
    line("okuba","二回やり直した。最後は、手伝ってもらって台紙に貼った。"),
    line("chigero","やり直した回数も、完成の一部だな。"),
    line("hustler","たかお先生は？ LEDの制御を先に確認したい。"),
    line("takao","準備できてるよ〜。まずは試しに点けてみようか。"),
    line("narrator","年中組と年長組の声が混ざり、会場が急に広く感じられた。")
  ],"c6_breaker_absence_01",{bg:"飾り付け前のクリスマス会場",chars:["toshi","maeda","chigero","children"],bgm:"christmas_preparation",ambient:"hall"}),

  ...sequence("c6_breaker_absence",[
    line("narrator","年中組も八人そろった。ティーバーちゃんが廊下をのぞいた。"),
    line("teaver","ねえ、なんで今日ブレーカー先生いないの？"),
    line("takao","昨日みんなにハゲって言われて、へこんだんだよ。",{chars:["takao","teaver","children"]}),
    line("teaver","えっ、じゃあ今日ずっと来ないの？"),
    line("takao","今日はワイが代わりに見るよ。困ったら呼んでね〜。")
  ],"decorate_01"),

  ...sequence("decorate_tension",[
    line("narrator","奥歯くんが並べた星を、ぼるでちゃんが端から貼り直し始めた。",{chars:["okuba","volde","obenjo","katana","chigero"]}),
    line("okuba","待って！ そこは入口から見えるように並べたんだよ！"),
    line("obenjo","赤ばっかり！ 奥歯くんのツリーは信号ずーっと赤だね〜！"),
    line("okuba","信号じゃねえよ！ ぼるでちゃんも勝手にはがすな！！",{se:"explosion",shake:true}),
    line("katana","その星、こっちのリボンにつけるんだっけ？"),
    line("player","待って、まだ貼らないで。えっと……どこまで貼ったっけ？"),
    line("narrator","{playerName}ははがれた星を両手で受け止めた。"),
    line("player","星を貼る手はいったん止めよう。箱を運ぶ係と、並びを決める係から決めようか。")
  ],"manage_decorate"),

  ...sequence("c6_after",[
    line("narrator","最後の飾りが留まると、ハスラーくんのLEDが順番に点いた。"),
    line("hustler","赤、緑、白。"),
    line("hustler","音に合わせて、三段階で切り替える。"),
    line("takao","昨日のうちに設計してたの〜？"),
    line("hustler","単純作業は苦手。でも自動化するなら話は別。"),
    line("player","輪飾りは一個でやめたのに、LEDはずっと準備してたんだ。",{thought:true}),
    line("maeda","点いたとき、みんな笑ったね。大成功。"),
    line("chigero","言い合いもあったけど、止まらず進めたのは立派。"),
    line("toshi","説明を変えると、できることが増えるね。"),
    line("katana","下のリボンできた。昨日の角が丸い星も入口につけたよ。"),
    line("volde","曲がってるところも教えてくれた。ちゃんと見えてたし。"),
    line("katana","最初からここにいたよ。"),
    line("narrator","ぼるでちゃんは一瞬黙り、リボンの端をまっすぐ直した。"),
    line("akane","次はスポーツ。会場を片づけたら、体育館へ移動しよう。"),
    line("takao","みんな、走る前にお水飲んだかい？")
  ],"older_team_choice",{bg:"LEDで装飾されたクリスマス会場",chars:["children","toshi","maeda","chigero","takao"],bgm:"warm_teamwork",ambient:"hall"}),

  older_team_choice:c("player","飾り付けの次は、クリスマス会の出し物を決める時間になった。誰に相談しよう？",[
    {id:"older_ask_chigero",label:"血反吐ちゃんに、みんなの意見をまとめてもらう",next:"older_chigero_result",evaluate:{target:"chigero",points:{"協調性":2,"公平性":2}}},
    {id:"older_ask_toshi",label:"としくんに、作業と練習の順番を相談する",next:"older_toshi_result",evaluate:{target:"toshi",points:{"観察力":2,"個別対応力":2}}},
    {id:"older_ask_maeda",label:"前田くんに、司会と余興の案を出してもらう",next:"older_maeda_result",evaluate:{target:"maeda",points:{"協調性":2,"共感力":2}}},
    {id:"older_do_together",label:"年中組と年長組で、まず一つずつ案を出す",next:"older_together_result",evaluate:{target:"all",points:{"協調性":3,"公平性":2}}}
  ]),
  older_chigero_result:n("chigero","みんなの案を一度ぜんぶ聞くよ。途中で笑っても、最後まで聞こう。","older_chigero_result_02"),
  older_chigero_result_02:n("maeda","僕の案は、登場した瞬間に転ぶ司会。","older_chigero_result_03"),
  older_chigero_result_03:n("chigero","それは最後まで聞いた結果、やめておこう。","chapter_7"),
  older_toshi_result:n("toshi","先に短い練習をして、できた人が次を教える順番にしよう。","older_toshi_result_02"),
  older_toshi_result_02:n("katana","短い練習、終わった。次は長い練習？","older_toshi_result_03"),
  older_toshi_result_03:n("toshi","まず、できたところを確認しよう。","chapter_7"),
  older_maeda_result:n("maeda","司会は任せて。余興は、みんなが一回ずつ変なポーズをする。","older_maeda_result_02"),
  older_maeda_result_02:n("okuba","ぼくはやらない。","older_maeda_result_03"),
  older_maeda_result_03:n("maeda","怒ってる顔も、ポーズとしては満点。","chapter_7"),
  older_together_result:n("player","年中組は歌、年長組は司会。まずは短く合わせてみることにした。","older_together_result_02"),
  older_together_result_02:n("chigero","途中で変えてもいいけど、変えたことはみんなに伝えよう。","older_together_result_03"),
  older_together_result_03:n("toshi","それなら、困った人が置いていかれないね。","chapter_7"),

  ...sequence("c7_before",[
    line("akane","ルールを説明するね。勝った数より、全員がボールに触れた回数を数えます。"),
    line("teaver","パスが大事ってこと！ 私、声出す係もやる！"),
    line("okuba","男子もちゃんと走る。"),
    line("ham","強く投げすぎないようにする。"),
    line("katana","ボールが来たら、先に向かっていけばいい？"),
    line("akane","うん。でも周りを一回見てからね。"),
    line("obenjo","奥歯くん、もう勝ったみたいな顔してるね〜！ 得点表に丸つけとく？"),
    line("player","ぼるでちゃんは不安そうに、靴の先を見ている。",{thought:true}),
    line("player","得意じゃなくても、声や作戦で参加できるよ。"),
    line("volde","じゃあ相手の配置見る。空いてる場所ならわかるし。"),
    line("hustler","得点表は自動集計したいけど、今日は紙で妥協する。"),
    line("takao","準備運動から始めよう。音楽かけるから、間を空けてね。"),
    line("narrator","明るい音楽と一緒に、園児たちが大きく腕を回した。")
  ],"sports_01",{bg:"園庭または体育館",chars:["children","takao"],bgm:"sports",ambient:"gym"}),

  sports_okuba_score_snap:n("okuba","つけるな！ 勝った顔ってなんだよ！ 普通に立ってるだけだろ！","sports_volde_nerves"),
  sports_volde_nerves:n("volde","そもそも、走るのが速い人だけで決まらないよね？","c7_before_08"),

  ...sequence("sports_akane_load",[
    line("katana","あかねくん、こっちの列で合ってる？"),
    line("teaver","あかねくん、タイマーもお願い！ 私パスの声出すから！"),
    line("narrator","あかねくんは列を直してタイマーを受け取った。自分の順番だけ紙に書き忘れていた。"),
    line("akane","みんなの番はあるよ。ぼくは計るから、入れなくても大丈夫。"),
    line("player","あかねくんもパスしたい？ タイマーなら私が持てるよ。"),
    line("akane","うん。ほんとは一回やりたかった。")
  ],"c7_before_02"),

  ...sequence("c7_after",[
    line("narrator","競技が終わると、全員が床へ座り込んだ。"),
    line("teaver","最後のパス、見た？ 三人つながったよ！"),
    line("okuba","ティーバーちゃんの声、遠くても聞こえた。"),
    line("teaver","いつも聞こえるよ！"),
    line("akane","今日は、それがみんなの助けになったね。"),
    line("volde","空いてる場所を言ったのも私。二回当たった。"),
    line("player","ぼるでちゃんの観察で、パスが止まらなかったよ。"),
    line("volde","まあ、走る以外ならできるから。"),
    line("katana","私は三回ボールに着いた。二回は転んだ。"),
    line("chigero","転んでもすぐ戻った。あれは強い。"),
    line("ham","みんなが替えのズボン探してくれて、助かった。"),
    line("player","困ったときに言ってくれたから、みんなで動けたんだよ。"),
    line("ham","次は、破れる前にも言う。"),
    line("takao","よし。着替えと手洗いが終わったら、最後の準備へ行こう。",{chars:["children","takao"]})
  ],"chapter_8",{bg:"園庭または体育館",chars:["children","chigero"],bgm:"sports",ambient:"gym"}),

  ...sequence("c8_before",[
    line("narrator","調理台には、名前を書いた袋が七つ並んでいた。"),
    line("momo","お皿とスプーンは、会場の配膳台に置いておくね。",{chars:["momo","okuba","children"]}),
    line("momo","奥歯くん、重いボウルは一緒に運ぼうか？"),
    line("okuba","大丈夫。……でも、端を持って。"),
    line("okuba","手を洗った人から材料を置いて。開けるのはぼくが言ってから。"),
    line("ham","ボウル、ここでいい？"),
    line("okuba","うん。重いから真ん中。ありがとう。"),
    line("teaver","私、飾りの説明していい？ まだ開けないけど！"),
    line("hustler","工程表を貼った。"),
    line("hustler","混ぜる、重ねる、飾る。"),
    line("hustler","最後に冷やす。"),
    line("volde","飾るところは最後。勝手に中へ入れないでよ。"),
    line("okuba","材料は全部使う。持ってきた意味があるから。"),
    line("player","みんな、自分の具材がどう使われるか楽しみにしている。",{thought:true}),
    line("yamaken","包丁と火は園長が担当。ほかは奥歯くんの指示を聞こう。",{chars:["children","yamaken"]})
  ],"cake_01",{bg:"ケーキ作りの調理スペース",chars:["children","yamaken"],bgm:"christmas_preparation",ambient:"kitchen"}),

  ...sequence("cake_obenjo_taste",[
    line("narrator","ぱりっと音がした。おべんじょちゃんが自分の袋を開けている。"),
    line("okuba","今開けるなって言ったばっかだろ！"),
    line("obenjo","味見だよ！ ざくざくが消えてたら持ってきた意味ないじゃん！"),
    line("okuba","じゃあ空っぽになる前に止めてよ！"),
    line("obenjo","一個しか食べてないよ！ ほら、奥歯くんの分も一個だけ。"),
    line("okuba","……ざくざくだ。もう袋閉じていいよ。")
  ],"c8_before_06"),

  ...sequence("cake_parallel",[
    line("narrator","奥歯くんは園長にボウルを押さえてもらいながら、スポンジの端までクリームを伸ばした。",{bg:"ケーキ作りの調理スペース",chars:["okuba","yamaken"],ambient:"kitchen"}),
    line("momo","ケーキはここに任せて、みんなは会場の準備に行こう。",{chars:["momo","children"]}),
    line("narrator","会場では、前田くんがマイクを持って立ち位置を確かめていた。",{bg:"飾り付け後のクリスマス会場",chars:["maeda","teaver"],ambient:"hall"}),
    line("maeda","ぼくが『それでは』って言ったら、みんなで拍手ね。"),
    line("teaver","私が『それでは』って言ってもいい？ 自分で言って自分で拍手する！"),
    line("volde","司会を乗っ取るの早っ！ おべんじょちゃん、そっちの席にナプキンお願い。",{chars:["volde","obenjo","katana","ham"]}),
    line("obenjo","ぜんぶ畳んだよ〜。一枚だけ味噌のお皿の形にした！"),
    line("katana","星がリボンに引っかかってる。ハムくん、端を持ってくれる？"),
    line("ham","うん。一緒にやろう。ぼくがリボンを持ってる間に星を直せる？"),
    line("narrator","照明卓では、ハスラーくんが色の切り替えを一つずつ試していた。",{chars:["takao","hustler"]}),
    line("takao","拍手が鳴ったら計り始めて、八秒後に白ね。"),
    line("narrator","あかねくんは赤い箱のリボンを結び直して、迎える順番を前田くんと確認した。",{chars:["akane","maeda"]}),
    line("narrator","その頃、調理台では奥歯くんが最後のスポンジをそっと重ねていた。",{bg:"ケーキ作りの調理スペース",chars:["okuba","yamaken"],ambient:"kitchen"})
  ],"c8_cake_after_01"),

  ...sequence("c8_cake_after",[
    line("narrator","ケーキは冷蔵庫へ入り、調理台に甘い香りだけが残った。"),
    line("okuba","順番どおりにできた。崩れてない。"),
    line("player","みんなの材料を、ひとつも忘れなかったね。"),
    line("okuba","持ってきたものは全部大事だから。"),
    line("obenjo","ナプキン終わったよ〜。ざくざく、ちゃんと入った？",{chars:["okuba","obenjo","volde"]}),
    line("okuba","入れたよ。あとはしっかり冷やす。"),
    line("volde","生ハムはどこ？ 開けて見ていい？"),
    line("okuba","本番まで待って。せっかく冷やしてるんだから。"),
    line("volde","はーい。奥歯シェフ、見ていい時間になったら呼んでよ〜！"),
    line("player","みんな、まだ自分の材料がどうなったか気になってるみたい。",{thought:true}),
    line("hustler","冷やしてる間に、こっちもLEDの最終テストを済ませる。",{chars:["okuba","hustler","akane"]}),
    line("akane","ぼくも、プレゼントを取りに行ってくる。")
  ],"gift_01",{bg:"ケーキ作りの調理スペース",bgm:"christmas_preparation",ambient:"kitchen"}),

  cake_okuba_excavation_snap:n("okuba","シェフってからかうな！ 冷えたらちゃんと呼ぶよ！","c8_cake_after_10"),

  ...sequence("c8_after",[
    line("narrator","あかねくんは赤い箱を両手で抱え、会場の裏口へ向かった。"),
    line("player","ずいぶん大事そうに持ってるな。",{thought:true}),
    line("akane","サンタさんが来たら、最初に渡してもいい？"),
    line("player","みんなの前で渡そう。きっと喜ぶよ。"),
    line("akane","うん。開けるところ、みんなで見たいな。"),
    line("takao","照明、これで試すのはおしまいだね。"),
    line("takao","ハスラーくん、起動ボタンお願いしていいかい？"),
    line("hustler","本番は一回押すだけ。複雑な操作は裏側に隠した。"),
    line("player","使う人が迷わないようにしたんだね。"),
    line("hustler","迷う時間は、パーティーにはいらない。"),
    line("takao","みんな会場へ。サンタさんを迎える準備をしよう。"),
    line("narrator","扉の向こうで、鈴が一度だけ試しに鳴った。"),
    line("akane","……もう近くにいるね。")
  ],"chapter_9",{bg:"飾り付け後のクリスマス会場",chars:["akane","hustler","takao"],bgm:"christmas_preparation",ambient:"hall"}),

  ...sequence("c9_before",[
    line("narrator","年中組と年長組が、決められた席へ順番に座った。"),
    line("maeda","照明がついたら、拍手の合図ね。"),
    line("teaver","拍手のあと歌う？ 歌ってから拍手？"),
    line("toshi","最初は静かに待って、サンタさんが入ったら拍手。"),
    line("teaver","わかった。静かに待つ話なら、あとでいっぱいする。"),
    line("chigero","奥歯くん、ケーキの台は安定してる？"),
    line("okuba","確認した。切る線もつけた。"),
    line("katana","入口の低い星、サンタさん見えるかな。"),
    line("player","入ってすぐの場所だから、きっと気づくよ。"),
    line("volde","写真はLEDが白になった瞬間。赤だと生ハムの色が沈むから。"),
    line("hustler","白は八秒後。カウント表示はしない。自然に見せる。"),
    line("ham","椅子、足りてる。西田先生の分もあるよ。"),
    line("akane","サンタさんの隣は空けておいて。プレゼント渡すから。"),
    line("player","みんなの声、最初より聞き分けられるようになったな。",{thought:true}),
    line("narrator","照明が落ち、赤と緑のLEDだけが残った。"),
    line("narrator","廊下から、ゆっくりと鈴の音が近づいてくる。")
  ],"party_01",{bg:"LEDで装飾されたクリスマス会場",chars:["children","toshi","maeda","chigero"],bgm:"christmas_party",ambient:"party_room"}),

  ...sequence("santa_words",[
    line("santa","喧嘩をすることは悪いことではないぞ。"),
    line("santa","自分の気持ちを伝えるということはより仲良く、信頼できる関係になるということじゃ。"),
    line("santa","年長組のお兄さんお姉さんもたくさん喧嘩して大人になったしのお。"),
    line("santa","ただ、ちゃんと喧嘩した後はごめんなさいじゃ。"),
    line("santa","自分の気持ちをしっかり伝えられる大人になっていくんじゃぞ。"),
    line("santa","まぁ、君たちがこの言葉を理解する頃にはできるようになってると思うがの。"),
    line("santa","ふぉっふぉっふぉ。")
  ],"santa_pause",{bg:"LEDで装飾されたクリスマス会場",chars:[],bgm:"fight_resolution",ambient:"party_room"}),

  ...sequence("final_before",[
    line("narrator","西田先生を囲む声が落ち着くと、片付けが始まった。"),
    line("ham","机、二人で運ぶ？"),
    line("player","うん。今日は半分ずつ持とう。"),
    line("ham","その方が、明日も足が動くね。"),
    line("akane","プレゼントの箱、サンタさんが持って帰ったよ。"),
    line("player","あかねくんの準備、大成功だったね。"),
    line("akane","みんなも笑ってたから、よかった。"),
    line("katana","低い星、一枚だけ持って帰っていいって。"),
    line("volde","それ、角丸いやつ。写真でもちゃんと見えてた。"),
    line("katana","最初から見えてたよ。"),
    line("volde","……うん。見えてた。"),
    line("okuba","ケーキは次、材料の置き方から確認する。"),
    line("hustler","工程表に『用途を聞く』を追加すればいい。"),
    line("obenjo","次もざくざくは入れたい〜。"),
    line("teaver","次はスポーツのあとにケーキ？ それとも先に——"),
    line("breaker","続きはまた今度。今日はみんな、よく頑張った。"),
    line("momo","二日間、お疲れさま。",{chars:["momo","breaker"]}),
    line("momo","園児たちも、来てくれてうれしかったと思うよ。"),
    line("narrator","最後の椅子が戻り、園児たちは一人ずつ帰っていった。",{bg:"幼稚園外観",chars:[]}),
    line("player","反省すること、いっぱいあるな。",{thought:true})
  ],"ending_01",{bg:"年中組教室",chars:["children"],bgm:"after_party",ambient:"evening_school"}),

  final_obenjo_crunch:n("okuba","いいよ。次はどこに入れるか一緒に決めよ。","final_before_15"),
  final_breaker_return:n("narrator","いつもの服に着替えたブレーカー先生が、片付けの終わる頃に教室へ顔を出した。","final_before_16"),

  // Older saves may still be parked in the former feedback sequence.
  older_final_01:{redirect:true,next:"ending_breaker"},
  older_final_02:{redirect:true,next:"ending_breaker"},
  older_final_03:{redirect:true,next:"ending_breaker"},
};

const WORKDAY_SCENES={
  nishida_intro:n("nishida","こんにちは。理事長の西田です。二日間よろしくね。","work_briefing",{
    bg:"職員室",chars:["nishida","breaker"],expression:"normal",portraitScene:"director_intro"
  }),
  ...sequence("nishida_class",[
    line("nishida","みんな、職場体験の人にちゃんと挨拶できた？",{expression:"cheerful"}),
    line("teaver","できたよ！ 理事長は、自分の番を待ってたの？"),
    line("nishida","廊下で順番待ちしてたわけじゃないよ。",{expression:"angry"}),
    line("narrator","理事長は片手を上げて、それから休み時間の子たちに道を空けた。")
  ],"tr_recess_day1",{bg:"年中組教室",chars:["nishida","teaver"],portraitScene:"director_class"}),
  ...sequence("nishida_receipt",[
    line("nishida","みんなおかえり。ハスラーくん、その伝票はどうしたの？",{expression:"thinking"}),
    line("hustler","ステーキ一皿で、40万円でした。"),
    line("nishida","一皿で？",{expression:"surprised"}),
    line("narrator","理事長は伝票をのぞき込んで、金額のところで手を止めた。"),
    line("hustler","理事長なら、桁を間違えずに読めます？"),
    line("nishida","今は読めるけど、急に試されると困るな。",{expression:"troubled"}),
    line("narrator","理事長は後頭部に手をやった。ハスラーくんは伝票をたたんだ。")
  ],"tr_free_time_day1",{bg:"幼稚園外観",chars:["nishida","hustler"],portraitScene:"director_receipt"}),

  ...sequence("start_intro",[
    line("player","楽しみだな〜二日間の職場体験〜〜",{thought:true,chars:[]}),
    line("breaker","おはよう！ 年中組のブレーカーです。好きな食べ物はIQOSです。"),
    line("breaker","あ、最後にひとつ。前は声優やってました！"),
    line("player","いい声だな。思ってたより若いし、華やかなタバコの匂いがする。",{thought:true}),
    line("momo","ももです。上履きの袋はここに置いてね。",{chars:["momo","breaker"]}),
    line("yamaken","おはよう。園長のやまけんです。二日間よろしくね。",{chars:["yamaken","breaker"]}),
    line("yamaken","教室は廊下の突き当たり。分からないことがあったら聞いてね。"),
    line("breaker","ありがとうございます。教室に行く前に、職員室で名簿を渡しますね。"),
    line("breaker","これ、年中組八人の名簿。名前の横に顔が載ってるよ。",{bg:"職員室",chars:["breaker"]}),
    line("breaker","明日はクリスマス会なんだ。今日は年中組のみんなと準備してもらいたい。"),
    line("breaker","俺も別の仕事があるから、手が止まってる子がいたら見てあげてね。"),
    line("breaker","全員を一緒に見るのは難しいかも。よろしく！")
  ],"work_briefing",{bg:"幼稚園外観",chars:["breaker"],bgm:"bright_kindergarten"}),
  work_briefing:{type:"briefing",bg:"職員室",next:"tr_intro_hall"},
  ...sequence("start_class",[
    line("breaker","ほら、みんな挨拶してー。名前と好きなものを教えてね。"),
    line("okuba","奥歯。お菓子が好き。今日はクッキー持ってきた。"),
    line("obenjo","お菓子食べすぎて奥歯ないよ〜！"),
    line("okuba","歯の自己紹介は頼んでねえよ！"),
    line("breaker","じゃあ次、おべんじょちゃんの番。好きな味噌は？"),
    line("obenjo","おべんじょです！ 白味噌が好き！"),
    line("katana","カタナ。好きな味噌は……私も味噌なの？"),
    line("breaker","味噌じゃなくていいよ。好きなものは？"),
    line("katana","あ、じゃあ折り紙。赤がいい。"),
    line("teaver","ティーバー！ サッカーと恋バナとドラマが好き！"),
    line("teaver","昨日のドラマさ、全員寝たふりしてるところに——"),
    line("breaker","待って。俺も録画してるから、その先はお昼にね。"),
    line("ham","ハムです。歩くのが好き。今日も宮城から歩いてきたよ。"),
    line("breaker","雨の日はどうしてるの？"),
    line("ham","長靴。きょうは晴れたからこの靴。"),
    line("volde","ぼるで。恋バナが好き。年長のとしくんはもっと好き！"),
    line("teaver","高知の遠足の帰り、徳島でバス乗り換えたときの話もする？"),
    line("obenjo","スーツケース、前のバスに置いてきたやつだ〜！"),
    line("volde","あとで届いたから！ 私の好きなものの話だったでしょ！"),
    line("hustler","ハスラー。プログラミングが好き。家の噴水も勝手に色が変わるようにした。"),
    line("breaker","もともと何色だったの？"),
    line("hustler","白だけ。つまんないでしょ。"),
    line("akane","あかねです。みんなで遊ぶのが好き。明日のサッカーもぼくが考えたんだ。"),
    line("okuba","ゴール決めたらクッキー食べていい？"),
    line("akane","終わったらみんなで食べよう。お皿も出しておくね。"),
    line("player","みんな良い子だな〜。",{thought:true}),
    line("player","この歳でも、役割みたいなのってあるんだなぁ。",{thought:true}),
    line("teaver","先生の名札は？ ハゲって書いとく？"),
    line("breaker","そこはブレーカー。なんでそっちが先に出るの。")
  ],"tr_recess_day1",{bg:"年中組教室",chars:["children","breaker"],bgm:"bright_kindergarten"}),
  ...sequence("work_cake_plan",[
    line("breaker","明日はサンタさんにケーキを作ろう。好きな材料を一人一つ持ってきて。"),
    line("okuba","ケーキはぼくが作る。袋に名前だけ書いといて。"),
    line("akane","ぼくはサンタさんへのプレゼントを考えてもいい？"),
    line("breaker","あかねくん、こういうの得意そうだね。お願いしていい？"),
    line("volde","私のは薄くてしょっぱいやつ。くるっと巻けるよ。何かは明日のお楽しみ！"),
    line("ham","ぼくのは牛乳をかけると朝ごはんになるよ。かける前はパリパリ。"),
    line("obenjo","ざくざくで甘じょっぱいおやつ！ お茶といっしょだとおいしいよ〜。"),
    line("breaker","心配な子がいたら二人まで先にお家へ連絡できるよ。どの子にしようか？")
  ],"work_contacts",{bg:"年中組教室",chars:["children","breaker"]}),
  cake_plan_gift_reply:n("akane","うん！ サンタさんの好きなもの、考えてくるね。","cake_plan_hints_ask",{chars:["akane","breaker"],expression:"happy"}),
  cake_plan_hints_ask:n("player","みんなはどんな材料を持ってくる？ 名前は内緒でいいから、ヒントを一つずつ教えて。","work_cake_plan_05",{chars:["volde","ham","obenjo","hustler","teaver","katana","okuba"]}),
  ...sequence("cake_plan_hints",[
    line("hustler","冷凍庫に入ってるやつ。外はパリパリで、中は冷たくて甘い。"),
    line("teaver","白くて細長いお菓子！ ポキッて折って食べるんだ。"),
    line("katana","黄色くて真ん中に穴が開いてる、甘い果物だよ。"),
    line("okuba","ちっちゃい山みたいなやつ。上がいちご味で下がチョコ。")
  ],"work_cake_plan_08"),
  work_contacts:{type:"contacts",next:"work_cake_plan_end"},
  work_cake_plan_end:n("narrator","先生が連絡を入れた。奥歯くんは持ち帰るメモに『あした ケーキ』と書いた。","chapter_3"),
  ...sequence("work_craft_intro",[
    line("yamaken","窓に並べる星が八個。輪飾りが二本。舞台に置く大きい飾りが一つ。"),
    line("momo","折り紙とのりは箱に入れておいたよ。机まで運んで使ってね。",{chars:["yamaken","momo","children"]}),
    line("yamaken","壁はあした。今日は、お昼までにできた分を箱に入れよう。",{chars:["yamaken","obenjo"]}),
    line("obenjo","もう折っていい？ ハスラーくん、そっちの紙も全部使う？"),
    line("player","待って。紙は一回置いて！ どの係をやるか決めよう。")
  ],"work_craft",{bg:"工作中の教室",chars:["yamaken","children"],ambient:"paper_scissors",meta:{eventId:"craft",period:"午前"}}),
  work_craft:{type:"shift",round:"craft",next:"chapter_4"},
  ...sequence("work_snack",[
    line("breaker","レストランにみんなで予約してあるよ。出かける前に飲み物ね。"),
    line("teaver","今日はカルピス？ 昨日は麦茶だったよね。その前は……"),
    line("momo","コップこっちに置くね。")
  ],"calpis_01",{bg:"水分休憩",chars:["breaker","momo","teaver"]}),
  calpis_cloth:n("momo","雑巾持ってきたよ。ここ置いておくね。","calpis_03",{chars:["momo","obenjo","okuba"]}),
  calpis_visitor:n("narrator","明日の会に使う紙コップを届けに来た保護者が、置いてあった雑巾で床を拭いた。","calpis_later"),
  work_calpis_own_ok:n("obenjo","自分で拭いたよ〜！ 雑巾も洗い場ね。","work_restaurant_intro"),
  work_calpis_own_miss:n("obenjo","乾くように紙を一枚ずつ並べといたよ！","work_calpis_realize"),
  work_calpis_realize:n("obenjo","……あれ。紙までびしょびしょにしちゃった。","work_calpis_rescue",{expression:"sorry"}),
  work_calpis_rescue:n("momo","紙はよけるね。雑巾はこっち。出発前に一緒に拭いちゃおう。","work_restaurant_intro"),
  work_restaurant_intro:n("breaker","靴を履いたら行こう。今日は厨房を使うから、お昼だけ近くのレストランにしてあるよ。","tr_restaurant"),
  work_bill:n("breaker","お店には俺が話すよ。保護者にも連絡するから、みんなは先に玄関で待ってて。","work_back_01"),
  ...sequence("work_back",[
    line("narrator","会計の話はブレーカー先生が引き継いだ。園児たちは先生と園へ戻った。"),
    line("teaver","40万円あったらボール何個？"),
    line("hustler","今日は数字の話、もういい。")
  ],"tr_free_time_day1",{bg:"幼稚園外観",chars:["teaver","hustler","breaker"]}),
  steak_drama:n("teaver","昨日のドラマでも伝票見て止まってた！ そのあと主人公が失踪したけど。","steak_drama_reply"),
  steak_drama_reply:n("hustler","参考にならんな。","steak_choice"),
  ...sequence("work_belong",[
    line("teaver","ぼるでちゃん、かばん持った？"),
    line("volde","持ってるけど？"),
    line("teaver","スーツケースも？"),
    line("volde","今日スーツケース持ってきてないから！")
  ],"belong_choice",{bg:"年中組教室",chars:["teaver","volde"],meta:{eventId:"belongings",period:"夕方"}}),
  work_belong_late:n("narrator","今朝床を拭いている間、かばんは玄関に運ばれていた。まずは全員分を教室に戻した。","work_belong_01",{condition:"snackLate",bg:"年中組教室"}),
  work_belong_pair:n("narrator","二人組で名前を読み合わせると、ティーバーちゃんの手袋が椅子の下から出てきた。","chapter_5"),
  work_belong_self:n("narrator","自分で全員分を確かめた。手袋が見つかるころには、園児たちは先に机へ集まっていた。","chapter_5"),
  work_belong_ham:n("narrator","ハムくんは全員分のかばんを見た。自分の上着は、最後まで椅子の背に残っていた。","chapter_5"),
  ...sequence("work_letters",[
    line("breaker","サンタさんへの手紙を書こう。封筒は机に置いてあるよ。"),
    line("okuba","『たのしみ』ってひらがなでいい？"),
    line("akane","うん。ぼくもひらがなで書いてる。"),
    line("katana","あかねくん、こっちが封筒の表？"),
    line("obenjo","黄色の鉛筆も探してほしい〜！"),
    line("narrator","あかねくんは自分の鉛筆を置いた。封筒をひっくり返している。"),
    line("volde","手紙って好きな人の話も書いていいのかな。私はとしさんのこと書けるよ！"),
    line("teaver","え、サンタさんに恋バナ読まれるの？ どこまで書くの？"),
    line("volde","おべんじょちゃんの話とか？"),
    line("obenjo","それは言わないで。")
  ],"letters_reveal",{bg:"手紙を書く教室",chars:["children","breaker"],bgm:"gentle_letter"}),
  ...sequence("work_letters_end",[
    line("obenjo","書いたけど、私のはまだ見ないでね〜。"),
    line("narrator","おべんじょちゃんは便箋を折ると、封筒にしまった。"),
    line("breaker","手紙は赤い箱へ。あした渡すね。")
  ],"interlude"),
  ...sequence("work_interlude",[
    line("narrator","最後のお迎えが終わって教室はすっかり静かになった。机を拭いていると、コードを肩にかけた先生が入ってきた。",{chars:[]}),
    line("breaker","こちらは年長組のたかお先生です。俺の上司でもあります。"),
    line("takao","はじめまして。年長組のたかおです。明日は照明はワイが見るね。"),
    line("player","よろしくお願いします。",{addressedTo:"takao"}),
    line("takao","初日、どうだったの〜？",{expression:"happy"}),
    line("player","思っていたより大変でした。",{addressedTo:"takao"}),
    line("takao","あのクラスはねえ。賑やかだからねえ。",{expression:"happy"}),
    line("breaker","いやあ、今日は本当に助かりました。",{expression:"happy"}),
    line("breaker","明日もよろしくお願いしますね！"),
    line("player","はい！ ありがとうございました。",{addressedTo:"breaker"}),
    line("narrator","机を拭き終え、名札を外して荷物をまとめた。"),
    line("breaker","たかお先生、このあとちょっと外行きません？"),
    line("takao","いいよ〜。"),
    line("player","では、お先に失礼します。また明日。",{addressedTo:"breaker"})
  ],"day1_departure",{bg:"年中組教室",chars:["breaker","takao"],bgm:"sunset"}),
  day1_departure:n("narrator","先生たちに一礼して、静かになった廊下を玄関まで歩いた。","day1_gate",{bg:"幼稚園の廊下",chars:[]}),
  day1_gate:n("narrator","園の門を出て、そのまま家へ向かった。","tr_day1_smoking",{bg:"幼稚園外観",chars:[]}),
  tr_day1_smoking:transition("その頃","園舎裏に併設された喫煙所","smoking1_settle",{bg:"夕焼けの喫煙所",sceneCut:"interlude",meta:{period:"夕暮れ",eventId:"smoking1"},bgm:"sunset"}),
  smoking1_settle:n("narrator","ブレーカー先生とたかお先生は、園に併設された喫煙所に移動した。二人で一服しながら話し始めた。","smoking1_01",{bg:"夕焼けの喫煙所",chars:[]}),
  ...sequence("smoking1_banter",[
    line("breaker","最近マジでひどくないですか？",{expression:"troubled"}),
    line("takao","ブレーカーくんが反応するから面白いんじゃない？",{expression:"happy"}),
    line("breaker","いや、普通に傷つくんですよね。"),
    line("takao","ははは。"),
    line("breaker","明日もう休もうかな。"),
    line("takao","サンタさんどうするのよ。",{expression:"normal"})
  ],"smoking1_03",{bg:"夕焼けの喫煙所",chars:["breaker","takao"]}),
  smoking1_sunset:n("narrator","二人の話し声が途切れると、園舎裏には風の音だけが残った。","day2_01",{bg:"夕焼けの喫煙所",chars:[]}),
  work_hats:n("breaker","帽子かぶったら今度は隠してるって言うんですよ。あの子たち。","work_hats_reply"),
  work_hats_reply:n("takao","じゃあワイが先にかぶっとこうか。どっちが先生か当ててもらおう。","smoking1_03"),
  ...sequence("work_decor_morning",[
    line("momo","おはよう！ 昨日どうだった？ 帰ってちゃんと寝た？"),
    line("player","大変でしたけど、帰ったらすぐ寝ちゃいました。おはようございます。"),
    line("narrator","ももさんと教室へ向かうと、年中組が八人そろっていた。ティーバーちゃんは廊下をのぞいた。",{bg:"飾り付け前のクリスマス会場"}),
    line("teaver","なんで今日ブレーカー先生いないの？"),
    line("takao","昨日みんなにハゲって言われて、へこんだみたいだよ。今日はワイが見るね。"),
    line("volde","としさ〜〜ん！！ 今日はこっちで一緒にやろ！",{chars:["toshi","volde","children"]}),
    line("toshi","おはよう。まず箱を開けようか。"),
    line("narrator","",{dynamic:"craft"}),
    line("takao","ハスラーくんはワイとLEDね。ほかの係を決めてもらえるかい？")
  ],"work_decorate",{bg:"幼稚園外観",chars:["momo","takao","children"],meta:{eventId:"decorate",period:"午前"}}),
  work_decorate:{type:"shift",round:"decorate",next:"work_decor_end"},
  work_decor_end:n("maeda","次は出し物決めよう！ 司会はぼくね。","work_performance",{bg:"飾り付け後のクリスマス会場",chars:["maeda","children"]}),
  work_performance:{type:"performance",bg:"飾り付け後のクリスマス会場",next:"chapter_7"},
  ...sequence("work_sports_intro",[
    line("akane","ミニサッカーやるよ。四人で組んで、ゴールに入れたら一点。"),
    line("akane","四回プレーしたら終わり。点が多いほうが勝ち！"),
    line("akane","線の色を二つにしたから、点が入ったら赤い線まで戻ってね。笛はぼくがやる！"),
    line("teaver","今日はちゃんとパス見るから、空いたところ走って！"),
    line("volde","走る場所なら読めるし。あれ、なんで思った方向に飛ばないの？")
  ],"work_match",{bg:"園庭または体育館",chars:["akane","teaver","volde"],meta:{eventId:"sports",period:"昼"}}),
  work_match:{type:"match",bg:"体育館",next:"work_sports_end"},
  work_sports_end:n("volde","もう一球だけ！ 今のは足じゃなくて地面のせいだから！","chapter_8",{bg:"体育館",chars:["volde","teaver","ham"]}),
  ...sequence("work_party_intro",[
    line("momo","開演までもう少し。お皿とスプーンだけ先に出しておくね。"),
    line("okuba","ケーキは先に作るよ。あとは開演まで冷やしておく。"),
    line("akane","プレゼント台もいるよ。あっちの椅子どけたら置けそう。"),
    line("takao","ワイとハスラーくんは照明を見てるね。どこから急ぐか決めてもらえるかい？")
  ],"work_party",{bg:"ケーキ作りの調理スペース",chars:["momo","okuba","akane","takao"]}),
  work_party:{type:"shift",round:"party",bg:"飾り付け後のクリスマス会場",next:"work_party_ready"},
  work_party_ready:n("narrator","会場から拍手が聞こえた。ケーキを運ぶのは、サンタさんが来てからだ。","chapter_9",{dynamic:"partyReady",chars:[]}),
  ...sequence("work_cake_finish",[
    line("narrator","奥歯くんは持ち寄った材料を全部使った。生ハムもクリームの間へ敷いた。"),
    line("narrator","最後にクリームで覆って、いちごを並べた。見えるのは白いクリームといちごだけだ。"),
    line("okuba","できた。開演まで冷やしとくね。"),
    line("narrator","奥歯くんが調理している間、残りの園児は会場で配膳と出し物の支度をしていた。",{bg:"飾り付け後のクリスマス会場",chars:["momo","akane","maeda"]}),
    line("akane","プレゼント、サンタさんが入ってきたら渡すね。開けるとこ見たいな。")
  ],"work_party"),
  ...sequence("work_opening",[
    line("narrator","",{dynamic:"opening"}),
    line("narrator","",{dynamic:"show"}),
    line("narrator","",{dynamic:"performance"}),
    line("narrator","舞台の拍手が止むと、重たい扉の向こうから鈴が近づいてきた。",{se:"santa"})
  ],"party_02",{bg:"LEDで装飾されたクリスマス会場",chars:["maeda","children"],bgm:"christmas_party",meta:{eventId:"party",period:"クリスマス会"}}),
  ...sequence("work_show",[
    line("maeda","ぼくの見本より長く立てた人、もう一回やって！",{condition:"showPose"}),
    line("katana","もう片方も上げるの？",{condition:"showPose"}),
    line("maeda","サンタさんが屋根から入るときに通るのはどこでしょう？",{condition:"showQuiz"}),
    line("obenjo","台所！ おにぎりあるよ〜！",{condition:"showQuiz"}),
    line("maeda","煙突が正解。おにぎりは帰りに寄ってください。",{condition:"showQuiz"}),
    line("maeda","二番あったの？ あ、拍手はもうちょっと待ってくださーい！",{condition:"showSong"}),
  ],"work_opening_04",{chars:["maeda","children"]}),
  work_star_display:n("narrator","舞台の端には、横向きに立てかけた巨大な星があった。","work_opening_02",{condition:"starFloor"}),
  work_star_flash:n("narrator","","party_santa_worry",{condition:"starMount",dynamic:"star",chars:["santa","hustler","takao"]}),
  work_fight_katana:n("katana","落ちた皿、こっち集めるの？ まだ踏みそうだけど。","work_fight_teaver",{chars:["katana","teaver","okuba","volde"]}),
  work_fight_teaver:n("teaver","待って！ いまお皿の話とケーキの話が同時に聞こえる！","fight_again_noise"),
  work_fight_drama:n("teaver","さっきのドラマの二人、皿を片付けるとこで仲直りするんだよ！","work_fight_safety",{condition:"dramaDuo",chars:["teaver","volde","momo"]}),
  work_fight_safety:n("momo","通路は空けたよ。お皿はもう拾ったから、足元は大丈夫。","work_final_response",{chars:["momo","okuba","volde","ham","akane"]}),
  work_final_response:{type:"finalResponse",bg:"飾り付け後のクリスマス会場",next:"fight_santa_stands"},
  work_makeup_rose:n("narrator","奥歯くんが紙ナプキンのバラをいちごの横にかざした。ぼるでちゃんが『そこ！』と指をさした。","work_makeup_07",{condition:"finalRose"}),
  ...sequence("work_makeup",[
    line("narrator","客席が空くと、奥歯くんとぼるでちゃんが同じお皿に手を伸ばした。二人とも手を引っ込めた。"),
    line("volde","さっきシェフって何回も言ってごめん。"),
    line("volde","次は作る前に言う。生ハムは上にのせたいって。"),
    line("okuba","ぼくも怒鳴ってごめん。バラはちょっと見たかった。"),
    line("obenjo","私も袋を開けてごめん。ざくざく、次は一緒にのせてもいい？"),
    line("okuba","うん。次は混ぜる前に呼ぶよ。"),
    line("narrator","奥歯くんがお皿を重ねると、ぼるでちゃんが下から支えた。おべんじょちゃんはフォークを集めた。"),
    line("obenjo","ハムくん、この箱いっしょに持ってくれる？ 無理なら私もう一往復するよ〜。",{chars:["obenjo","ham","akane"]}),
    line("ham","うん。これは二人で持てるよ。そっちの端お願い。"),
    line("akane","じゃあぼく、椅子だけ戻したら帰るね。みんなのかばんは各自でー！"),
    line("volde","スーツケースも各自でしょ？ 先に言っといたからね！",{chars:["volde","teaver","akane"]}),
    line("narrator","ティーバーちゃんが吹き出した。皿を運んでいた奥歯くんも、つられて笑った。")
  ],"work_final_tidy",{bg:"LEDで装飾されたクリスマス会場",chars:["okuba","volde","obenjo"]}),
  work_final_tidy:n("narrator","椅子を片づけると、かばんを背負った年長組が教室の戸口に並んだ。","older_farewell_01",{bg:"飾り付け後のクリスマス会場",chars:["chigero","toshi","maeda"]}),
  older_farewell_01:n("chigero","じゃあ先に帰るね。二日間おつかれ！","older_farewell_02",{variants:[
    {flag:"seniorChigero",text:"飾り付けのとき、呼んでくれてありがと！ じゃあ先に帰るね。"}
  ]}),
  older_farewell_02:n("toshi","また園庭に来たら声かけてね。じゃあね！","older_farewell_03",{variants:[
    {flag:"seniorToshi",text:"飾りの見本、役に立ってたらいいな。じゃあね！"}
  ]}),
  older_farewell_03:n("maeda","出し物楽しかったね！ あ、マイクはもう返したよ。","work_final_return",{variants:[
    {flag:"showPose",text:"ポーズ大会、奥歯くんが笑ったの見た？ あの顔こそ舞台でやればよかったのに。"},
    {flag:"seniorMaeda",text:"飾り付けのとき呼んでくれたから、ぼくも出番あったよ！ じゃあまたね。"}
  ]}),
  work_final_return:n("narrator","年長組が帰ったあと、ブレーカー先生がいつもの服で顔を出した。","final_before_16",{bg:"飾り付け後のクリスマス会場",chars:["breaker","momo"]})
};

function integrateWorkday(scenes){
  Object.assign(scenes,WORKDAY_SCENES);
  const next={
    tr_day1_morning:"start_intro_01",tr_to_classroom:"start_class_01",
    start_intro_12:"nishida_intro",start_class_29:"nishida_class_01",work_back_03:"nishida_receipt_01",
    older_recess_23:"older_recess_28",older_free_10:"older_free_18",older_free_22:"older_free_24",
    tr_cake_plan:"work_cake_plan_01",work_cake_plan_04:"cake_plan_gift_reply",
    work_cake_plan_07:"cake_plan_hints_01",tr_craft:"work_craft_intro_01",
    tr_snack:"work_snack_01",calpis_02:"calpis_cloth",calpis_together:"work_restaurant_intro",
    calpis_self:"work_restaurant_intro",calpis_ham:"work_restaurant_intro",calpis_scold_04:"work_restaurant_intro",
    steak_01:"steak_04",steak_report:"work_bill",steak_alone:"work_bill",steak_react_05:"steak_drama",
    tr_letters:"work_letters_01",letters_good:"work_letters_end_01",letters_stop:"work_letters_end_01",letters_change:"work_letters_end_01",
    tr_after_school:"work_interlude_01",smoking1_02:"work_hats",tr_day2:"work_decor_morning_01",
    tr_sports:"work_sports_intro_01",tr_kitchen:"cake_01",cake_03:"work_cake_finish_01",
    tr_party:"work_opening_01",work_opening_01:"work_star_display",party_08:"work_star_flash",
    fight_cake_player:"fight_again_unheard",fight_again_volde_reply:"work_fight_katana",fight_again_noise:"work_fight_drama",tr_final:"work_makeup_01",
    work_makeup_06:"work_makeup_rose"
  };
  for(const [id,target] of Object.entries(next))if(scenes[id])scenes[id]={...scenes[id],next:target};
  const update=(id,extra)=>Object.assign(scenes[id],extra);
  const recess=[
    ["narrator","休み時間。園庭に出ると、年長組の三人がベンチに座っていた。"],
    ["chigero","職場体験の人？ 前田、ここ詰めてあげて。"],
    ["chigero","あたしは血反吐。年中さんと遊ぶときもだいたいここにいるよ。"],
    ["maeda","前田です。本日はベンチの真ん中を予約しておりました。"],
    ["chigero","端も日が当たってるよ。"],
    ["toshi","としです。年中さんと遊ぶとき、ボールは向こうのかごにあるよ。"],
    ["volde","としさ〜〜ん！！"],
    ["narrator","ぼるでちゃんが、としくんの隣へ駆けていった。"],
    ["volde","としさん、今日もここで遊ぶ？ 私も隣に座る！"],
    ["obenjo","ぼるでちゃん、さっき前田くんには手振っただけだよ〜。"],
    ["volde","前田くんは一回で聞こえるでしょ。としさん、ここ詰めるね！"],
    ["maeda","ベンチの予約、もう一人キャンセルでーす。"],
    ["toshi","じゃあ前田くんのかばん、ぼくの足元に置こうか。"],
    ["chigero","休み時間終わったら、ボールだけ片付けようね。"],
    ["okuba","あっちのかご空いてたよ。取ってくる。"],
    ["chigero","助かる！ あたしも行くね。"],
    ["maeda","奥歯くん、昨日みたいに変な顔しなくていい？"],
    ["okuba","あれで笑うと思ってたのかよ！"],
    ["maeda","近くで見ればいけるかと思って。"],
    ["player","前田くんと奥歯くん、よく一緒に遊ぶんだな。"],
    ["chigero","前田、あんたも年中のときは先生にしょっちゅう探されてたでしょ。"],
    ["maeda","エナドリ飲みすぎて幼稚園から脱走した血反吐ちゃんに言われたくないなあ。"],
    ["chigero","あのあと先生が焦って探しにきたよ。門の横にいたのに。"]
  ];
  recess.forEach(([speaker,text],index)=>update("older_recess_"+String(index+1).padStart(2,"0"),{speaker,text}));
  update("older_recess_28",{text:"奥歯くんと血反吐ちゃんがボールをかごへ戻した。教室に向かう途中も、前田くんは変な顔を試していた。",bg:"幼稚園の廊下"});
  update("older_free_01",{text:"レストランから園に戻ると、廊下の長机に年長組が集まっていた。"});
  const free=Object.keys(scenes).filter(id=>/^older_free_\d+$/.test(id)).at(-1);
  update(free,{next:"work_belong_late"});
  update("calpis_choice",{choices:scenes.calpis_choice.choices.map(c=>c.id==="calpis_later"?{...c,label:"奥歯くんの判断に任せる",next:"calpis_visitor"}:
    c.id==="calpis_self"?{id:"calpis_own",label:"おべんじょちゃんに任せる",next:"work_calpis_own_ok",
      check:{key:"calpis-own",baseRate:1,specific:"obenjo",success:"work_calpis_own_ok",fail:"work_calpis_own_miss"},
      evaluate:{target:"obenjo",points:{"個別対応力":2}}}:c.id==="calpis_together"?{...c,label:"おべんじょちゃんと一緒に拭く",effects:{...c.effects,flags:{snackLate:true}}}:
      c.id==="calpis_ham"?{...c,label:"ハムくんに手伝ってもらう",effects:{...c.effects,flags:{hamWork:"カルピスを拭く作業"}}}:c)});
  update("calpis_later",{text:"こぼしたのを怒ってるんじゃないよ。どうして届け物に来た人に拭かせたの？"});
  update("calpis_self",{text:"あ、床もう乾いてる。雑巾は洗い場ね。"});
  for(const id of ["tr_restaurant","steak_01","steak_02","steak_03","steak_04","steak_05","steak_06","steak_07","steak_08"]){
    update(id,{bgm:"restaurant_dining"});
  }
  update("steak_09",{ambient:null,bgm:null,se:"event_impact",eventCg:"steak_400000"});
  update("steak_pause",{bgm:null,eventCg:"steak_400000"});
  update("steak_react_03",{bgm:null,eventCg:"steak_400000"});
  update("calpis_01",{se:"event_spill",eventCg:"spilled_calpis"});
  update("calpis_02",{eventCg:"spilled_calpis"});
  update("party_06",{se:"event_cake",eventCg:"christmas_cake"});
  update("steak_04",{text:"ハスラーくんは値段を見てうなずき、ステーキを一皿注文した。"});
  update("steak_react_04",{text:"……ちょっと待って。ぼくが読んだのと違う。",chars:[{id:"hustler",expression:"surprised"},"breaker"]});
  update("steak_react_03",{text:"もう一回見せて。……ゼロ、二つ多くない？"});
  update("steak_alone",{text:"……一人じゃ話せない。先生、来て。"});
  const belongingsLabels={
    belong_pair:"二人一組で確認する",
    belong_self:"自分で確認する",
    belong_ham:"ハムくんに任せる"
  };
  update("belong_choice",{choices:scenes.belong_choice.choices.map(c=>({...c,label:belongingsLabels[c.id],next:"work_"+c.id,
    effects:c.id==="belong_ham"?{burden:{ham:15},flags:{hamWork:"全員の持ち物確認"}}:c.effects}))});
  update("letters_choice",{choices:scenes.letters_choice.choices.map(c=>c.id==="letter_change"?{
    ...c,label:"封筒を配る",effects:{problem:{obenjo:4},flags:{letterGrudge:true}},evaluate:null
  }:c.id==="letter_stop"?{...c,label:"二人の席を離す",
    effects:{...c.effects,flags:{letterSeats:true}}}:{...c,label:"続きは本人に聞こう"})});
  update("letters_change",{speaker:"narrator",text:"おべんじょちゃんは便箋を裏返した。ぼるでちゃんは、まだ隣の子に何か話している。"});
  update("letters_good",{text:"えー、続きが一番おもしろいのに。おべんじょちゃんは言う？"});
  update("letters_stop",{speaker:"volde",text:"封筒の口は閉じるよ。自分の口まで閉じろってこと？ ……はいはい。"});
  update("work_letters_end_01",{variants:[{flag:"letterSeats",text:"こっちの机なら書けそう。手紙は封筒を閉じてから渡すね〜。"}]});
  update("smoking1_02",{text:"またぁ？ 明日の帽子は、深めにかぶってみるかい？"});
  update("cake_01",{text:"材料、こっちにもらっていい？",next:"work_ingredients_01"});
  Object.assign(scenes,sequence("work_ingredients",[
    line("obenjo","歌舞伎揚げ！ 袋、開けとくよ〜。"),
    line("hustler","ジャンボもなか。冷凍庫から出したばっかり。"),
    line("teaver","ココアシガレット持ってきたよ。あとで一本食べていい？"),
    line("ham","ぼくはコーンフレーク。箱ごと置くね。"),
    line("volde","生ハム。使うとき呼んでよね。"),
    line("katana","パイナップル持ってきた。汁は入れる？"),
    line("okuba","汁はいいよ。ぼくのはアポロ。クリームは先生にもらった。")
  ],"cake_contact",{chars:["okuba","children"]}));
  update("cake_contact",{contact:"obenjo",condition:null,text:"おべんじょちゃん、お家で何か言われなかった？",next:"cake_contact_2"});
  update("cake_contact_2",{contact:"obenjo",text:"言われたよ〜！ でも歌舞伎揚げは自分で決めたかったんだもん。",next:"work_contact_volde"});
  scenes.work_contact_volde=n("player","ぼるでちゃんは、お家でケーキの話した？","cake_contact_3",{contact:"volde"});
  update("cake_contact_3",{contact:"volde",text:"したよ！ ケーキに合うものって言われて、生ハムにしたの。"});
  update("cake_03",{text:"アポロは……一個だけ味見してから入れる。"});
  update("party_03",{text:"華やかなタバコの匂い。あのよく響く声も覚えてる。ブレーカー先生だ。"});
  update("party_05",{text:"箱の中はIQOSだった。サンタさんはぱっと目を見開き、箱を両手で抱えた。"});
  update("party_07",{text:"サンタさんは笑顔で一口食べた。笑顔が消えた。",next:"party_tasting_pause",bgm:null});
  scenes.party_tasting_pause=n("narrator","…………。","party_08");
  update("fight_03",{text:"いちごとチーズにハム合わせて食べるの流行ってるし、甘いの飽きそうだから！"});
  update("fight_03b",{text:"上にバラみたいに載せるつもりだったのー！！"});
  update("fight_05",{text:"浸透圧もわかんないわけ！？！？",shake:false,se:null});
  update("fight_again_okuba",{shake:false,se:null});
  update("fight_06b",{dynamic:"ham",text:"お皿と台と袋、いっぺんに頼まれたら両手じゃ足りないよ。"});
  update("fight_07",{text:"ぼくも！ 今『椅子どけて』って、後ろから二人に言われたよ。"});
  update("fight_07b",{dynamic:"akane",text:"その前に、ぼくまだ自分の席にも座ってないよ。"});
  update("fight_again_obenjo",{dynamic:"letter"});
  update("fight_again_unheard",{dynamic:"dispute"});
  update("c1_okuba_miso_snap",{text:"味噌と勝負してねえよ！"});
  update("day2_01",{text:"一日目の準備を終えた。明日はクリスマス会。"});
  update("work_opening_03",{next:"work_show_01"});
  update("work_cake_finish_05",{next:"work_party_intro_01"});
  update("work_party_intro_04",{text:"ワイとハスラーくんは照明見てるね。早く済んだら、入口や舞台袖も一度見ておこうか。"});
  update("work_party_intro_02",{text:"ケーキは冷蔵庫。出す時間になったら呼んで。"});
  update("work_party_intro_01",{text:"開演まであと40分。ケーキはその間に冷やしておこうね。"});
  update("calpis_ham",{text:"うん、ぼくが拭くよ。二人は先に上着を取りに行ってて。"});
  update("steak_06",{text:"これ、おいしい。もう一切れある？"});
  update("steak_09",{next:"steak_pause"});
  update("steak_pause",{next:"steak_react_03"});
  update("steak_react_03",{speaker:"breaker",text:"ちょっと待って。これで一皿？"});
  update("steak_react_04",{speaker:"hustler",text:"一皿です。",next:"steak_react_05"});
  update("steak_react_05",{text:"……メニューの桁、読み間違えた。"});
  update("work_bill",{text:"もう一回メニュー見てもいい？ ……うん。ちょっとお店の人呼ぶね。"});
  update("work_back_01",{text:"ブレーカー先生がお店の人と話したあと、みんなで園へ戻った。"});
  update("party_volde_chef",{text:"サンタさんは平気そう。で、料理係は大丈夫〜？"});
  update("fight_volde_chef",{text:"薄いの一枚でよかったの！ 全部の層がしょっぱいじゃん！"});
  update("fight_okuba_snap",{text:"ぼくはみんなの材料を入れてって頼まれたんだよ！"});
  update("fight_led_hustler",{text:"先生、客席から見ると青が紫になる。"});
  update("fight_led_takao",{text:"ほんとだ。ワイもそっちで見るからもう一回。"});
  update("fight_led_player",{text:"二人は照明卓から客席へ移動した。椅子に座って、同時に上を向いた。"});
  update("fight_08",{text:"みんな、喧嘩はやめてー！"});
  update("fight_cake_player",{next:"fight_08"});
  update("work_fight_drama",{text:"そこだとサンタさんまで話に入れないよ！"});
  update("work_makeup_02",{speaker:"okuba",text:"……さっきは悪かった。"});
  update("work_makeup_03",{text:"私も。次は生ハム、上に載せてね。"});
  update("work_makeup_04",{text:"まだ言うのかよ！"});
  update("work_makeup_05",{text:"ねえ、この一枚食べていい？ もうケーキには入れないから。"});
  update("work_makeup_06",{text:"それは好きに食べていいよ。"});
  update("work_makeup_10",{text:"じゃあ椅子だけ戻したら帰ろう。かばんは各自でー！"});
  update("work_makeup_11",{speaker:"volde",text:"奥歯くん、その皿まだ持てる？ 一番下は私が持つよ。"});
  update("work_makeup_12",{text:"奥歯くんが皿を一枚渡すと、ぼるでちゃんは黙って受け取った。"});
  update("gift_02",{evaluateAuto:null});
}

export function buildScenario(baseScenes){
  const merged={...baseScenes,...EXPANDED_SCENES};
  for(const [id,next] of Object.entries(ROUTE_OVERRIDES)) if(merged[id]) merged[id]={...merged[id],next};
  for(const [id,override] of Object.entries(VARIANT_OVERRIDES)) if(merged[id]) merged[id]={...merged[id],...override};
  for(const [nodeId,node] of Object.entries(merged)) if(node.choices){
    merged[nodeId]={...node,choices:node.choices.map(choice=>CHOICE_NEXT_OVERRIDES[choice.id]?{...choice,next:CHOICE_NEXT_OVERRIDES[choice.id]}:choice)};
  }
  integrateWorkday(merged);
  const expressions={
    happy:["start_class_02","start_class_24","older_recess_15","work_cake_finish_03"],
    frustrated:["start_class_04","older_recess_18","fight_01","fight_crumb_reply","fight_again_okuba","fight_again_unheard","work_makeup_04"],
    sorry:["work_makeup_02"]
  };
  for(const [expression,ids] of Object.entries(expressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const obenjoExpressions={
    surprised:["calpis_01"],
    confident:["work_calpis_own_miss","work_ingredients_01","cake_contact_2","fight_02","fight_again_obenjo"],
    angry:["fight_crumb_obenjo","work_letters_10"],
    laughing:["start_class_03","start_class_18","older_recess_10"]
  };
  for(const [expression,ids] of Object.entries(obenjoExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const teaverExpressions={
    excited:["start_class_11","work_letters_08","party_santa_children"],
    confident:["work_sports_intro_04","steak_drama","work_fight_drama"],
    laugh:["start_class_17","start_class_28","work_belong_03"],
    surprised:["work_decor_morning_04","work_back_02"],
    angry:["work_fight_teaver"]
  };
  for(const [expression,ids] of Object.entries(teaverExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const katanaExpressions={
    confused:["start_class_07","work_letters_04","work_show_02","craft_katana_fail"],
    happy:["start_class_09","craft_katana_success","craft_katana_success_b"],
    angry:["decorate_short_02"],
    awkward:["decorate_fail"]
  };
  for(const [expression,ids] of Object.entries(katanaExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  merged.start_class_08={...merged.start_class_08,chars:["breaker",{id:"katana",expression:"blank"},"children"]};
  const voldeExpressions={
    happy:["older_recess_07","older_recess_09","work_decor_morning_06","decorate_02"],
    thinking:["work_cake_plan_05","work_ingredients_05","cake_contact_3"],
    mocking:["work_letters_09","party_volde_chef"],
    angry:["fight_05","work_sports_intro_05","work_sports_end"]
  };
  for(const [expression,ids] of Object.entries(voldeExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const hustlerExpressions={
    normal:["start_class_20"],
    thinking:["steak_react_04","fight_led_hustler"],
    angry:["steak_react_05","work_back_03"],
    delighted:["steak_06"]
  };
  for(const [expression,ids] of Object.entries(hustlerExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const akaneExpressions={
    happy:["start_class_23","work_sports_intro_01","work_sports_intro_02"],
    thinking:["work_party_intro_03"],
    confident:["work_cake_plan_03","work_cake_finish_05","gift_02","party_04"]
  };
  for(const [expression,ids] of Object.entries(akaneExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  merged.work_letters_06={...merged.work_letters_06,chars:[
    {id:"akane",expression:"awkward"},"katana","obenjo"
  ]};
  merged.fight_07b={...merged.fight_07b,expressionAtBurden:{minimum:12,expression:"angry"}};
  const chigeroExpressions={
    happy:["older_recess_16","older_farewell_01","c6_arrival_11"],
    thinking:["decorate_chigero_success","older_chigero_result"],
    scolding:["older_free_06","decorate_chigero_fail"],
    confident:["older_free_23","older_together_result_02"],
    awkward:["older_recess_23"]
  };
  for(const [expression,ids] of Object.entries(chigeroExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const toshiExpressions={
    thinking:["older_free_08","c6_arrival_06"],
    confident:["older_free_10","older_toshi_result"],
    kind:["older_free_22","older_farewell_02","older_toshi_result_03"]
  };
  for(const [expression,ids] of Object.entries(toshiExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const sceneLocations={
    "職員室":["start_intro_10","start_intro_11","start_intro_12"],
    "幼稚園の廊下":["older_farewell_01","older_farewell_02","older_farewell_03"],
    "飾り付け前のクリスマス会場":[
      "work_decor_morning_04","work_decor_morning_05","work_decor_morning_06",
      "work_decor_morning_07","work_decor_morning_08","work_decor_morning_09"
    ],
    "飾り付け後のクリスマス会場":["final_before_16","final_before_17","final_before_18","work_party_ready"],
    "幼稚園外観":["final_before_20"],
    "夕焼けの喫煙所":["ending_feedback","report","letter_intro","letters_end"]
  };
  for(const [bg,ids] of Object.entries(sceneLocations)){
    for(const id of ids)merged[id]={...merged[id],bg};
  }
  const momoExpressions={
    normal:["work_craft_intro_02","work_snack_03"],
    happy:["start_intro_05","c1_arrival_09","c6_morning_04","work_decor_morning_01","final_before_17","final_before_18"],
    surprised:["calpis_cloth"],
    thinking:["c8_before_03","work_party_intro_01"],
    troubled:["work_calpis_rescue","work_fight_safety"]
  };
  for(const [expression,ids] of Object.entries(momoExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  merged.calpis_03={...merged.calpis_03,chars:[{id:"momo",expression:"troubled"},"obenjo","okuba"]};
  merged.work_fight_drama={...merged.work_fight_drama,
    chars:["teaver","volde",{id:"momo",expression:"surprised"}]};
  merged.work_final_return={...merged.work_final_return,chars:["breaker",{id:"momo",expression:"happy"}]};
  const takaoExpressions={
    happy:["smoking1_02","work_hats_reply","work_interlude_05","interlude_08","c8_after_06","ending_takao"],
    surprised:["c6_after_04"],
    thinking:["decorate_03","interlude_06","work_decor_morning_09","work_party_intro_04",
      "cake_parallel_11","c8_after_07","fight_led_takao"]
  };
  for(const [expression,ids] of Object.entries(takaoExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  merged.fight_led_hustler.chars=merged.fight_led_hustler.chars.map(id=>
    id==="takao"?{id,expression:"surprised"}:id);
  merged.fight_led_player={...merged.fight_led_player,chars:[
    {id:"hustler",expression:"thinking"},{id:"takao",expression:"thinking"}
  ]};
  const breakerExpressions={
    normal:["start_intro_02","work_restaurant_intro","steak_report"],
    happy:["start_intro_03","start_class_05","start_class_12","work_cake_plan_04","work_letters_01",
      "work_letters_end_03","final_before_16","ending_breaker"],
    surprised:["c4_after_calpis_06"],
    thinking:["work_cake_plan_08","work_bill"],
    troubled:["start_class_08","start_class_29","smoking1_01","work_hats"],
    angry:["calpis_later","calpis_scold_03"]
  };
  for(const [expression,ids] of Object.entries(breakerExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const breakerReactions={
    happy:["start_class_03","start_class_16","letters_reveal"],
    troubled:["start_class_07","start_class_28","work_calpis_own_miss"],
    surprised:["c4_after_calpis_05"]
  };
  for(const [expression,ids] of Object.entries(breakerReactions)){
    for(const id of ids){
      const chars=(merged[id].chars??[]).filter(char=>(typeof char==="string"?char:char.id)!=="breaker");
      merged[id]={...merged[id],chars:[{id:"breaker",expression},...chars]};
    }
  }
  merged.work_calpis_own_miss.chars.push("obenjo","momo");
  const yamakenExpressions={
    happy:["start_intro_07","c3_before_08","interlude_05"],
    thinking:["work_craft_intro_01","c3_after_08"]
  };
  for(const [expression,ids] of Object.entries(yamakenExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  merged.work_craft_intro_04={...merged.work_craft_intro_04,
    chars:[{id:"yamaken",expression:"surprised"},"obenjo"]};
  merged.work_craft_intro_05={...merged.work_craft_intro_05,
    chars:[{id:"yamaken",expression:"troubled"},"obenjo"]};
  for(const [id,expression] of [
    ["work_craft_intro_03","normal"],["work_craft_intro_04","surprised"],["work_craft_intro_05","troubled"]
  ]){
    merged[id]={...merged[id],chars:[...merged[id].chars,{id:"momo",expression}]};
  }
  merged.c3_after_01={...merged.c3_after_01,
    chars:[{id:"yamaken",expression:"surprised"}]};
  const maedaExpressions={
    laughing:["older_recess_12","older_recess_22","older_free_04","older_free_17","c3_before_17","work_show_05"],
    thinking:["older_recess_19","older_free_02","work_show_03"],
    surprised:["work_show_06"],
    confident:["older_free_24","older_chigero_result_02","older_maeda_result","work_decor_end","work_show_01"],
    happy:["decorate_maeda_success","c6_arrival_09","c6_after_07","older_farewell_03"]
  };
  for(const [expression,ids] of Object.entries(maedaExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  const hamExpressions={
    surprised:["fight_06"],
    confident:["calpis_ham","work_makeup_09"]
  };
  for(const [expression,ids] of Object.entries(hamExpressions)){
    for(const id of ids)merged[id]={...merged[id],expression};
  }
  for(const id of ["steak_05","steak_06","steak_07"]){
    merged[id]={...merged[id],chars:[
      {id:"hustler",expression:id==="steak_05"?"normal":"delighted"},"breaker",{id:"ham",expression:"eating"}
    ]};
  }
  merged.steak_08={...merged.steak_08,chars:["hustler","breaker","teaver"]};
  merged.fight_06b={...merged.fight_06b,expressionAtBurden:{minimum:14,expression:"angry"}};
  merged.fight_again_noise={...merged.fight_again_noise,
    chars:["obenjo","okuba",{id:"ham",expressionAtBurden:{minimum:14,expression:"crying"}}],
    variants:[{minBurden:{id:"ham",value:14},
      text:"おべんじょちゃんが言い返した。ハムくんは涙声で「まだ話してるよ」と言ったが、その声もかき消された。"}]
  };
  const steakReactions={
    steak_09:["thinking","surprised","surprised"],
    steak_pause:["thinking","surprised","surprised"],
    steak_react_03:["thinking","troubled","surprised"],
    steak_react_04:["thinking","troubled","normal"],
    steak_react_05:["angry","thinking","normal"],
    work_bill:["normal","thinking","normal"]
  };
  for(const [id,[hustler,breaker,teaver]] of Object.entries(steakReactions)){
    merged[id]={...merged[id],chars:[
      {id:"hustler",expression:hustler},{id:"breaker",expression:breaker},{id:"teaver",expression:teaver}
    ]};
  }
  merged.work_makeup_12={...merged.work_makeup_12,chars:["okuba","volde","teaver"]};
  merged.calpis_later={...merged.calpis_later,chars:["breaker",{id:"obenjo",expression:"sorry"},"okuba"]};
  const worried=merged.party_santa_worry;
  merged.party_santa_worry={...worried,chars:["santa",{id:"okuba",expression:"surprised"},{id:"teaver",expression:"surprised"}]};
  for(const [id,node] of Object.entries(merged)){
    if(node.speaker==="okuba"&&node.shake&&node.se==="explosion"){
      merged[id]={...node,se:"okuba_anger",expression:"angry"};
    }
  }
  stageStarCut(merged);
  stageStoryAdditions(merged);
  stageChristmasSanta(merged);
  stageTravelAndEvenings(merged);
  return merged;
}

function stageTravelAndEvenings(scenes){
  const update=(id,extra)=>Object.assign(scenes[id],extra);
  update("smoking1_01",{text:"今日も子どもたちにハゲって言われたんですよ。",expression:"troubled"});
  update("smoking1_02",{text:"また言われたの〜？",next:"smoking1_banter_01"});
  update("smoking1_02b",{redirect:true,next:"smoking1_banter_01"});
  update("work_hats",{redirect:true,next:"smoking1_banter_01"});
  update("work_hats_reply",{redirect:true,next:"smoking1_banter_04"});
  update("smoking1_03",{text:"……それはやりますけど。",next:"smoking1_sunset",expression:"normal"});
  scenes.day2_01=transition("DAY 1 END","一日目・終了","chapter_6",{
    bg:"夕焼けの喫煙所",sceneCut:"dayEnd",meta:{day:1,period:"夕暮れ",eventId:"smoking1"},
    effects:{flags:{day1Complete:true}},bgm:null
  });
  update("tr_sports",{subtitle:"体育館・スポーツレクリエーション",bg:"体育館"});
  update("nishida_class_01",{text:"はい。二日間よろしくお願いします！",addressedTo:"nishida"});
  scenes.sports_walk=n("narrator","出し物の相談を終え、お昼はみんなで体育館へ向かった。","chapter_7",{chars:[]});
  update("work_performance",{next:"sports_walk"});
  scenes.kitchen_walk=n("narrator","体育館で写真を撮り終えると、奥歯くんたちとケーキを作る調理室へ向かった。","chapter_8",{chars:[]});
  update("sports_photo_03",{next:"kitchen_walk"});
  update("work_cake_finish_04",{text:"ケーキを冷蔵庫に入れ、配膳と出し物の支度をしているみんなのところへ戻った。"});
  for(const id of ["work_party_intro_01","work_party_intro_02","work_party_intro_03","work_party_intro_04"]){
    update(id,{bg:"飾り付け後のクリスマス会場"});
  }
  update("work_belong_late",{text:"昼食前に床を拭いている間、かばんは玄関に運ばれていた。帰りの会の前に全員分を教室に戻した。"});
  update("work_bill",{text:"もう一回メニュー見てもいい？ ……うん。俺が店の人と話すからみんなは席で待っててね。"});
  update("final_before_19",{text:"片付けを終えて玄関へ出ると、園児たちが一人ずつ迎えに来た家族と帰っていった。"});
  update("final_before_20",{next:"ending_invite"});
  scenes.ending_invite=n("breaker","片付けも終わったし、帰る前に二日間の話をしようか。たかお先生も園舎裏にいます。","ending_join",{bg:"幼稚園外観",chars:["breaker"]});
  scenes.ending_join=n("narrator","ブレーカー先生と園に併設された喫煙所に移動した。たかお先生は一服を終えていて、三人で喫煙所の外のベンチに腰を下ろした。","ending_01",{bg:"夕焼けの喫煙所",chars:["breaker","takao"],sceneCut:"interlude"});
}

function stageStarCut(scenes){
  const room={bg:"工作中の教室",chars:["okuba"]};
  scenes.work_craft_intro_04={...scenes.work_craft_intro_04,next:"work_star_offer"};
  scenes.work_star_offer=n("okuba","これ切るのむずくね？","work_star_ask",{...room,expression:"frustrated"});
  scenes.work_star_ask=n("okuba","先生、ちょっとやってみてよ。","work_star_cut",room);
  scenes.work_star_cut={type:"starCut",bg:room.bg,next:"work_star_great",results:{
    great:"work_star_great",good:"work_star_good",crooked:"work_star_crooked",bad:"work_star_bad",terrible:"work_star_terrible"
  }};
  scenes.work_star_great=n("okuba","おお！ うまいじゃん！","work_craft_intro_05",{...room,expression:"happy"});
  scenes.work_star_good=n("okuba","まあ、いいんじゃね？","work_craft_intro_05",{...room,expression:"normal"});
  scenes.work_star_crooked=n("okuba","なんか歪んでね？","work_star_volde",{...room,expression:"frustrated"});
  scenes.work_star_bad=n("okuba","これのどこが星なんだよ！！","work_star_volde",{...room,expression:"angry"});
  scenes.work_star_terrible=n("okuba","おい！！！！","work_star_snap",{...room,expression:"angry"});
  scenes.work_star_snap=n("okuba","ふざけんなよ！！！！","work_star_volde",{...room,expression:"angry",se:"okuba_anger",shake:true});
  scenes.work_star_volde=n("volde","奥歯くんもできないじゃんwww","work_star_retort",{chars:["volde","okuba"],expression:"mocking"});
  scenes.work_star_retort=n("okuba","うるせえ！ ほら、次の紙貸せよ！","work_craft_intro_05",{expression:"angry"});
}

// Each beat inherits the last pose in script order, so a save can resume on any dialogue page.
function stageChristmasSanta(scenes){
  scenes.party_santa_voice={...scenes.party_santa_voice,next:"party_reindeer_01"};
  scenes.party_reindeer_entry=n("narrator","サンタさんの隣で、角の大きなトナカイが包みを運んでいた。","party_santa_voice");
  scenes.party_02={...scenes.party_02,next:"party_reindeer_entry"};
  Object.assign(scenes,sequence("party_reindeer",[
    line("yamaken_reindeer","メリークリスマース！"),
    line("volde","あれ、なんか聞いたことある声だな。",{expression:"happy",chars:["volde","yamaken_reindeer"]}),
    line("yamaken_reindeer","今日はトナカイです。"),
    line("santa","ふぉっふぉっふぉ。今日はそういうことにしてくれんかの。")
  ],"party_santa_children",{chars:["yamaken_reindeer"]}));
  scenes.party_akane_realization={...scenes.party_akane_realization,
    text:"サンタさんは箱を胸に抱えてにっこりした。"+scenes.party_akane_realization.text,
    next:"party_photo_frames"};
  scenes.party_photo_frames=n("santa","では、みんなにもプレゼントじゃ。","party_frame_01",{chars:["yamaken_reindeer"]});
  Object.assign(scenes,sequence("party_frame",[
    line("yamaken_reindeer","はい、一人ずつね。",{expression:"happy"}),
    line("narrator","包みを開けると、手作りの木製写真立てが出てきた。星やトナカイの飾りに虹と園児たちの絵。",{se:"paper",eventCg:"wooden_photo_frame"}),
    line("teaver","えー！ トナカイの鼻もちゃんと赤い！",{expression:"excited",chars:["teaver","yamaken_reindeer"]}),
    line("hustler","角が全部丸い。これ、一人分ずつ作ったんですか？",{expression:"thinking",chars:["hustler","yamaken_reindeer"]}),
    line("yamaken_reindeer","うん。昨日と今日撮った写真も、あとで一緒に持って帰ってね。"),
    line("volde","今、普通に返事したよ。",{expression:"mocking",chars:["volde","yamaken_reindeer"]}),
    line("yamaken_reindeer","……トナカイが作りました。",{expression:"troubled"}),
    line("santa","ふぉっふぉっふぉ。そろそろケーキも見せてもらおうかの。")
  ],"party_06",{chars:["yamaken_reindeer"]}));
  scenes.party_frame_sports=n("teaver","試合のあとにみんなで撮ったのもある？ 楽しみ！","party_frame_06",{
    condition:"sportsPhoto",chars:["teaver","yamaken_reindeer"],expression:"excited"});
  scenes.party_frame_05={...scenes.party_frame_05,next:"party_frame_sports"};
  scenes.party_02={...scenes.party_02,chars:["yamaken_reindeer"]};
  scenes.party_santa_children={...scenes.party_santa_children,chars:["yamaken_reindeer","children"]};
  scenes.party_06={...scenes.party_06,chars:[]};
  scenes.party_santa_water={...scenes.party_santa_water,
    text:"トナカイがケーキ台を押さえ、ハムくんが水を差し出した。サンタさんはひと口飲んでうなずいた。",
    chars:["yamaken_reindeer","ham","okuba","volde"]};
  scenes.nishida_01={...scenes.nishida_01,text:"メリークリスマース！！"};
  scenes.nishida_02={...scenes.nishida_02,text:"あ、西田さんじゃん！ 西田先生だ！",next:"nishida_02_reply"};
  scenes.nishida_02_reply=n("nishida_santa","いやいや、サンタクロースじゃよ。","nishida_03");
  scenes.nishida_03={...scenes.nishida_03,speaker:"volde",expression:"happy",
    text:"西田さ〜ん！ お金ちょうだ〜い！",next:"nishida_03_chorus"};
  scenes.nishida_03_chorus=n("children","お金ちょうだ〜い！！","nishida_03_silence",{chars:["volde"]});
  scenes.nishida_03_silence=n("nishida_santa","……。","nishida_04",{chars:[]});
  scenes.nishida_04={...scenes.nishida_04,
    text:"西田先生は、袋を持ったまま肩を落とした。サンタさんとトナカイが顔を見合わせた。",
    chars:[{id:"nishida_santa",expression:"troubled"},"yamaken_reindeer"]};

  const changes={
    party_02:"happy",party_05:"surprised",party_akane_realization:"happy",
    party_06:"normal",party_tasting_pause:"surprised",party_08:"troubled",
    fight_cake_rattle:"surprised",fight_cake_overlap:"troubled",
    work_fight_safety:"thinking",santa_words_07:"happy",santa_pause:"normal",
    nishida_santa_entrance:"surprised",nishida_03:"troubled"
  };
  const reindeerChanges={
    party_02:"happy",party_frame_07:"troubled",party_06:"normal",party_08:"surprised",
    party_volde_chef:"troubled",work_fight_safety:"thinking",santa_pause:"normal",
    nishida_santa_entrance:"surprised",nishida_03:"troubled"
  };
  const lightingCutaways=new Set(["fight_led_hustler","fight_led_takao","fight_led_player"]);
  const directorChanges={
    nishida_santa_entrance:"cheerful",nishida_02:"surprised",
    nishida_02_reply:"angry",nishida_03_chorus:"troubled"
  };
  let pose="normal",reindeerPose="normal",nishidaPose;
  for(let id="party_02";id&&id!==scenes.nishida_04.next;id=scenes[id].next){
    const node=scenes[id];
    pose=changes[id]??pose;
    reindeerPose=reindeerChanges[id]??reindeerPose;
    nishidaPose=directorChanges[id]??nishidaPose;
    scenes[id]={...node,santaPose:pose,nishidaPose,reindeerPose:lightingCutaways.has(id)?undefined:reindeerPose,
      portraitScene:"christmas_party"};
  }
  // Keep the older speech entry usable for saves from before the speech was split.
  scenes.santa_speech={...scenes.santa_speech,santaPose:"thinking",reindeerPose:"thinking",portraitScene:"christmas_party"};
}

function stageStoryAdditions(scenes){
  function insert(after,prefix,lines,defaults={}){
    Object.assign(scenes,sequence(prefix,lines,scenes[after].next,defaults));
    scenes[after]={...scenes[after],next:prefix+"_01"};
  }

  scenes.start_intro_12={...scenes.start_intro_12,next:"work_briefing"};
  scenes.start_class_29={...scenes.start_class_29,next:"nishida_intro"};
  scenes.nishida_intro=n("nishida","お、今日の職場体験の子？ 理事長の西田です。","nishida_class_01",{
    bg:"年中組教室",chars:["nishida","breaker"],expression:"normal",portraitScene:"director_class"
  });
  Object.assign(scenes,sequence("nishida_class",[
    line("player","よろしくお願いします！"),
    line("nishida","この子たち、ちゃんと言うこと聞いてる？",{expression:"cheerful"}),
    line("volde","西田さんよりはね。",{expression:"mocking",chars:["nishida","volde","breaker"]}),
    line("nishida","どういう意味？",{expression:"thinking"}),
    line("hustler","そのままの意味じゃないですか？",{expression:"mocking",chars:["nishida","hustler","breaker"]}),
    line("nishida","君たち、今日も朝からよく回るねえ。口が。",{expression:"troubled"}),
    line("breaker","朝から絡みに来ないでくださいよ。",{expression:"happy"})
  ],"tr_recess_day1",{bg:"年中組教室",portraitScene:"director_class"}));

  insert("work_craft_intro_03","craft_wood",[
    line("player","園長先生も何か作ってるんですか？"),
    line("yamaken","うん。この木はクリスマス会で使うものにするんだ。",{expression:"happy"})
  ],{chars:["yamaken","player"]});

  insert("work_craft","nishida_craft",[
    line("nishida","どれどれ。こっちの机は何を作ってるの？",{expression:"thinking"}),
    line("obenjo","飾りだよ〜！",{expression:"confident",dynamic:"directorCraftReply"}),
    line("volde","西田さんも一個作れる？",{expression:"mocking"}),
    line("nishida","作れるよ。今日は様子を見に来たんだけどね。",{expression:"cheerful"}),
    line("okuba","じゃあ折り目、そこだけ押さえてって。",{expression:"normal"}),
    line("nishida","はいはい。……指も一緒に折らないでよ？",{expression:"troubled"})
  ],{bg:"工作中の教室",chars:["nishida","obenjo","volde","okuba"],portraitScene:"director_craft"});

  insert("steak_06","steak_bite",[
    line("katana","いいな〜。おいしそう。",{expression:"normal"}),
    line("volde","カタナちゃん、人が食べてるとすぐ来るじゃん。",{expression:"mocking"}),
    line("hustler","一口いる？",{expression:"delighted"}),
    line("katana","いる！",{expression:"happy"}),
    line("narrator","ハスラーくんが端の一切れを分けると、カタナちゃんはうれしそうに食べた。",{effects:{flags:{steakShared:true}}})
  ],{chars:["hustler","katana","volde"],portraitScene:"restaurant"});
  insert("steak_react_05","steak_bite_callback",[
    line("volde","カタナちゃん、今の一口いくらだったんだろうね。",{expression:"mocking"}),
    line("katana","わかんない！",{expression:"blank"}),
    line("okuba","今そういう話じゃねえだろ！",{expression:"frustrated"})
  ],{condition:"steakShared",chars:["volde","katana","okuba","hustler","breaker"],portraitScene:"restaurant"});
  for(const id of ["steak_05","steak_06","steak_07","steak_08","steak_09","steak_pause","steak_react_03","steak_react_04","steak_react_05","steak_drama","steak_drama_reply","steak_choice","steak_report","steak_alone","work_bill"]){
    scenes[id]={...scenes[id],portraitScene:"restaurant"};
  }
  scenes.steak_08={...scenes.steak_08,chars:["hustler","breaker","teaver","katana","volde"]};
  scenes.steak_09={...scenes.steak_09,chars:[...scenes.steak_09.chars,{id:"volde",expression:"thinking"},{id:"katana",expression:"confused"}]};
  scenes.steak_pause={...scenes.steak_pause,chars:[...scenes.steak_pause.chars,"volde","katana"]};

  insert("nishida_receipt_07","nishida_receipt_bite",[
    line("katana","私も一口食べたよ。",{expression:"happy"}),
    line("nishida","君も食べたの！？",{expression:"surprised"}),
    line("volde","西田さんも食べたかった？",{expression:"mocking"}),
    line("nishida","そういう話じゃないんだよ。",{expression:"troubled"})
  ],{condition:"steakShared",chars:["nishida","katana","volde"],portraitScene:"director_receipt"});

  insert("work_decor_morning_08","nishida_led",[
    line("nishida","これ、普通の電飾じゃダメなの？",{expression:"thinking"}),
    line("hustler","普通に光るだけじゃ、面白くないんで。",{expression:"thinking"}),
    line("takao","ワイも切り替わるところが見たいんです。",{expression:"happy"}),
    line("nishida","二人の顔のほうが先に光ってるねえ。",{expression:"cheerful"})
  ],{chars:["nishida","hustler","takao"],portraitScene:"director_lights"});

  insert("work_decor_end","nishida_gift_joke",[
    line("nishida","そういえば、サンタさんに何もらいたい？",{expression:"cheerful"}),
    line("volde","お金！ 西田さんがくれるの？",{expression:"happy"}),
    line("nishida","そういう意味で聞いたんじゃないよ。",{expression:"troubled"})
  ],{chars:["nishida","volde"],portraitScene:"director_gifts"});

  insert("tr_sports","sports_miso",[
    line("akane","みんな、何のスポーツやりたい？",{expression:"happy"}),
    line("teaver","サッカー！！",{expression:"excited"}),
    line("obenjo","みんなで何か投げるのがいい！",{expression:"confident"}),
    line("volde","味噌投げ合う？ おべんじょちゃんなら白味噌かな。",{expression:"mocking"}),
    line("hustler","味噌玉ドッジボールね。",{expression:"mocking"}),
    line("okuba","当たったら帰りまで味噌くさいだろ。",{expression:"frustrated"}),
    line("obenjo","容器ごとね。中の味噌、落とさないならいいよ。",{expression:"confident"}),
    line("akane","味噌はここまで。次は普通のボールで、サッカーね。",{expression:"normal"})
  ],{bg:"体育館",chars:[]});

  scenes.sports_miso_07={...scenes.sports_miso_07,next:"sports_miso_reply"};
  scenes.sports_miso_reply=n("volde","いいんだwww","sports_miso_catch",{chars:["volde","obenjo"],expression:"happy"});
  scenes.sports_miso_catch={type:"misoCatch",bg:"体育館",bgm:"sports",next:"sports_miso_08"};

  insert("work_sports_end","sports_photo",[
    line("yamaken","試合おつかれさま。着替えが済んだら、みんなで写真撮ろう。",{expression:"happy"}),
    line("narrator","全員が揃ってから、やまけん先生がカメラを構えた。カシャッ。",{se:"shutter",effects:{flags:{sportsPhoto:true}}}),
    line("volde","今のは走ってるとこじゃないから残していいよ。",{expression:"normal"})
  ],{bg:"体育館",chars:["yamaken","volde","teaver"]});

  for(const id of ["fight_01","fight_02","fight_crumb_reply","fight_06","fight_07","fight_07b","fight_again_obenjo","work_makeup_01","work_makeup_04","work_makeup_05"]){
    const expression={fight_01:"frustrated",fight_02:"confident",fight_crumb_reply:"angry",
      fight_06:"surprised",fight_07:"thinking",fight_07b:"awkward",fight_again_obenjo:"angry",
      work_makeup_04:"sorry",work_makeup_05:"sorry"}[id];
    if(expression&&!scenes[id].expressionAtBurden)scenes[id]={...scenes[id],expression};
  }
  scenes.work_makeup_01={...scenes.work_makeup_01,chars:[
    {id:"okuba",expression:"frustrated"},{id:"volde",expression:"thinking"},{id:"obenjo",expression:"sorry"}
  ]};
}
