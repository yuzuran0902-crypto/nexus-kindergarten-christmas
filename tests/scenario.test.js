import test from "node:test";
import assert from "node:assert/strict";
import {SCENES,LETTERS,ENDING_LETTERS} from "../game-data.js";
import {createState,retainPortraitPoses} from "../engine.js";
import {buildScenario} from "../expanded-scenes.js";
import {sceneBackdrop,scenePlace,sceneTransition} from "../backgrounds.js";

const scenario=buildScenario(SCENES);

test("拡充版は全章と十分な会話量を持つ",()=>{
  assert.equal(Object.values(scenario).filter(node=>node.type==="chapter").length,11);
  assert.ok(Object.keys(scenario).length>=450);
  assert.equal(scenario.chapter_1.title,"はじめまして、NEXUS幼稚園");
  assert.equal(scenario.chapter_final.title,"二日間の職場体験");
});

test("全てのシナリオ遷移先が存在する",()=>{
  const missing=[];
  for(const [id,node] of Object.entries(scenario)){
    const links=[["next",node.next]];
    for(const choice of node.choices||[]){
      links.push([`choice:${choice.id}`,choice.next]);
      links.push([`success:${choice.id}`,choice.check?.success]);
      links.push([`fail:${choice.id}`,choice.check?.fail]);
    }
    for(const [kind,target] of links)if(target&&!scenario[target])missing.push(`${id} ${kind} -> ${target}`);
  }
  assert.deepEqual(missing,[]);
});

test("選択結果を後半会話へ反映する差分が登録されている",()=>{
  assert.ok(scenario.c2_after_01.variants.some(v=>v.flag==="contactCorrect"));
  assert.ok(scenario.c6_after_01.variants.some(v=>v.choice==="short_both"));
  assert.ok(scenario.c7_after_01.variants.some(v=>v.choice==="pants_teacher"));
});

test("サンタの説教は省略せず七つの意味単位に分割されている",()=>{
  const speech=[];
  let id="santa_words_01";
  while(id.startsWith("santa_words_")){
    speech.push(scenario[id].text);
    id=scenario[id].next;
  }
  assert.equal(speech.length,7);
  assert.match(speech.join(""),/喧嘩をすることは悪いことではないぞ/);
  assert.match(speech.join(""),/ちゃんと喧嘩した後はごめんなさいじゃ/);
  assert.match(speech.join(""),/ふぉっふぉっふぉ/);
});

test("サンタの演説のあとに静かな間を取り、戸が開いてから西田先生が登場する",()=>{
  assert.equal(scenario.santa_words_07.next,"santa_pause");
  assert.equal(scenario.santa_pause.bgm,null);
  assert.equal(scenario.santa_pause.ambient,null);
  assert.equal(scenario.santa_pause.next,"santa_pause_room");
  assert.equal(scenario.santa_pause_room.next,"nishida_door");
  assert.match(scenario.nishida_door.text,/ガチャリ。会場の戸が開いた。/);
  assert.equal(scenario.nishida_door.next,"nishida_santa_entrance");
  assert.deepEqual(scenario.nishida_santa_entrance.chars,["nishida_santa"]);
});

test("西田理事長のポーズは話者交代とロードをまたいで続き、サンタとは別素材を参照する",()=>{
  let state=createState(42);
  const cast=[{id:"nishida",expression:"normal"},"hustler"];
  const pose=(node,portraits=cast)=>retainPortraitPoses(state,node,portraits)[0].expression;
  assert.equal(scenario.start_intro_12.next,"work_briefing");
  assert.equal(scenario.start_class_29.next,"nishida_intro");
  assert.equal(scenario.work_back_03.next,"nishida_receipt_01");
  assert.equal(pose({portraitScene:"director_receipt",chars:cast}),"normal");
  assert.equal(pose({...scenario.nishida_receipt_03,chars:undefined}),"surprised");
  state=JSON.parse(JSON.stringify(state));
  assert.equal(pose({...scenario.nishida_receipt_04,chars:undefined}),"surprised");
  assert.equal(pose({...scenario.nishida_receipt_05,chars:undefined}),"surprised");
  assert.equal(scenario.nishida_01.speaker,"nishida_santa");
  assert.equal(scenario.nishida_04.chars[0].id,"nishida_santa");
});

test("二人が気持ちを伝えた後も口論が続き、主人公の制止を経てサンタが話す",()=>{
  const expected=[
    "fight_06","fight_06b","fight_07","fight_07b","fight_again_pause","fight_again_obenjo",
    "fight_again_okuba","fight_again_volde","fight_again_table","fight_cake_player","fight_08",
    "fight_again_unheard","fight_again_volde_reply","work_fight_katana","work_fight_teaver","fight_again_noise",
    "work_fight_drama","work_fight_safety","work_final_response","fight_santa_stands","santa_words_01"
  ];
  let id=expected[0];
  for(const expectedId of expected){
    assert.equal(id,expectedId);
    id=scenario[id].next;
  }
  assert.equal(scenario.work_final_response.type,"finalResponse");
});

