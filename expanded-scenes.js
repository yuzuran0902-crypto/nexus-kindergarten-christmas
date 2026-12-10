const line=(speaker,text,extra={})=>({speaker,text,...extra});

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

export const ROUTE_OVERRIDES={
  opening_07:"c1_classroom_01",cake_plan_correct:"c2_after_01",cake_plan_wrong:"c2_after_01",
  craft_explosion:"c3_after_01",calpis_together:"c4_after_calpis_01",calpis_self:"c4_after_calpis_01",calpis_ham:"c4_after_calpis_01",calpis_scold_04:"c4_after_calpis_01",
  steak_report:"c4_lunch_01",steak_alone:"c4_lunch_01",smoking1_03:"day2_01",day2_01:"chapter_6",
  arrival_02:"c6_arrival_01",decorate_success:"c6_after_01",decorate_fail:"c6_after_01",
  sports_good:"c7_after_01",sports_akane:"c7_after_01",sports_bad:"c7_after_01",cake_03:"c8_cake_after_01",gift_02:"c8_after_01",
  fight_08:"santa_words_01",nishida_04:"chapter_final"
};

export const CHOICE_NEXT_OVERRIDES={
  belong_pair:"c4_close_01",belong_self:"c4_close_01",belong_ham:"c4_close_01"
};