test("序盤は名簿受領後に年中組八人だけが自己紹介する",()=>{
  const intro=Object.entries(scenario).filter(([id])=>id.startsWith("c1_classroom_"));
  const text=intro.map(([,node])=>node.text).join("\n");
  assert.match(text,/ほら、みんな挨拶してー/);
  for(const name of ["奥歯","おべんじょ","カタナ","ティーバー","ハム","ぼるで","ハスラー","あかね"])assert.match(text,new RegExp(name));
  assert.match(text,/この歳でも、役割みたいなのってあるんだなぁ/);
  assert.ok(!intro.some(([,node])=>["toshi","maeda","chigero"].includes(node.speaker)));
  assert.ok(!Object.values(scenario).some(node=>(node.text||"").includes("話しながら覚えればいいよ")));
});

test("持ち寄り予定を聞いてから保護者への連絡先を選ぶ",()=>{
  const heard=[];
  const hints=[];
  let id=scenario.cake_plan_01.next;
  while(id?.startsWith("cake_plan_ingredients_")){
    heard.push(scenario[id].speaker);
    hints.push(scenario[id].text);
    id=scenario[id].next;
  }
  assert.deepEqual(heard,["okuba","katana","teaver","ham","hustler","obenjo","volde"]);
  assert.match(hints.join(""),/朝ごはんにもなる/);
  assert.doesNotMatch(hints.join(""),/アポロ|パイナップル|ココアシガレット|コーンフレーク|もなか|歌舞伎揚げ|生ハム|サラミ/);
  assert.match(scenario.cake_02.text,/歌舞伎揚げ/);
  assert.match(scenario.cake_02b.text,/生ハム/);
  assert.equal(id,"cake_plan_02");
  for(const choice of scenario[id].choices)assert.equal(scenario[choice.next].next,"c2_after_01");
  assert.equal(scenario.c2_after_01.next,"c2_after_12");
});

test("ぼるでちゃんの忘れ物は自己紹介で暴露され、持ち物確認で再利用される",()=>{
  const intro=Object.entries(scenario).filter(([id])=>id.startsWith("c1_classroom_"));
  assert.ok(intro.some(([,node])=>(node.text||"").includes("スーツケースをバスに置いてきた")));
  assert.equal(scenario.belong_01.speaker,"teaver");
  assert.match(scenario.belong_03.text,/高知/);
  assert.match(scenario.belong_03.text,/徳島/);
  assert.match(scenario.belong_04.text,/スーツケース/);
});

test("恋バナの全選択肢は忘れ物へ戻らず手紙の続きに合流する",()=>{
  const resultIds=scenario.letters_choice.choices.map(choice=>choice.next);
  assert.deepEqual(resultIds,["letters_good","letters_stop","letters_change"]);
  for(const resultId of resultIds){
    assert.equal(scenario[resultId].next,"work_letters_end_01");
    const saved=createState(123);saved.nodeId=resultId;saved.history=[{choiceId:`test-${resultId}`}];
    const restored=JSON.parse(JSON.stringify(saved));
    assert.equal(scenario[restored.nodeId].next,"work_letters_end_01");
  }
});

test("40万円ステーキは独立した間を持ち、レストランにたかお先生はいない",()=>{
  const ids=[];let id="steak_01";
  while(id&&id!=="work_bill"){ids.push(id);id=scenario[id].next}
  const text=ids.map(nodeId=>scenario[nodeId].text).join("\n");
  assert.match(text,/ステーキを一皿注文した/);
  assert.doesNotMatch(text,/四千円|4,000円/);
  assert.match(text,/40万円/);
  assert.equal(scenario.steak_pause.text,"…………。");
  assert.ok(!ids.some(nodeId=>scenario[nodeId].speaker==="takao"));
  assert.ok(!(scenario.steak_01.chars||[]).includes("takao"));
  const lunch=Object.entries(scenario).filter(([nodeId])=>nodeId.startsWith("c4_lunch_"));
  assert.ok(!lunch.some(([,node])=>node.speaker==="takao"||(node.chars||[]).includes("takao")));
});

test("手紙本文は共通データから生成され、執筆場面と一致する",()=>{
  for(const [id,letter] of Object.entries(LETTERS)){
    const ending=ENDING_LETTERS.find(item=>item.from===letter.from);
    assert.ok(ending,`${id}のエンディング手紙がない`);
    for(const line of letter.lines)assert.ok(ending.text.includes(line));
    if(id!=="obenjo")assert.ok(Object.values(scenario).some(node=>node.text===letter.lines[0]||node.text===letter.lines[1]),`${id}の執筆内容が本編にない`);
  }
});

test("サンタへの手紙はおべんじょちゃん以外ひらがなで、おべんじょちゃんの本文は従来どおり",()=>{
  for(const letter of ENDING_LETTERS.filter(letter=>!letter.final)){
    assert.match(letter.signature,/^[ぁ-ゖー]+$/u);
    assert.match(letter.text,/^[ぁ-ゖー、。！？\s]+$/u);
  }
  assert.match(ENDING_LETTERS[0].text,/あした けーきを つくります。/);
  assert.match(ENDING_LETTERS[0].text,/たのしみに していて ください。/);
  assert.equal(ENDING_LETTERS.at(-1).text,"サンタさんへ\nサンタさんはなんでサンタを選んだの？\n\nおばあちゃんが笑いながら言ってたよ\n\nサンタさんは社畜人間だって");
});

test("会話本文は一画面あたり句読点三個以内",()=>{
  const tooDense=Object.entries(scenario).filter(([,node])=>((node.text||"").match(/、|。|[！？!?]+/g)||[]).length>3).map(([id])=>id);
  assert.deepEqual(tooDense,[]);
});

test("全選択肢の各結果からエンディングへ到達できる",()=>{
  const memo=new Map();
  const reachesEnd=(id,stack=new Set())=>{
    if(id==="letters_end")return true;
    if(!id||!scenario[id]||stack.has(id))return false;
    if(memo.has(id))return memo.get(id);
    const node=scenario[id],nextStack=new Set(stack).add(id),targets=[];
    if(node.choices)for(const choice of node.choices){
      if(choice.check)targets.push(choice.check.success,choice.check.fail);
      else targets.push(choice.next);
    }else if(node.next)targets.push(node.next);
    const result=targets.length>0&&targets.every(target=>reachesEnd(target,nextStack));
    memo.set(id,result);return result;
  };
  assert.equal(reachesEnd("chapter_1"),true);
  for(const [id,node] of Object.entries(scenario))for(const choice of node.choices||[]){
    const targets=choice.check?[choice.check.success,choice.check.fail]:[choice.next];
    for(const target of targets)assert.equal(reachesEnd(target),true,`${id}:${choice.id} -> ${target}`);
  }
});

test("年長組と、ももさんの追加場面が既存ルートへ接続されている",()=>{
  assert.equal(scenario.c1_classroom_01.next,"c1_classroom_02");
  assert.equal(scenario.c1_classroom_61.next,"tr_recess_day1");
  assert.ok(Object.values(scenario).some(node=>node.speaker==="chigero"));
  assert.ok(Object.values(scenario).some(node=>node.speaker==="toshi"));
  assert.ok(Object.values(scenario).some(node=>node.speaker==="maeda"));
  assert.ok(Object.values(scenario).some(node=>node.speaker==="momo"));
  assert.equal(scenario.older_team_choice.choices.length,4);
});

test("年長組の帰りの挨拶から、主人公を招いて講評へ進む",()=>{
  assert.equal(scenario.work_final_tidy.next,"older_farewell_01");
  assert.equal(scenario.older_farewell_03.next,"work_final_return");
  assert.equal(scenario.ending_feedback.next,"ending_takao");
  assert.equal(scenario.ending_takao.next,"ending_breaker");
  assert.deepEqual(scenario.ending_breaker.chars,["breaker","takao"]);
  assert.equal(scenario.ending_breaker.next,"report");
  assert.equal(scenario.final_before_20.next,"ending_invite");
  assert.match(scenario.ending_join.text,/一服を終えていて/);
  assert.match(scenario.ending_join.text,/併設された喫煙所に移動した/);
  assert.equal(scenario.ending_join.next,"ending_01");
  for(const id of ["older_final_01","older_final_02","older_final_03"]){
    assert.deepEqual(scenario[id],{redirect:true,next:"ending_breaker"});
  }
});

test("初日の質問に主人公が答えて帰宅し、先生だけの幕間から翌朝へ進む",()=>{
  assert.equal(scenario.work_interlude_05.speaker,"takao");
  assert.equal(scenario.work_interlude_06.speaker,"player");
  assert.equal(scenario.work_interlude_06.addressedTo,"takao");
  assert.equal(scenario.work_interlude_07.speaker,"takao");
  assert.equal(scenario.work_interlude_14.next,"day1_departure");
  assert.equal(scenario.day1_departure.bg,"幼稚園の廊下");
  assert.match(scenario.day1_gate.text,/家へ向かった/);
  assert.match(scenario.smoking1_settle.text,/併設された喫煙所に移動した/);
  let id=scenario.day1_gate.next;
  const speakers=[];
  while(id!=="day2_01"){
    const node=scenario[id];
    assert.ok(node);
    if(node.speaker)speakers.push(node.speaker);
    id=node.next;
  }
  assert.deepEqual(new Set(speakers),new Set(["narrator","breaker","takao"]));
  assert.equal(scenario.day2_01.title,"DAY 1 END");
  assert.equal(scenario.day2_01.meta.day,1);
  assert.equal(scenario.chapter_6.next,"tr_day2");
  assert.equal(scenario.tr_day2.meta.day,2);
});