const VARIANT_OVERRIDES={
  c2_after_01:{variants:[
    {flag:"contactCorrect",text:"保護者への確認が済んだため、園児たちは安心して具材の絵を描き始めた。"},
    {text:"連絡の返事を待ちながら、園児たちは具材の絵を描き始めた。"}
  ]},
  c3_after_01:{variants:[
    {choice:"craft_listen",text:"奥歯くんの気持ちを聞いたあと、大きな音に驚いた手が一斉に止まった。"},
    {choice:"craft_katana",text:"カタナちゃんへの説明を終えた直後、大きな音に教室の手が一斉に止まった。"},
    {choice:"craft_obenjo",text:"おべんじょちゃんと飾りを作った直後、大きな音に教室の手が一斉に止まった。"},
    {choice:"craft_do_all",text:"主人公が作業を引き受けた直後、大きな音に教室の手が一斉に止まった。"}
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
  final_before_01:{variants:[
    {minBurden:{id:"ham",value:1},text:"西田先生を囲む声が落ち着くと、片付けが始まった。ハムくんは少し遅れて立ち上がった。"},
    {minBurden:{id:"akane",value:1},text:"西田先生を囲む声が落ち着くと、片付けが始まった。あかねくんは忘れ物を確かめていた。"},
    {text:"西田先生を囲む声が落ち着くと、片付けが始まった。"}
  ]}
};

export const EXPANDED_SCENES={
  chapter_1:chapter(1,"第1章","はじめまして、NEXUS幼稚園","二日間の職場体験が、静かに始まる。","tr_day1_morning"),
  tr_day1_morning:transition("十二月・朝","調布市仙川　NEXUS幼稚園","c1_arrival_01",{meta:{day:1,period:"朝",eventId:"opening"},bg:"幼稚園外観",ambient:"winter_morning"}),
  chapter_2:chapter(1,"第2章","おいしいケーキを作ろう！","好きなものを持ち寄れば、きっと特別になる。","tr_cake_plan"),
  tr_cake_plan:transition("一日目・午前","年中組教室","c2_before_01",{meta:{period:"午前",eventId:"cake_plan"},bg:"年中組教室",ambient:"classroom"}),
  chapter_3:chapter(1,"第3章","みんなでクリスマス工作","八人八色の飾りを、ひとつの会場へ。","tr_craft"),
  tr_craft:transition("一日目・午後","工作中の教室","c3_before_01",{meta:{period:"午後",eventId:"craft"},bg:"工作中の教室",ambient:"paper_scissors"}),
  chapter_4:chapter(1,"第4章","お片付けまでが行事です","こぼしたものも、忘れたものも、みんなで確かめる。","tr_snack"),
  tr_snack:transition("一日目・おやつ","年中組教室","c4_before_01",{meta:{period:"おやつ",eventId:"calpis"},bg:"おやつの時間",ambient:"classroom"}),
  chapter_5:chapter(1,"第5章","サンタさんへのお手紙","言葉にすると、見えてくる気持ちがある。","tr_letters"),
  tr_letters:transition("一日目・夕方","年中組教室","c5_before_01",{meta:{period:"夕方",eventId:"letters"},bg:"手紙を書く教室",ambient:"pencil"}),
  interlude:chapter(1,"幕間","先生たちの放課後","園児のいない園舎には、別の静けさがある。","tr_after_school"),
  tr_after_school:transition("一日目・放課後","誰もいない教室から、夕暮れの喫煙所へ","interlude_01",{meta:{period:"夕暮れ",eventId:"smoking1"},bg:"年中組教室",ambient:"evening_school"}),
  chapter_6:chapter(2,"第6章","頼れる年長さん","助けを借りることも、大切な仕事。","tr_day2"),
  tr_day2:transition("二日目・朝","NEXUS幼稚園　クリスマス会当日","c6_morning_01",{meta:{day:2,period:"朝",eventId:"arrival"},bg:"幼稚園外観",ambient:"winter_morning"}),
  chapter_7:chapter(2,"第7章","なかよしスポーツ大会","得意なことが、誰かの力になる。","tr_sports"),
  tr_sports:transition("二日目・昼","園庭・スポーツレクリエーション","c7_before_01",{meta:{period:"昼",eventId:"sports"},bg:"園庭または体育館",ambient:"gym"}),
  chapter_8:chapter(2,"第8章","最後の準備","ケーキ、照明、プレゼント。全部を会場へ。","tr_kitchen"),
  tr_kitchen:transition("二日目・午後","調理スペース","c8_before_01",{meta:{period:"午後",eventId:"cake"},bg:"ケーキ作りの調理スペース",ambient:"kitchen"}),
  chapter_9:chapter(2,"第9章","メリークリスマス！","鈴の音と、やけにいい声が近づいてくる。","tr_party"),
  tr_party:transition("二日目・夕方","クリスマス会場","c9_before_01",{meta:{period:"クリスマス会",eventId:"party"},bg:"LEDで装飾されたクリスマス会場",ambient:"party_room"}),
  chapter_final:chapter(2,"最終章","二日間の職場体験","うまくいかなかったことまで、先生たちは見ていた。","tr_final"),
  tr_final:transition("クリスマス会のあと","片付けを終えた園舎","final_before_01",{meta:{period:"夕暮れ",eventId:"ending"},bg:"年中組教室",ambient:"evening_school"}),

  ...sequence("c1_arrival",[
    line("narrator","冷たい朝の空気の中、園舎の窓だけが橙色に光っている。"),
    line("player","持ち物は名札、筆記用具、上履き。昨日、三回確認した。",{thought:true}),
    line("narrator","玄関の向こうから、いくつもの足音と笑い声が重なって聞こえた。"),
    line("breaker","おはよう。職場体験の人だね。靴箱はこっち。"),
    line("player","はい。二日間、よろしくお願いします。"),
    line("breaker","緊張しなくて大丈夫。園児の名前は、話しながら覚えればいいよ。"),
    line("narrator","ブレーカー先生は、外れかけた名札を手早く留め直した。"),
    line("breaker","まずは教室へ。朝はみんな、話したいことが多いから。"),
    line("teaver","先生きた？ 職場体験の人もきた？ サッカーできる？"),
    line("akane","ティーバーちゃん、一個ずつ聞いた方が答えやすいよ。"),
    line("teaver","じゃあ最初、サッカー好き？"),
    line("player","体を動かすのは好きだよ。"),
    line("teaver","よかった！ 明日の企画、絶対見てね！"),
    line("narrator","あかねくんは、散らばった上履きを壁際へそろえていた。"),
    line("player","朝から、みんなそれぞれに役目を見つけている。",{thought:true})
  ],"opening_01",{bg:"幼稚園外観",chars:["breaker","teaver","akane"],bgm:"bright_kindergarten",ambient:"winter_morning"}),

  ...sequence("c1_classroom",[
    line("breaker","じゃあ、教室を案内してもらおうか。誰から行く？"),
    line("okuba","ぼくがやる。工作の棚は触る前に声かけて。崩れるから。"),
    line("volde","昨日、奥歯くんが戻す場所まちがえたからだけどね。"),
    line("okuba","今日は合ってる。"),
    line("ham","重い箱は下に置いたよ。落ちたら危ないから。"),
    line("player","ハムくん、運ぶのを手伝おうか？"),
    line("ham","ありがとう。でもこれは大丈夫。二人で持つ箱は、あとでお願いするね。"),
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
    line("narrator","名前だけだった園児たちが、少しずつ別々の輪郭を持ちはじめた。"),
    line("teaver","案内終わった？ 次はクリスマスの話？ ケーキの話？"),
    line("breaker","うん。みんなが一番楽しみにしてる相談を始めよう。")
  ],"chapter_2",{bg:"年中組教室",chars:["children","breaker"],bgm:"bright_kindergarten",ambient:"classroom"}),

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
    line("breaker","もちろん。あかねくんに任せるよ。"),
    line("narrator","あかねくんは、先生の顔を一度だけ見てから頷いた。")
  ],"cake_plan_01",{bg:"年中組教室",chars:["children","breaker"],bgm:"christmas_preparation",ambient:"classroom"}),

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
    line("okuba","失敗しないようにやれば、一回で終わる。"),
    line("yamaken","一回でできるのも立派。やり直せるのを知るのも立派だよ。"),
    line("hustler","完成条件を先に決めたい。必要個数は？"),
    line("akane","入口に輪飾り二本、窓に星を八個、舞台に大きい飾り一個。"),
    line("hustler","要件が明確なら、分担表を作る。"),
    line("teaver","分担表におしゃべり係ある？"),
    line("volde","それはもう担当してるじゃん。"),
    line("narrator","笑い声の間に、はさみの音が少しずつ増えていった。")
  ],"craft_01",{bg:"工作中の教室",chars:["yamaken","children"],bgm:"christmas_preparation",ambient:"paper_scissors"}),

  ...sequence("c3_after",[
    line("narrator","大きな音のあと、教室の手が一斉に止まった。"),
    line("ham","奥歯くんは、ちゃんと完成させたいんだよね。"),
    line("okuba","みんなで作るって決めたのに、進まないから。"),
    line("akane","じゃあ、できた数じゃなくて、次に何をするか確認しよう。"),
    line("hustler","残タスクを可視化する。星四、輪飾り一、舞台飾り一。"),
    line("katana","私の長いリボン、舞台の端なら使える？"),
    line("yamaken","使えるよ。端から端まで届くのは、これだけだ。"),
    line("katana","じゃあ、これは失敗じゃないね。"),
    line("obenjo","味噌のおうちは、サンタさんの休憩所にする〜。"),
    line("player","本来の指示とは違うけれど、飾る場所は見つけられそうだ。",{thought:true}),
    line("teaver","私、輪っかつなぐ！ 話しながらでも手は動くよ！"),
    line("volde","じゃあ私は色の順番見る。同じ色が続くと写真で沈むから。"),
    line("okuba","切るところ、ぼくがまとめてやる。"),
    line("ham","高いところへ貼るのは任せて。"),
    line("akane","みんなの得意なこと、ちゃんと一個ずつあるね。"),
    line("narrator","さっきまで別々だった作業が、一本の流れになっていく。"),
    line("player","奥歯くん、最後の星を一緒に貼ろうか。"),
    line("okuba","角を押さえてて。今度はずれない。"),
    line("narrator","星は少しだけ傾いたが、奥歯くんは貼り直さなかった。"),
    line("okuba","これでいい。みんなの飾りと並べる。")
  ],"chapter_4",{bg:"工作中の教室",chars:["children","yamaken"],bgm:"warm_teamwork",ambient:"paper_scissors"}),

  ...sequence("c4_before",[
    line("breaker","手を洗った人から、おやつの席へどうぞ。"),
    line("teaver","今日はカルピス？ 昨日は麦茶で、その前は——"),
    line("akane","コップを運んでから続き聞くね。"),
    line("ham","ぼく、トレー持つよ。"),
    line("player","半分ずつ持とう。みんなの分だから。"),
    line("ham","うん。その方が曲がるところも安全だね。"),
    line("narrator","工作の紙くずを集める袋が、まだ教室の隅に残っている。"),
    line("breaker","おやつの後は、片付けと忘れ物確認までやります。"),
    line("okuba","最後にまとめれば早い。"),
    line("player","最後に慌てないよう、今できることも見ておこう。",{thought:true})
  ],"calpis_01",{bg:"おやつの時間",chars:["children","breaker"],bgm:"bright_kindergarten",ambient:"classroom"}),

  ...sequence("c4_after_calpis",[
    line("narrator","床がきれいになると、テーブルの下から紙の星が一枚出てきた。"),
    line("katana","それ、私の。名前を書いてないけど、切り方でわかる。"),
    line("player","角が少し丸いね。"),
    line("katana","痛くない星にした。小さい子が触っても大丈夫。"),
    line("breaker","そこまで考えてたんだ。入口の低いところに飾ろう。"),
    line("katana","うん。私が届くところ。"),
    line("volde","低いところの目印、意外と大事だしね。"),
    line("obenjo","雑巾、洗ってきたよ〜。泡いっぱいにした。"),
    line("player","よく絞ったら、窓際を拭くのに使えるよ。"),
    line("obenjo","今度は一緒にやる〜。"),
    line("hustler","片付けの動線が悪い。ゴミ袋を出口側に移動する。"),
    line("akane","じゃあぼく、忘れ物の箱を入口へ持っていくね。"),
    line("narrator","小さな片付けが、帰り支度の流れへつながっていった。"),
    line("breaker","その前に昼食。今日はレストラン体験です。")
  ],"tr_restaurant",{bg:"おやつの時間",chars:["katana","obenjo","breaker"],bgm:"warm_teamwork",ambient:"classroom"}),
  tr_restaurant:transition("一日目・昼食","近くのレストラン","steak_01",{meta:{period:"昼食",eventId:"steak"},bg:"レストラン",ambient:"restaurant"}),

  ...sequence("c4_lunch",[
    line("narrator","店を出たあと、ハスラーくんは伝票の数字を何度も見直していた。"),
    line("hustler","見間違えた原因は、桁区切りを最後まで確認しなかったこと。"),
    line("player","次に同じことを防ぐなら、どうする？"),
    line("hustler","注文前に声に出して読む。高額なら先生にも確認する。"),
    line("takao","いい振り返りだね。失敗の後に仕組みを作れるのは強いよ。"),
    line("hustler","たかお先生なら、表示側も直す？"),
    line("takao","直す。利用者が間違えやすい表示は、利用者だけの問題じゃない。"),
    line("narrator","二人は帰り道の間、数字の並べ方について話し続けた。"),
    line("teaver","四十万円あったらサッカーボール何個？"),
    line("akane","今は数えないで、園に着いたら忘れ物確認しよう。"),
    line("player","あかねくんは次の予定まで覚えている。",{thought:true}),
    line("narrator","園に戻ると、玄関に忘れ物箱が待っていた。")
  ],"belong_01",{bg:"幼稚園外観",chars:["hustler","takao","children"],bgm:"bright_kindergarten",ambient:"street"}),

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
    line("player","一日が終わる前に、まだ伝えたいことが残っている。",{thought:true})
  ],"chapter_5",{bg:"年中組教室",chars:["children","breaker"],bgm:"warm_teamwork",ambient:"evening_school"}),

  ...sequence("c5_before",[
    line("narrator","便箋、色鉛筆、封筒が、ひとり分ずつ机に配られた。"),
    line("breaker","上手な字じゃなくていいよ。サンタさんに伝えたいことを書こう。"),
    line("okuba","お願いだけじゃなくて、明日のことを書いてもいい？"),
    line("breaker","もちろん。自分の言葉なら何でもいい。"),
    line("ham","ぼく、長くなりそう。紙もう一枚ある？"),
    line("akane","予備を取ってくるね。"),
    line("player","あかねくん、自分の分を書く時間も残してね。"),
    line("akane","うん。先に一行だけ書いておく。"),
    line("narrator","あかねくんは『プレゼントがあります』と書き、便箋を伏せた。"),
    line("volde","ねえ、手紙って好きな人の話を書いてもいいの？")
  ],"letters_01",{bg:"手紙を書く教室",chars:["children","breaker"],bgm:"gentle_letter",ambient:"pencil"}),

  ...sequence("c5_after",[
    line("narrator","話が落ち着くと、教室には鉛筆の音が戻ってきた。"),
    line("obenjo","私の手紙、まだ見ないでね〜。最後に読むやつだから。"),
    line("player","わかった。封筒に入れるまで見ないよ。"),
    line("katana","『サンタさんへ』の次、何を書けばいい？"),
    line("player","今日うれしかったことから書いてみたらどうかな。"),
    line("katana","丸い星を、入口に飾ってもらったこと。"),
    line("teaver","私はスポーツの話！ 明日、サンタさんも参加するかな？"),
    line("okuba","サンタさんはケーキ食べる係。作るところはぼくがやる。"),
    line("ham","ぼくは、みんなのお願いを運ぶ係もできるよ。"),
    line("player","ハムくん自身のお願いも、ちゃんと書いてね。"),
    line("ham","……自分のお願いか。考えてみる。"),
    line("hustler","手紙は非同期通信として優秀。相手の時間を奪わない。"),
    line("volde","でも、返事を待つ時間は長いけどね。"),
    line("hustler","待機時間も含めて仕様。"),
    line("akane","返事がなくても、伝えたことは残るよ。"),
    line("narrator","全員の封筒が、大きな赤い箱へ一通ずつ入っていく。"),
    line("breaker","明日、サンタさんが来たら渡そう。今日はここまで。"),
    line("player","手紙に書けなかった気持ちも、明日なら伝えられるかもしれない。",{thought:true})
  ],"interlude",{bg:"手紙を書く教室",chars:["children"],bgm:"gentle_letter",ambient:"pencil"}),

  ...sequence("interlude",[
    line("narrator","園児たちが帰り、教室に椅子を引く音だけが残った。"),
    line("breaker","初日、お疲れさま。想像より忙しかった？"),
    line("player","忙しかったです。でも、同じ行動でも理由が違うんだと思いました。"),
    line("breaker","そこに気づけたなら十分。理由がわかっても、うまくいかない日はあるけどね。"),
    line("yamaken","工作の星、いい出来だったよ。傾いてるのも含めて。"),
    line("takao","明日のLED、ハスラーが来たら一緒に調整する。"),
    line("breaker","あの子、数字のことになると立ち直るの早いよな。"),
    line("takao","仕組みに変えられるからね。先生も見習いたい。"),
    line("yamaken","俺は先に帰るよ。サンタの袋、職員室に置いたから。"),
    line("breaker","ありがとうございます。帽子も入ってます？"),
    line("yamaken","深めのやつを選んでおいた。"),
    line("narrator","ブレーカー先生は自分の前髪を確かめ、少しだけ息をついた。"),
    line("takao","外、行く？"),
    line("breaker","うん。五分だけ。明日の相談もしたい。")
  ],"smoking1_01",{bg:"年中組教室",chars:["breaker","takao","yamaken"],bgm:"sunset",ambient:"evening_school"}),

  ...sequence("c6_morning",[
    line("narrator","二日目の朝、園舎には昨日より早く明かりがついていた。"),
    line("player","昨日の飾りは落ちていない。星も、少し傾いたまま残っている。",{thought:true}),
    line("breaker","おはよう。今日は予定が多いから、ひとつずつ確認しよう。"),
    line("player","はい。年長組との飾り付け、スポーツ、ケーキ作り、クリスマス会。"),
    line("breaker","完璧。あと、ハムくんが着く前に大きい箱を動かしておこう。"),
    line("player","いつも頼られているからですか？"),
    line("breaker","そう。できる子には、できることが集まりすぎるから。"),
    line("narrator","二人で箱を持ち上げると、中から鈴が小さく鳴った。"),
    line("breaker","サンタ用。まだ内緒ね。"),
    line("akane","おはよう。鈴の音、聞こえたよ。"),
    line("breaker","早いね、あかねくん。"),
    line("akane","プレゼント、壊れないように先に置きたくて。"),
    line("player","中身はまだ秘密？"),
    line("akane","うん。でも、先生が好きなもの。"),
    line("narrator","あかねくんは赤い箱を、サンタの袋のすぐ隣に置いた。")
  ],"arrival_01",{bg:"幼稚園外観",chars:["breaker","akane"],bgm:"bright_kindergarten",ambient:"winter_morning"}),

  ...sequence("c6_arrival",[
    line("narrator","ハムくんの後ろから、年長組の三人が手を振って入ってきた。"),
    line("toshi","おはよう。今日は年中組のお手伝いに来たよ。"),
    line("maeda","昨日の飾り、もう見た！ 星がいっぱいでいいね。"),
    line("chigero","揉めたら呼んで。話を順番に聞くから。"),
    line("volde","としくん、私の作ったところ見て！ 一番写真映えするから！"),
    line("toshi","うん。どこを工夫したか教えて。"),
    line("volde","色が暗くならないように、金色を間に入れたの。"),
    line("player","ぼるでちゃんは、昨日よりずっと丁寧に説明している。",{thought:true}),
    line("maeda","奥歯くん、星の角きれいだね。"),
    line("okuba","二回やり直した。最後は、みんなと貼った。"),
    line("chigero","やり直した回数も、完成の一部だな。"),
    line("hustler","たかお先生は？ LEDの制御を先に確認したい。"),
    line("takao","準備できてる。テスト点灯から始めよう。"),
    line("narrator","年中組と年長組の声が混ざり、会場が急に広く感じられた。")
  ],"decorate_01",{bg:"飾り付け前のクリスマス会場",chars:["toshi","maeda","chigero","children"],bgm:"christmas_preparation",ambient:"hall"}),

  ...sequence("c6_after",[
    line("narrator","最後の飾りが留まると、ハスラーくんのLEDが順番に点いた。"),
    line("hustler","赤、緑、白。音に合わせて三段階で切り替える。"),
    line("takao","昨日のうちに設計してたの？"),
    line("hustler","単純作業は苦手。でも自動化するなら話は別。"),
    line("player","ハスラーくんが参加しなかった時間も、別の形で準備していたんだ。",{thought:true}),
    line("maeda","点いたとき、みんな笑ったね。大成功。"),
    line("chigero","言い合いもあったけど、止まらず進めたのは立派。"),
    line("toshi","説明を変えると、できることが増えるね。"),
    line("katana","私は低いリボン全部できた。高い星はとしくんに渡した。"),
    line("volde","曲がってるところも教えてくれた。ちゃんと見えてたし。"),
    line("katana","最初からここにいたよ。"),
    line("narrator","ぼるでちゃんは一瞬黙り、リボンの端をまっすぐ直した。"),
    line("akane","次はスポーツ。会場を片づけたら、体育館へ移動しよう。"),
    line("breaker","水分を取ってからね。走る前の準備も行事のうち。")
  ],"chapter_7",{bg:"LEDで装飾されたクリスマス会場",chars:["children","toshi","maeda","chigero","takao"],bgm:"warm_teamwork",ambient:"hall"}),

  ...sequence("c7_before",[
    line("akane","ルールを説明するね。勝った数より、全員がボールに触れた回数を数えます。"),
    line("teaver","パスが大事ってこと！ 私、声出す係もやる！"),
    line("okuba","男子もちゃんと走る。"),
    line("ham","強く投げすぎないようにする。"),
    line("katana","ボールが来たら、先に向かっていけばいい？"),
    line("akane","うん。でも周りを一回見てからね。"),
    line("volde","運動だけで決めるの、単純じゃない？"),
    line("player","ぼるでちゃんは不安そうに、靴の先を見ている。",{thought:true}),
    line("player","得意じゃなくても、声や作戦で参加できるよ。"),
    line("volde","じゃあ相手の配置見る。空いてる場所ならわかるし。"),
    line("hustler","得点表は自動集計したいけど、今日は紙で妥協する。"),
    line("breaker","準備運動から。たかお先生、音楽お願いします。"),
    line("narrator","明るい音楽と一緒に、園児たちが大きく腕を回した。")
  ],"sports_01",{bg:"園庭または体育館",chars:["children","breaker"],bgm:"sports",ambient:"gym"}),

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
    line("breaker","よし。着替えと手洗いが終わったら、最後の準備へ行こう。")
  ],"chapter_8",{bg:"園庭または体育館",chars:["children","chigero"],bgm:"sports",ambient:"gym"}),

  ...sequence("c8_before",[
    line("narrator","調理台には、名前を書いた袋が七つ並んでいた。"),
    line("okuba","手を洗った人から材料を置いて。開けるのはぼくが言ってから。"),
    line("ham","ボウル、ここでいい？"),
    line("okuba","うん。重いから真ん中。ありがとう。"),
    line("teaver","私、飾りの説明していい？ まだ開けないけど！"),
    line("hustler","工程表を貼った。混ぜる、重ねる、飾る、冷やす。"),
    line("volde","飾るところは最後。勝手に中へ入れないでよ。"),
    line("okuba","材料は全部使う。持ってきた意味があるから。"),
    line("player","みんな、自分の具材がどう使われるか楽しみにしている。",{thought:true}),
    line("breaker","包丁と火は先生が担当。ほかは奥歯くんの指示を聞こう。")
  ],"cake_01",{bg:"ケーキ作りの調理スペース",chars:["children","breaker"],bgm:"christmas_preparation",ambient:"kitchen"}),

  ...sequence("c8_cake_after",[
    line("narrator","ケーキは冷蔵庫へ入り、調理台に甘い香りだけが残った。"),
    line("okuba","順番どおりにできた。崩れてない。"),
    line("player","みんなの材料を、ひとつも忘れなかったね。"),
    line("okuba","持ってきたものは全部大事だから。"),
    line("obenjo","ざくざく、ちゃんと入った？"),
    line("okuba","入れた。細かくして、間に。"),
    line("volde","生ハムは？ 飾る分、残ってる？"),
    line("okuba","全部入れた。均等に。"),
    line("volde","……そう。あとで見る。"),
    line("player","詳しい意図を聞くのは、会場へ運んでからになりそうだ。",{thought:true}),
    line("hustler","冷却時間は十分。LEDの最終テストへ戻る。"),
    line("akane","ぼくも、プレゼントを取りに行ってくる。")
  ],"gift_01",{bg:"ケーキ作りの調理スペース",chars:["okuba","obenjo","volde"],bgm:"christmas_preparation",ambient:"kitchen"}),

  ...sequence("c8_after",[
    line("narrator","あかねくんは赤い箱を両手で抱え、会場の裏口へ向かった。"),
    line("player","誰に渡すか、もう決めている顔だ。",{thought:true}),
    line("akane","サンタさんが来たら、最初に渡してもいい？"),
    line("player","みんなの前で渡そう。きっと喜ぶよ。"),
    line("akane","うん。好きなもの、ちゃんと調べたから。"),
    line("takao","LED、最終テスト完了。ハスラー、起動ボタンを頼む。"),
    line("hustler","本番は一回押すだけ。複雑な操作は裏側に隠した。"),
    line("player","使う人が迷わないようにしたんだね。"),
    line("hustler","迷う時間は、パーティーにはいらない。"),
    line("breaker","全員、会場へ。サンタさんを迎える準備をしよう。"),
    line("narrator","扉の向こうで、鈴が一度だけ試しに鳴った。"),
    line("akane","……もう近くにいるね。")
  ],"chapter_9",{bg:"飾り付け後のクリスマス会場",chars:["akane","hustler","takao","breaker"],bgm:"christmas_preparation",ambient:"hall"}),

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
    line("player","二日間で覚えたみんなの声が、ひとつの会場に集まっている。",{thought:true}),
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
  ],"santa_pause",{bg:"LEDで装飾されたクリスマス会場",chars:[{id:"breaker",expression:"santa_neutral"}],bgm:"fight_resolution",ambient:"party_room"}),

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
    line("narrator","最後の椅子が戻り、園児たちは一人ずつ帰っていった。"),
    line("player","できなかったことばかりが、静かな教室では大きく思える。",{thought:true})
  ],"ending_01",{bg:"年中組教室",chars:["children","breaker"],bgm:"after_party",ambient:"evening_school"})
};

export function buildScenario(baseScenes){
  const merged={...baseScenes,...EXPANDED_SCENES};
  for(const [id,next] of Object.entries(ROUTE_OVERRIDES)) if(merged[id]) merged[id]={...merged[id],next};
  for(const [id,override] of Object.entries(VARIANT_OVERRIDES)) if(merged[id]) merged[id]={...merged[id],...override};
  for(const [nodeId,node] of Object.entries(merged)) if(node.choices){
    merged[nodeId]={...node,choices:node.choices.map(choice=>CHOICE_NEXT_OVERRIDES[choice.id]?{...choice,next:CHOICE_NEXT_OVERRIDES[choice.id]}:choice)};
  }
  return merged;
}