test("同じ教室の呼び名では暗転せず、園舎内・遠方・翌朝で転換時間が異なる",()=>{
  const room={day:1,place:scenePlace("年中組教室")};
  assert.equal(sceneTransition(room,{day:1,place:scenePlace("工作中の教室")}),null);
  assert.equal(sceneTransition(room,{day:1,place:scenePlace("LEDで装飾されたクリスマス会場")}),null);
  const hall=sceneTransition(room,{day:1,place:scenePlace("幼稚園の廊下")});
  const restaurant=sceneTransition(room,{day:1,place:scenePlace("レストラン")});
  const morning=sceneTransition(room,{day:2,place:scenePlace("幼稚園外観")});
  assert.ok(hall.out>=200&&hall.in<=350);
  assert.ok(restaurant.out>hall.out);
  assert.ok(morning.out>restaurant.out);
  assert.ok(sceneTransition(room,room,"dayEnd").out>morning.out);
});

test("初日にやまけん園長が名乗り、ブレーカー先生は上司のたかお先生に敬語で話す",()=>{
  const opening=[];
  let id=scenario.tr_day1_morning.next;
  while(id.startsWith("start_intro_")){
    opening.push(scenario[id]);
    id=scenario[id].next;
  }
  assert.ok(opening.some(node=>node.speaker==="yamaken"&&node.text.includes("園長のやまけんです")));
  assert.ok(Object.values(scenario).some(node=>node.speaker==="breaker"&&node.text?.includes("俺の上司でもあります")));
  assert.match(scenario.smoking1_01.text,/ですよ。$/);
  assert.match(scenario.smoking1_banter_06.text,/サンタさんどうするのよ/);
  assert.match(scenario.ending_takao.text,/ワイ/);
});

test("クリスマス会の後、園児たちは片付けの途中で仲直りしてから帰る",()=>{
  const scene=[];
  let id=scenario.tr_final.next;
  while(id.startsWith("work_makeup_")){
    scene.push(scenario[id]);
    id=scenario[id].next;
  }
  assert.equal(id,"work_final_tidy");
  assert.ok(scene.some(line=>line.speaker==="okuba"&&line.text.includes("悪かった")));
  assert.ok(scene.some(line=>line.speaker==="volde"&&line.text.includes("次は生ハム")));
  assert.ok(scene.some(line=>line.speaker==="narrator"&&line.text.includes("皿を一枚渡す")));
});


test("主人公が頼んでから、翌日ケーキの材料を持ってくる七人全員がヒントを出す",()=>{
  assert.equal(scenario.work_cake_plan_04.next,"cake_plan_gift_reply");
  assert.equal(scenario.cake_plan_gift_reply.next,"cake_plan_hints_ask");
  const ask=scenario.cake_plan_hints_ask;
  assert.equal(ask.speaker,"player");
  assert.match(ask.text,/ヒントを一つずつ教えて/);
  const hints=[];
  for(let id=ask.next;id!=="work_cake_plan_08";id=scenario[id].next){
    assert.ok(scenario[id]?.text);
    assert.ok(hints.length<7);
    hints.push(scenario[id].speaker);
  }
  assert.equal(hints[0],"volde");
  const nextDay=Array.from({length:7},(_,i)=>scenario[`work_ingredients_0${i+1}`].speaker);
  assert.deepEqual(hints.sort(),nextDay.sort());
  assert.equal(scenario.work_cake_plan_08.next,"work_contacts");
});

test("材料相談の翌日は選んだ相手にだけ一人ずつ質問し、調理と冷却の後に開演準備へつながる",()=>{
  for(const contacts of [[],["obenjo"],["volde"],["obenjo","volde"]]){
    let id="cake_contact";
    const lines=[];
    while(id!=="cake_03"){
      const node=scenario[id];
      if(!node.contact||contacts.includes(node.contact))lines.push([node.contact,node.speaker]);
      id=node.next;
    }
    assert.deepEqual(lines,contacts.flatMap(child=>[[child,"player"],[child,child]]));
  }
  assert.equal(scenario.tr_kitchen.next,"cake_01");
  assert.equal(scenario.cake_03.next,"work_cake_finish_01");
  assert.equal(scenario.work_cake_finish_05.next,"work_party_intro_01");
  assert.equal(scenario.work_party.next,"work_party_ready");
  assert.equal(scenario.work_party_ready.next,"chapter_9");
});

test("奥歯くんの表情は場面に対応し、激怒シーンは専用音と画面振動を持つ",()=>{
  for(const [id,expression] of [["start_class_02","happy"],["fight_01","frustrated"],["work_makeup_02","sorry"]]){
    assert.equal(scenario[id].speaker,"okuba");
    assert.equal(scenario[id].expression,expression);
  }
  assert.deepEqual(scenario.party_santa_worry.chars.find(character=>character.id==="okuba"),{id:"okuba",expression:"surprised"});
  const anger=scenario.fight_okuba_snap;
  assert.equal(anger.expression,"angry");
  assert.equal(anger.se,"okuba_anger");
  assert.equal(anger.shake,true);
});

test("おべんじょちゃんはカルピス、歌舞伎揚げ、反論の場面で表情を切り替える",()=>{
  for(const [id,expression] of [
    ["calpis_01","surprised"],["work_calpis_own_miss","confident"],["work_calpis_realize","sorry"],
    ["work_ingredients_01","confident"],["fight_02","confident"],["fight_crumb_obenjo","angry"],["start_class_03","laughing"]
  ]){
    assert.equal(scenario[id].speaker,"obenjo",id);
    assert.equal(scenario[id].expression,expression,id);
  }
  assert.deepEqual(scenario.calpis_later.chars.find(character=>character.id==="obenjo"),{id:"obenjo",expression:"sorry"});
});

test("ティーバーちゃんの表情はドラマ、恋バナ、サンタ登場と喧嘩の場面に対応する",()=>{
  for(const [id,expression] of [
    ["start_class_11","excited"],["work_belong_03","laugh"],["work_letters_08","excited"],
    ["steak_drama","confident"],["party_santa_children","excited"],["work_fight_teaver","angry"]
  ]){
    assert.equal(scenario[id].speaker,"teaver",id);
    assert.equal(scenario[id].expression,expression,id);
  }
  assert.deepEqual(scenario.steak_09.chars.find(character=>character.id==="teaver"),{id:"teaver",expression:"surprised"});
  assert.ok(scenario.work_makeup_12.chars.includes("teaver"));
});

test("カタナちゃんは聞いている場面と理解できなかった場面で表情を使い分ける",()=>{
  assert.deepEqual(scenario.start_class_08.chars.find(character=>character.id==="katana"),{id:"katana",expression:"blank"});
  for(const [id,expression] of [["start_class_07","confused"],["start_class_09","happy"],
    ["decorate_short_02","angry"],["decorate_fail","awkward"]]){
    assert.equal(scenario[id].speaker,"katana");
    assert.equal(scenario[id].expression,expression);
  }
});

test("ハムくんの食事差分と、クリスマス会で負担が重なったときの表情が設定されている",()=>{
  assert.deepEqual(scenario.steak_07.chars.find(character=>character.id==="ham"),{id:"ham",expression:"eating"});
  assert.equal(scenario.fight_06.expression,"surprised");
  assert.equal(scenario.fight_06b.speaker,"ham");
  assert.deepEqual(scenario.fight_06b.expressionAtBurden,{minimum:14,expression:"angry"});
  assert.deepEqual(scenario.fight_again_noise.chars.find(character=>character.id==="ham").expressionAtBurden,
    {minimum:14,expression:"crying"});
  assert.deepEqual(Object.entries(scenario).filter(([,node])=>node.speaker==="ham"&&node.expressionAtBurden?.expression==="angry").map(([id])=>id),["fight_06b"]);
});

test("ぼるでちゃんはケーキを考える場面、としくんの登場、口論で表情を変える",()=>{
  for(const [id,expression] of [["work_cake_plan_05","thinking"],["work_decor_morning_06","happy"],["fight_05","angry"]]){
    assert.equal(scenario[id].speaker,"volde");
    assert.equal(scenario[id].expression,expression);
  }
});

test("ハスラーくんは食事の喜びから伝票への困惑を経て怒りに切り替わる",()=>{
  assert.equal(scenario.steak_06.expression,"delighted");
  assert.equal(scenario.steak_09.chars.find(character=>character.id==="hustler").expression,"thinking");
  assert.equal(scenario.steak_react_04.expression,"thinking");
  assert.equal(scenario.steak_react_04.next,"steak_react_05");
  assert.equal(scenario.steak_react_05.expression,"angry");
  assert.equal(scenario.fight_led_hustler.expression,"thinking");
});

test("あかねくんの激怒はクリスマス会で負担が重なったときに限られる",()=>{
  for(const [id,expression] of [["work_sports_intro_01","happy"],["work_party_intro_03","thinking"],["party_04","confident"]]){
    assert.equal(scenario[id].speaker,"akane");
    assert.equal(scenario[id].expression,expression);
  }
  assert.deepEqual(scenario.work_letters_06.chars.find(character=>character.id==="akane"),{id:"akane",expression:"awkward"});
  assert.equal(scenario.fight_07b.speaker,"akane");
  assert.deepEqual(scenario.fight_07b.expressionAtBurden,{minimum:12,expression:"angry"});
  assert.deepEqual(Object.entries(scenario).filter(([,node])=>node.speaker==="akane"&&
    (node.expression==="angry"||node.expressionAtBurden?.expression==="angry")).map(([id])=>id),["fight_07b"]);
});

test("血反吐ちゃんは普段の交流、自分の失敗談、年中組への励ましで表情を使い分ける",()=>{
  assert.equal(scenario.older_recess_03.speaker,"chigero");
  assert.equal(scenario.older_recess_03.expression,undefined);
  for(const [id,expression] of [["older_recess_16","happy"],["older_recess_23","awkward"],["older_free_23","confident"],["older_free_06","scolding"]]){
    assert.equal(scenario[id].speaker,"chigero",id);
    assert.equal(scenario[id].expression,expression,id);
  }
  const support=SCENES.decorate_choice.choices.find(choice=>choice.id==="support_chigero");
  assert.equal(support.check.support,"chigero");
  assert.equal(support.check.baseRate,.5);
});

test("としくんの相談、助言、励ましの表情が実際の進行に置かれる",()=>{
  assert.equal(scenario.older_free_07.next,"older_free_08");
  assert.equal(scenario.older_free_09.speaker,"player");
  assert.equal(scenario.older_free_10.next,"older_free_18");
  for(const [id,expression] of [["older_free_08","thinking"],["older_free_10","confident"],["older_free_22","kind"]]){
    assert.equal(scenario[id].speaker,"toshi",id);
    assert.equal(scenario[id].expression,expression,id);
  }
});

test("前田くんは普段の交流から余興まで場面に合った表情を使う",()=>{
  const examples={
    older_recess_04:"normal",older_recess_12:"laughing",older_free_02:"thinking",
    work_show_06:"surprised",older_maeda_result:"confident",c6_arrival_09:"happy"
  };
  for(const [id,expression] of Object.entries(examples)){
    assert.equal(scenario[id].speaker,"maeda",id);
    assert.equal(scenario[id].expression??"normal",expression,id);
  }
});

test("登園・職員室・教室・園庭・レストラン・体育館・夕暮れの背景を場面単位で選ぶ",()=>{
  const state=createState(1);
  const cases={
    tr_day1_morning:"kindergarten_exterior",start_intro_09:"staff_room",start_intro_12:"staff_room",
    start_class_01:"classroom_normal",older_recess_01:"kindergarten_exterior",
    tr_intro_hall:"hallway",c1_hall_questions_02:"hallway",older_recess_28:"hallway",
    older_free_01:"hallway",older_farewell_01:"hallway",work_belong_01:"classroom_normal",
    tr_kitchen:"classroom_normal",cake_01:"classroom_normal",
    work_letters_01:"classroom_normal",tr_restaurant:"restaurant_luxury",
    work_decor_morning_01:"kindergarten_exterior",work_decor_morning_09:"classroom_normal",
    work_match:"gymnasium",work_sports_end:"gymnasium",final_before_19:"kindergarten_exterior",
    smoking1_01:"smoking_area_sunset",ending_feedback:"smoking_area_sunset",letters_end:"smoking_area_sunset"
  };
  for(const [id,asset] of Object.entries(cases)){
    assert.equal(sceneBackdrop(scenario[id].bg,state).asset,asset,id);
  }
  assert.equal(sceneBackdrop("年長組教室",state).asset,"classroom_normal");
  assert.equal(scenario.steak_09.bgm,null);
  assert.equal(scenario.steak_09.next,"steak_pause");
});

test("保存した作業結果で飾り付けと照明を復元する",()=>{
  const state=createState(1);
  const location=scenario.work_decor_end.bg;
  const decorate={result:{done:1},jobs:[
    {id:"wall",count:4,target:8},{id:"hang",count:1,target:3},{id:"lights",count:3,target:3}
  ]};
  assert.equal(sceneBackdrop(location,state).asset,"classroom_normal");
  state.shifts={decorate};
  let view=sceneBackdrop(location,JSON.parse(JSON.stringify(state)));
  assert.deepEqual([view.asset,view.stars,view.garland,view.lights],["classroom_normal",2,true,"full"]);
  decorate.jobs[0].count=8;
  decorate.jobs[1].count=3;
  state.shifts.party={result:{},jobs:[{id:"lights",count:1,target:4}]};
  state.flags.starMount=true;
  view=sceneBackdrop(scenario.work_final_tidy.bg,JSON.parse(JSON.stringify(state)));
  assert.deepEqual([view.asset,view.stars,view.lights,view.giant],["classroom_christmas",0,"partial","mounted"]);
  state.flags.lightsWhite=true;
  assert.equal(sceneBackdrop(location,state).lights,"white");
});

test("やまけん園長の表情は初対面・工作の説明・見守りに対応する",()=>{
  assert.equal(scenario.start_intro_06.speaker,"yamaken");
  assert.equal(scenario.start_intro_06.expression??"normal","normal");
  assert.equal(scenario.work_craft_intro_01.expression,"thinking");
  assert.equal(scenario.c3_before_08.expression,"happy");
  assert.deepEqual(scenario.work_craft_intro_04.chars[0],{id:"yamaken",expression:"surprised"});
  assert.deepEqual(scenario.work_craft_intro_05.chars[0],{id:"yamaken",expression:"troubled"});
  assert.equal(scenario.work_craft_intro_05.next,"work_craft");
});

test("ブレーカー先生の表情はステーキの伝票、叱責、変装で切り替わる",()=>{
  assert.equal(scenario.steak_08.chars[1],"breaker");
  for(const [id,expression] of [
    ["steak_09","surprised"],["steak_react_03","troubled"],["steak_react_05","thinking"]
  ]){
    assert.deepEqual(scenario[id].chars[1],{id:"breaker",expression});
  }
  assert.equal(scenario.calpis_later.expression,"angry");
  assert.equal(scenario.start_class_08.expression,"troubled");
  assert.equal(scenario.santa_words_01.santaPose,"thinking");
});

test("たかお先生の表情は初対面、放課後の冗談、照明の調整に対応する",()=>{
  assert.equal(scenario.work_interlude_03.expression??"normal","normal");
  assert.equal(scenario.work_hats_reply.expression,"happy");
  assert.deepEqual(scenario.fight_led_hustler.chars[1],{id:"takao",expression:"surprised"});
  assert.equal(scenario.fight_led_takao.expression,"thinking");
  assert.deepEqual(scenario.fight_led_player.chars[1],{id:"takao",expression:"thinking"});
});

test("ももさんは工作とカルピス事件の前後で表情を切り替える",()=>{
  assert.equal(scenario.start_intro_05.expression,"happy");
  assert.deepEqual(scenario.work_craft_intro_04.chars.at(-1),{id:"momo",expression:"surprised"});
  assert.equal(scenario.calpis_cloth.expression,"surprised");
  assert.deepEqual(scenario.calpis_03.chars[0],{id:"momo",expression:"troubled"});
  assert.equal(scenario.work_party_intro_01.expression,"thinking");
  assert.equal(scenario.final_before_17.expression,"happy");
});

test("イベントCGは披露と発覚から最初の反応まで表示し、分岐前に閉じる",()=>{
  assert.equal(scenario.steak_08.eventCg,undefined);
  assert.equal(scenario.steak_08.bgm,"restaurant_dining");
  assert.equal(scenario.steak_09.eventCg,"steak_400000");
  assert.equal(scenario.steak_09.bgm,null);
  assert.equal(scenario.steak_09.se,"event_impact");
  assert.equal(scenario.steak_pause.eventCg,"steak_400000");
  assert.equal(scenario.steak_pause.se,undefined);
  assert.equal(scenario.steak_react_04.eventCg,undefined);
  assert.equal(scenario.steak_drama_reply.next,"steak_choice");
  assert.deepEqual(scenario.steak_choice.choices.map(choice=>choice.id),["steak_report","steak_hustler","steak_hide"]);
  assert.equal(scenario.calpis_01.eventCg,"spilled_calpis");
  assert.equal(scenario.calpis_02.eventCg,"spilled_calpis");
  assert.equal(scenario.calpis_cloth.eventCg,undefined);
  assert.equal(scenario.calpis_choice.eventCg,undefined);
  assert.equal(scenario.party_06.eventCg,"christmas_cake");
  assert.equal(scenario.party_06.se,"event_cake");
  assert.equal(scenario.party_07.eventCg,undefined);
});

test("ブレーカーのサンタ衣装はCGと選択をまたいで場面に合う表情を保つ",()=>{
  const poses={
    party_02:"happy",party_05:"surprised",party_akane_realization:"happy",
    party_photo_frames:"happy",party_06:"normal",party_07:"normal",party_tasting_pause:"surprised",
    party_08:"troubled",party_santa_worry:"troubled",fight_01:"troubled",
    work_final_response:"thinking",fight_santa_stands:"thinking",
    santa_words_01:"thinking",santa_words_07:"happy",
    nishida_02:"surprised",nishida_03:"troubled"
  };
  for(const [id,pose] of Object.entries(poses))assert.equal(scenario[id].santaPose,pose,id);
  assert.ok(scenario.party_02.chars.includes("yamaken_reindeer"));
  assert.ok(scenario.party_photo_frames.chars.includes("yamaken_reindeer"));
  assert.equal(scenario.nishida_01.speaker,"nishida_santa");
  assert.equal(scenario.ending_01.santaPose,undefined);
});

test("共通の表情管理は地の文とロードをまたぎ、明示的な通常表情と場面転換を区別する",()=>{
  let state=createState(42);
  const scene="1:工作中の教室";
  let cast=retainPortraitPoses(state,{speaker:"okuba",expression:"angry",chars:["okuba","volde"]},["okuba","volde"],scene);
  assert.equal(cast[0].expression,"angry");
  state=JSON.parse(JSON.stringify(state));
  cast=retainPortraitPoses(state,{speaker:"narrator",chars:["okuba","volde"]},["okuba","volde"],scene);
  assert.equal(cast[0].expression,"angry");
  cast=retainPortraitPoses(state,{speaker:"volde",expression:"mocking"},["okuba","volde"],scene);
  assert.deepEqual(cast.map(p=>p.expression),["angry","mocking"]);
  assert.deepEqual(retainPortraitPoses(state,{speaker:"narrator",chars:[]},[],scene),[]);
  assert.equal(retainPortraitPoses(state,{speaker:"narrator"},["okuba"],scene)[0].expression,"angry");
  assert.equal(retainPortraitPoses(state,{speaker:"okuba",expression:"normal"},["okuba"],scene)[0].expression,"normal");
  assert.equal(retainPortraitPoses(state,{},["volde"],"2:年中組教室")[0].expression,"normal");
});

test("追加会話は既存のゲーム進行、写真の伏線、ステーキの分岐へ正しくつながる",()=>{
  assert.equal(scenario.tr_sports.next,"sports_miso_01");
  assert.equal(scenario.sports_miso_08.next,"work_sports_intro_01");
  assert.equal(scenario.work_decor_morning_08.next,"nishida_led_01");
  assert.equal(scenario.work_craft.next,"nishida_craft_01");
  assert.equal(scenario.steak_bite_05.effects.flags.steakShared,true);
  assert.equal(scenario.steak_bite_callback_01.condition,"steakShared");
  assert.equal(scenario.nishida_receipt_bite_01.condition,"steakShared");
  assert.equal(scenario.work_sports_end.next,"sports_photo_01");
  assert.equal(scenario.party_frame_08.next,"party_06");
  assert.equal(scenario.party_06.eventCg,"christmas_cake");
});

test("トナカイ衣装の表情は登場、配布、ケーキ、喧嘩と終盤の反応に沿う",()=>{
  const poses={
    party_02:"happy",party_reindeer_03:"happy",party_frame_01:"happy",
    party_06:"normal",party_07:"normal",party_08:"surprised",party_santa_water:"surprised",
    fight_01:"troubled",fight_cake_crowd:"troubled",work_final_response:"thinking",
    fight_santa_stands:"thinking",santa_words_07:"thinking",
    nishida_02:"surprised",nishida_04:"troubled"
  };
  for(const [id,pose] of Object.entries(poses))assert.equal(scenario[id].reindeerPose,pose,id);
  assert.equal(scenario.party_frame_sports.condition,"sportsPhoto");
  assert.equal(scenario.sports_photo_02.effects.flags.sportsPhoto,true);
  assert.equal(scenario.ending_01.reindeerPose,undefined);
});

test("西田サンタは登場から正体発覚、抗議、沈黙まで衣装を維持する",()=>{
  const poses={
    nishida_santa_entrance:"cheerful",nishida_01:"cheerful",nishida_02:"surprised",
    nishida_02_reply:"angry",nishida_03:"angry",nishida_03_chorus:"troubled",
    nishida_03_silence:"troubled",nishida_04:"troubled"
  };
  for(const [id,pose] of Object.entries(poses))assert.equal(scenario[id].nishidaPose,pose,id);
  assert.equal(scenario.nishida_03.speaker,"volde");
  assert.equal(scenario.nishida_04.next,"chapter_final");
  for(const id of ["nishida_intro","nishida_led_01","nishida_door","ending_01"]){
    assert.equal(scenario[id].nishidaPose,undefined,id);
  }
});

test("木製写真立てのCGは配布後だけ表示し、衣装を保ったまま会話へ戻る",()=>{
  assert.equal(scenario.party_frame_01.eventCg,undefined);
  assert.equal(scenario.party_frame_01.next,"party_frame_02");
  const reveal=scenario.party_frame_02;
  assert.equal(reveal.eventCg,"wooden_photo_frame");
  assert.equal(reveal.se,"paper");
  assert.match(reveal.text,/虹と園児たちの絵/);
  const reaction=scenario[reveal.next];
  assert.equal(reaction.eventCg,undefined);
  assert.equal(reaction.santaPose,reveal.santaPose);
  assert.equal(reaction.reindeerPose,reveal.reindeerPose);
  assert.match(scenario.party_frame_05.text,/昨日と今日撮った写真も/);
  assert.equal(scenario.party_frame_sports.condition,"sportsPhoto");
  assert.equal(scenario.party_frame_08.next,"party_06");
});
