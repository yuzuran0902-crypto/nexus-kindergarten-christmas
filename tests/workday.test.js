import test from "node:test";
import assert from "node:assert/strict";
import {createState, CHILDREN} from "../engine.js";
import {SCENES} from "../game-data.js";
import {buildScenario} from "../expanded-scenes.js";
import {contactFamilies,openShift,setJob,startShift,shiftOptions,advanceShift,openMatch,playMatch,handlePants,
  ROSTER,SHIFT,finalOptions,openFinalResponse,respondFinal,dialoguePages,staffConversation,matchField,matchPlayLabel,
  partyCheckOptions,completePartyCheck,partyReadyText} from "../workday.js";

const game=buildScenario(SCENES);
const progress=(shift,id)=>shift.jobs.find(job=>job.id===id).count;
function assign(shift,owners){
  for(const [id,child] of Object.entries(owners))assert.equal(setJob(shift,id,"owner",child),true);
}

test("新規ルートで同じ工作・飾り付けの対応選択肢に戻らない",()=>{
  const visited=new Set();
  function walk(id){
    if(visited.has(id))return;
    assert.ok(game[id],id);
    visited.add(id);
    const node=game[id];
    for(const target of node.choices?.flatMap(c=>c.check?[c.check.success,c.check.fail]:[c.next])??(node.next?[node.next]:[]))walk(target);
  }
  walk("chapter_1");
  for(const id of ["work_contacts","work_craft","work_decorate","work_match","work_party","work_opening_03","letters_end"])assert.ok(visited.has(id),id);
  for(const id of ["craft_choice","decorate_choice","sports_choice","cake_plan_ingredients_01","c5_after_10","c6_morning_12","c8_before_12"])assert.ok(!visited.has(id),id);
});

test("材料担当7人から選ぶ全21組を受理し、正解の組み合わせは一つ",()=>{
  const kids=CHILDREN.filter(id=>id!=="akane");
  let total=0,correct=0;
  for(const [index,a] of kids.entries())for(const b of kids.slice(index+1)){
    const state=createState(42);
    assert.ok(contactFamilies(state,[a,b]));
    assert.equal(state.progress,0);
    assert.deepEqual(state.flags.contacted,[a,b]);
    assert.equal(state.flags.contactCorrect,[a,b].includes("obenjo")&&[a,b].includes("volde"));
    total++;correct+=Number(state.flags.contactCorrect);
  }
  assert.equal(total,21);
  assert.equal(correct,1);
  assert.equal(contactFamilies(createState(42),["akane","ham"]),false);
});

test("巨大な星を舞台に回すと星係が再開し、同じ時間に箱運びも進行する",()=>{
  const state=createState(2);
  const shift=openShift(state,"craft");
  assign(shift,{stars:"obenjo",rings:"hustler",stage:"volde",boxes:"okuba"});
  assert.equal(setJob(shift,"boxes","helper","obenjo"),false);
  assert.ok(startShift(state,shift));
  assert.equal(shift.left,5);
  assert.ok(shiftOptions(state,shift).some(option=>option.key==="reuse:obenjo:stars"));
  assert.ok(shift.log.some(line=>line.speaker==="obenjo"&&line.expression==="confident"&&line.text.includes("八個分")));
  const before=progress(shift,"boxes");
  assert.ok(advanceShift(state,shift,"reuse:obenjo:stars"));
  assert.equal(progress(shift,"stage"),1);
  assert.ok(progress(shift,"stars")>0);
  assert.ok(progress(shift,"boxes")>before);
  assert.ok(!shiftOptions(state,shift).some(option=>option.key.includes("obenjo:stars")));
  assert.ok(shiftOptions(state,shift).some(option=>option.key==="fix:hustler:rings"));
});

test("実際に担当したおべんじょちゃんとカタナちゃんに固有確率を適用する",()=>{
  let obenjo=0,katana=0;
  const samples=1200;
  for(let seed=0;seed<samples;seed++){
    const state=createState(seed),shift=openShift(state,"craft");
    assign(shift,{stars:"obenjo",rings:"katana",stage:"volde",boxes:"ham"});
    startShift(state,shift);
    obenjo+=Number(Boolean(shift.issues["obenjo:stars"]));
    katana+=Number(Boolean(shift.issues["katana:rings"]));
  }
  assert.ok(Math.abs( obenjo/samples-2/3)<.04);
  assert.ok(Math.abs(katana/samples-1/2)<.04);
});

test("途中セーブから同じ手で同じ進捗になり、翌日は完成数をそのまま受け取る",()=>{
  const state=createState(42);
  const shift=openShift(state,"craft");
  assign(shift,{stars:"okuba",rings:"hustler",stage:"volde",boxes:"ham"});
  startShift(state,shift);
  const saved=JSON.parse(JSON.stringify(state));
  const resumed=openShift(saved,"craft");
  assert.deepEqual(resumed,shift);
  assert.ok(advanceShift(state,shift,"fix:okuba:stars"));
  assert.ok(advanceShift(saved,resumed,"fix:okuba:stars"));
  assert.deepEqual(resumed,shift);
  while(shift.phase==="work")advanceShift(state,shift,"wait");
  const decorate=openShift(state,"decorate");
  assert.equal(decorate.available,progress(shift,"stars"));
  assert.equal(decorate.rings,progress(shift,"rings"));
  assert.equal(setJob(decorate,"lights","owner","okuba"),false);
  assert.ok(shift.result.handoff.includes("輪飾り"));
  const finalProgress=state.progress;
  assert.equal(advanceShift(state,shift,"wait"),false);
  assert.equal(state.progress,finalProgress);
});

test("飾りが不足しても輪飾りで補うと星の個数を上書きしない。年長組の補正とLEDの進捗も持ち越す",()=>{
  const state=createState(42),shift=openShift(state,"decorate");
  shift.available=2;
  shift.rings=2;
  assign(shift,{wall:"katana",hang:"ham"});
  startShift(state,shift);
  assert.ok(advanceShift(state,shift,"layout"));
  assert.equal(shift.available,2);
  assert.ok(advanceShift(state,shift,"senior:toshi:wall"));
  assert.equal(shift.rolls["senior:wall"].adjustedRate,.85);
  assert.equal(state.flags.seniorToshi,true);
  while(shift.phase==="work")advanceShift(state,shift,"wait");
  const party=openShift(state,"party");
  assert.equal(progress(party,"lights"),progress(shift,"lights")===3?4:progress(shift,"lights"));
  assert.equal(setJob(party,"gift","owner","katana"),false);
  assert.equal(setJob(party,"kitchen","owner","ham"),false);
});

test("名簿で分かる得意分野を使うと輪飾りの停止を避けられ、ティーバーは話しながら自分の作業を進める",()=>{
  assert.deepEqual(Object.keys(ROSTER),CHILDREN);
  const state=createState(2),shift=openShift(state,"craft");
  assign(shift,{stars:"katana",rings:"teaver",stage:"volde",boxes:"ham"});
  startShift(state,shift);
  assert.ok(shift.log.some(line=>line.speaker==="teaver"&&line.text.includes("靴下")));
  assert.ok(progress(shift,"rings")>0);
  const other=createState(2),bored=openShift(other,"craft");
  assign(bored,{stars:"katana",rings:"hustler",stage:"volde",boxes:"ham"});
  startShift(other,bored);
  assert.equal(progress(bored,"rings"),0);
});

test("並べた順番と相性で冷笑や激怒が発生し、負担を分けると最後の状況が変化する",()=>{
  const state=createState(2),shift=openShift(state,"craft");
  assign(shift,{stars:"okuba",rings:"teaver",stage:"volde",boxes:"ham"});
  setJob(shift,"stars","helper","obenjo");
  setJob(shift,"boxes","helper","akane");
  startShift(state,shift);
  assert.ok(shift.log.some(line=>line.text.includes("頼んだ数と違う")));
  advanceShift(state,shift,"wait");
  assert.ok(shift.log.some(line=>line.text.includes("失敗〜")));
  while(shift.phase==="work")advanceShift(state,shift,"wait");
  assert.ok(shift.incidents.includes("奥歯くんが激怒。"));
  assert.ok(state.burden.ham>=14&&state.burden.akane>=12);
  const final=openFinalResponse(state);
  assert.ok(final.ham&&final.akane);
  const old=state.burden.ham;
  assert.ok(respondFinal(state,final,"ham"));
  assert.ok(state.burden.ham<old);
  assert.equal(respondFinal(state,final,"ham"),false);
});

test("巨大な星を選んだ場合だけ翌日の加工と本番の発光へつながる",()=>{
  const state=createState(2),craft=openShift(state,"craft");
  assign(craft,{stars:"obenjo",rings:"hustler",stage:"volde",boxes:"okuba"});
  startShift(state,craft);
  advanceShift(state,craft,"reuse:obenjo:stars");
  while(craft.phase==="work")advanceShift(state,craft,"wait");
  const decor=openShift(state,"decorate");
  assign(decor,{wall:"volde",hang:"ham"});
  startShift(state,decor);
  assert.ok(decor.log.some(line=>line.text.includes("舞台袖につかえた")));
  assert.ok(advanceShift(state,decor,"star:led"));
  assert.ok(decor.log.some(line=>line.speaker==="takao"));
  while(decor.phase==="work")advanceShift(state,decor,"wait");
  const party=openShift(state,"party");
  assert.ok(progress(party,"lights")<4);
  startShift(state,party);
  const alternate=JSON.parse(JSON.stringify(state));
  const skipped=openShift(alternate,"party");
  while(skipped.phase==="work")advanceShift(alternate,skipped,"wait");
  assert.equal(alternate.flags.starFinished,false);
  advanceShift(state,party,"assist:lights");
  while(party.phase==="work")advanceShift(state,party,"wait");
  assert.equal(state.flags.starFinished,true);
  assert.equal(game.work_star_flash.condition,"starMount");
});

test("最後の対応は表示される全経路で三手で終わり、途中ロードでも選択と評価が残る",()=>{
  let paths=0;
  function walk(state){
    const round=openFinalResponse(state);
    if(!round.left){
      assert.equal(state.records.length,3);
      assert.match(round.log.at(-1).text,/サンタさんが椅子から立ち上がった/);
      paths++;
      return;
    }
    assert.ok(finalOptions(round).length>0);
    for(const [choice] of finalOptions(round)){
      const saved=JSON.parse(JSON.stringify(state));
      const resumed=openFinalResponse(saved);
      assert.deepEqual(resumed,round);
      assert.ok(respondFinal(saved,resumed,choice));
      walk(saved);
    }
  }
  walk(createState(8));
  assert.ok(paths>60);
  const state=createState(8),round=openFinalResponse(state);
  assert.ok(respondFinal(state,round,"okuba"));
  assert.equal(finalOptions(round).find(([id])=>id==="volde")[1],"ぼるでちゃんにも話を聞く");
  assert.equal(game.work_final_response.next,"fight_santa_stands");
});

test("ページ分割は意味のある区切りで二つの句読点に収め、作者指定の強調表記を保つ",()=>{
  assert.deepEqual(dialoguePages("ここ、棚だよ。そこは、机。覚えといて。"),["ここ、棚だよ。","そこは、机。","覚えといて。"]);
  assert.deepEqual(dialoguePages("ハムです。箱、ここ置いとくね。"),["ハムです。","箱、ここ置いとくね。"]);
  assert.deepEqual(dialoguePages("冷えるまで、扉は開けないでよ。"),["冷えるまで、扉は開けないでよ。"]);
  assert.deepEqual(dialoguePages("「赤、赤、赤！」って言ってた。次は白。"),["「赤、赤、赤！」って言ってた。","次は白。"]);
  assert.deepEqual(dialoguePages("浸透圧もわかんないわけ！？！？"),["浸透圧もわかんないわけ！？！？"]);
  assert.ok(staffConversation(createState(4)).every(line=>["breaker","takao"].includes(line.speaker)));
});

test("同じ園児への指示でもコートの状況によって作業成功率が変わる",()=>{
  const pressure=createState(42),open=createState(42);
  const a=openMatch(pressure),b=openMatch(open);
  a.phase=b.phase="play";
  b.turn=1;
  assert.notEqual(matchField(a).label,matchField(b).label);
  assert.notEqual(matchPlayLabel(a,"teaver"),matchPlayLabel(b,"teaver"));
  assert.ok(playMatch(pressure,a,"teaver"));
  assert.ok(playMatch(open,b,"teaver"));
  assert.ok(b.rolls["kick:1"].baseRate>a.rolls["kick:0"].baseRate);
  assert.ok(open.records[0].awarded["観察力"]>pressure.records[0].awarded["観察力"]);
});

test("ぼるでちゃんの褒め言葉は折り目を直さず、園長に預けると完成数は増えない",()=>{
  const state=createState(2),shift=openShift(state,"craft");
  assign(shift,{stars:"okuba",rings:"teaver",stage:"volde",boxes:"ham"});
  startShift(state,shift);
  assert.ok(shiftOptions(state,shift).some(o=>o.key==="praise:okuba:stars"));
  const previous=state.problem.okuba;
  assert.ok(advanceShift(state,shift,"praise:okuba:stars"));
  assert.ok(state.problem.okuba>previous);
  assert.ok(shift.issues["okuba:stars"]);
  assert.ok(!shiftOptions(state,shift).some(o=>o.key==="praise:okuba:stars"));
  while(shift.left>2)advanceShift(state,shift,"wait");
  assert.ok(advanceShift(state,shift,"handoff:okuba:stars"));
  assert.equal(progress(shift,"stars"),0);
  assert.equal(state.flags.yamakenStars,true);
  while(shift.phase==="work")advanceShift(state,shift,"wait");
  assert.ok(shift.result.handoff.includes("窓の星"));
});

test("巨大な星を型に使うと舞台の巨大な星の連鎖は起こらず、入口の作業が先に進む",()=>{
  const state=createState(2),shift=openShift(state,"craft");
  assign(shift,{stars:"obenjo",rings:"teaver",stage:"volde",boxes:"ham"});
  startShift(state,shift);
  assert.ok(advanceShift(state,shift,"stencil:obenjo:stars"));
  assert.ok(progress(shift,"stars")>=2);
  assert.equal(state.flags.starStencil,true);
  assert.equal(state.flags.starReuse,undefined);
  while(shift.phase==="work")advanceShift(state,shift,"wait");
  const decorative=openShift(state,"decorate");
  assert.equal(progress(decorative,"wall"),1);
  assign(decorative,{wall:"okuba",hang:"ham"});
  startShift(state,decorative);
  assert.ok(!shiftOptions(state,decorative).some(o=>o.key==="star:led"));
});

test("白一色を選ぶと点灯確認を切り上げ、出し物に時間を回す",()=>{
  const state=createState(2);
  state.flags.starMount=true;
  const shift=openShift(state,"party");
  assign(shift,{show:"katana"});
  startShift(state,shift);
  while(shift.left>2)advanceShift(state,shift,"wait");
  assert.equal(shift.left,2);
  const initial=progress(shift,"show");
  assert.ok(advanceShift(state,shift,"cut:lights"));
  assert.equal(state.flags.lightsWhite,true);
  assert.equal(progress(shift,"lights"),0);
  assert.ok(progress(shift,"show")>initial);
  assert.ok(!shiftOptions(state,shift).some(o=>o.key==="assist:lights"));
});

test("作業時間の変更は旧版の途中セーブにも一度だけ足され、完了済みの結果は開き直さない",()=>{
  const state=createState(2);
  const craft=openShift(state,"craft");
  assert.equal(craft.left,6);
  assert.equal(openShift(state,"decorate").left,6);
  assert.equal(craft.left*SHIFT.craft.stepMinutes,60);
  assert.equal(openShift(state,"decorate").left*SHIFT.decorate.stepMinutes,60);
  assert.equal(openShift(state,"party").left,4);
  assert.equal(openShift(state,"party").left*SHIFT.party.stepMinutes,40);
  delete craft.turnLimit;
  Object.assign(craft,{turn:3,left:2,phase:"work"});
  assert.equal(openShift(state,"craft").left,3);
  assert.equal(openShift(state,"craft").left,3);
  Object.assign(craft,{turn:5,left:0,phase:"result"});
  assert.equal(openShift(state,"craft").left,0);
});

test("紙のバラを先に頼むと反発が出る。順序を変えると片付けでバラを回収する",()=>{
  const bad=createState(2),heated=openFinalResponse(bad);
  respondFinal(bad,heated,"volde");
  assert.equal(heated.heat,4);
  assert.ok(heated.log.some(entry=>entry.speaker==="okuba"));
  const good=createState(2),cool=openFinalResponse(good);
  respondFinal(good,cool,"okuba");
  respondFinal(good,cool,"volde");
  assert.equal(cool.heat,1);
  assert.equal(good.flags.finalRose,true);
  assert.equal(game.work_makeup_rose.condition,"finalRose");
});

test("奥歯くんとぼるでちゃんを組ませると、係や担当・補助の順に関係なく言い合いが起きる",()=>{
  const plans={
    craft:{stars:"katana",rings:"teaver",stage:"obenjo",boxes:"ham"},
    decorate:{wall:"akane",hang:"ham"},
    party:{show:"teaver"}
  };
  for(const [id,jobIds] of Object.entries({craft:["stars","rings","stage","boxes"],decorate:["wall","hang"]})){
    for(const jobId of jobIds)for(const lead of id==="party"?["okuba"]:["okuba","volde"]){
      const state=createState(42),shift=openShift(state,id);
      assign(shift,id==="party"?plans.party:{...plans[id],[jobId]:lead});
      assert.ok(setJob(shift,jobId,"helper",lead==="okuba"?"volde":"okuba"));
      assert.ok(startShift(state,shift));
      if(id==="party")assert.ok(advanceShift(state,shift,"wait"));
      assert.ok(shift.log.some(line=>line.speaker==="volde"&&line.expression==="mocking"&&/〜|信号/.test(line.text)),jobId);
      assert.ok(shift.log.some(line=>line.speaker==="okuba"),jobId);
      assert.equal(shift.issues["volde:"+jobId].id,"volde");
      assert.ok(state.problem.okuba>28);
      const angryState=JSON.parse(JSON.stringify(state)),angryShift=openShift(angryState,id);
      angryState.problem.okuba=69;
      assert.ok(advanceShift(angryState,angryShift,"wait"));
      const lines=angryShift.log.filter(line=>line.anger);
      assert.deepEqual(lines.map(line=>line.speaker),["okuba"]);
      assert.equal(lines[0].expression,"angry");
      assert.match(lines[0].text,{stars:/星/,rings:/指輪/,stage:/紙/,boxes:/底/,wall:/信号/,hang:/引っ越し/}[jobId]);
      assert.doesNotMatch(lines[0].text,/数えてないで/);
      if(angryShift.phase==="work"){
        assert.ok(advanceShift(angryState,angryShift,"wait"));
        assert.ok(!angryShift.log.some(line=>line.anger));
      }
      const saved=JSON.parse(JSON.stringify(state)),resumed=openShift(saved,id);
      assert.ok(advanceShift(saved,resumed,"fix:volde:"+jobId));
      assert.ok(!resumed.issues["volde:"+jobId]);
    }
  }
});

test("ズボン事件は試合中に一度だけ起き、取った対応が着替えのタイミングを変える",()=>{
  for(const action of ["teacher","akane","after"]){
    const state=createState(42),match=openMatch(state);
    match.phase="play";
    assert.ok(playMatch(state,match,"teaver"));
    assert.ok(playMatch(state,match,"katana"));
    assert.equal(match.phase,"pants");
    assert.equal(match.log.filter(line=>line.se==="burst").length,1);
    assert.ok(handlePants(state,match,action));
    assert.equal(match.changed,action!=="after");
    if(action==="after")assert.equal(playMatch(state,match,"ham"),false);
    assert.ok(playMatch(state,match,"okuba"));
    assert.ok(playMatch(state,match,"teaver"));
    assert.equal(match.phase,"result");
    assert.equal(match.log.some(line=>line.text.includes("試合後")),action==="after");
    assert.equal(Boolean(state.flags.akaneWork),action==="akane");
  }
});

test("工作の七組に固有の掛け合いがあり、保存しても同じ係では繰り返さない",()=>{
  const cases=[
    ["stage","okuba","obenjo","切れ端"],
    ["rings","okuba","katana","押さえてて"],
    ["stage","obenjo","volde","その色"],
    ["rings","katana","volde","どこまで"],
    ["rings","teaver","volde","寝たふり"],
    ["stage","hustler","obenjo","紙がもうない"],
    ["boxes","ham","akane","箱の名前"]
  ];
  for(const [job,lead,helper,text] of cases){
    let seen=false;
    for(let seed=1;seed<50&&!seen;seed++){
      const state=createState(seed),shift=openShift(state,"craft");
      const owners=CHILDREN.filter(child=>child!==lead&&child!==helper);
      for(const task of shift.jobs)setJob(shift,task.id,"owner",task.id===job?lead:owners.shift());
      assert.ok(setJob(shift,job,"helper",helper));
      assert.ok(startShift(state,shift));
      for(let turn=0;turn<6;turn++){
        if(shift.log.some(line=>line.text.includes(text))){
          const saved=JSON.parse(JSON.stringify(state)),resumed=openShift(saved,"craft");
          if(resumed.phase==="work"){
            advanceShift(saved,resumed,"wait");
            assert.ok(!resumed.log.some(line=>line.text.includes(text)));
          }
          seen=true;
          break;
        }
        if(shift.phase!=="work")break;
        const issue=Object.keys(shift.issues).find(id=>id.endsWith(":"+job));
        advanceShift(state,shift,issue?"fix:"+issue:"wait");
      }
    }
    assert.ok(seen,lead+"/"+helper);
  }
});

test("準備が遅れても開演へ進める。先生へ預けた作業は完了扱いにしない",()=>{
  const state=createState(4),shift=openShift(state,"party");
  assert.ok(startShift(state,shift));
  assert.equal(shift.left,4);
  assert.ok(advanceShift(state,shift,"delegate:gift"));
  while(shift.phase==="work")advanceShift(state,shift,"wait");
  assert.ok(shift.result.handoff.includes("プレゼント台と客席を準備"));
  assert.notEqual(progress(shift,"gift"),3);
  assert.equal(state.flags.starFinished,undefined);
});

test("第8章だけ、準備が進むと開演前の仕上げを選べて会話に反映される",()=>{
  const state=createState(4),shift=openShift(state,"party");
  assert.deepEqual(partyCheckOptions(shift),[]);
  startShift(state,shift);
  assert.deepEqual(partyCheckOptions(shift),[]);
  shift.jobs.find(job=>job.id==="show").count=3;
  assert.deepEqual(partyCheckOptions(shift).map(({id})=>id),["aisle","cue"]);
  const left=shift.left;
  assert.ok(completePartyCheck(state,shift,"cue"));
  assert.equal(shift.left,left-1);
  assert.equal(shift.log[0].speaker,"teaver");
  assert.equal(completePartyCheck(state,shift,"cue"),false);
  const saved=JSON.parse(JSON.stringify(state));
  const restored=openShift(saved,"party");
  assert.match(partyReadyText(restored,game.work_party_ready.text),/片手を上げ/);
  assert.deepEqual(partyCheckOptions(openShift(saved,"craft")),[]);
});

test("完了後の余り時間を使う仕上げは2回まで。進捗と評価は二重加算しない",()=>{
  const state=createState(4),shift=openShift(state,"party");
  shift.jobs.forEach(job=>{job.count=job.target;});
  startShift(state,shift);
  advanceShift(state,shift,"wait");
  assert.equal(shift.phase,"result");
  const {progress,records}=state;
  const left=shift.left;
  assert.ok(completePartyCheck(state,shift,"aisle"));
  assert.ok(completePartyCheck(state,shift,"gifts"));
  assert.equal(shift.left,left-2);
  assert.deepEqual(partyCheckOptions(shift),[]);
  assert.match(partyReadyText(shift,game.work_party_ready.text),/通路.*目印.*拍手/);
  assert.equal(state.progress,progress);
  assert.equal(state.records.length,records.length);
  assert.equal(game.work_party_ready.next,"chapter_9");
});

test("得意なパスとズボンの事件の表情が保存され、再読み込み後も同じ表情になる",()=>{
  const state=createState(42),match=openMatch(state);
  match.phase="play";
  match.rolls["kick:0"]={success:true,specificSuccess:true};
  assert.ok(playMatch(state,match,"teaver"));
  assert.deepEqual(match.log[0].portrait,{id:"teaver",expression:"confident"});
  assert.ok(playMatch(state,match,"ham"));
  const saved=JSON.parse(JSON.stringify(state)),resumed=openMatch(saved);
  assert.equal(resumed.phase,"pants");
  assert.deepEqual(resumed.log.find(line=>line.se==="burst").portrait,{id:"teaver",expression:"surprised"});
});

test("カタナちゃんのサッカーの表情は指示判定とプレー結果を反映する",()=>{
  for(const [specificSuccess,success,expression] of [[false,false,"confused"],[true,true,"happy"],[true,false,"normal"]]){
    const state=createState(42),match=openMatch(state);
    match.phase="play";
    match.rolls["kick:0"]={success,specificSuccess};
    assert.ok(playMatch(state,match,"katana"));
    const first=match.log[0];
    assert.equal(first.portrait?.id??first.speaker,"katana");
    assert.equal(first.portrait?.expression??first.expression,expression);
  }
});

test("としくんが褒めたときだけ、ぼるでちゃんはうれしそうに照れる",()=>{
  for(const success of [true,false]){
    const state=createState(42),shift=openShift(state,"decorate");
    shift.available=2;
    assign(shift,{wall:"volde",hang:"ham"});
    assert.ok(startShift(state,shift));
    shift.rolls["senior:wall"]={success,specificSuccess:true,adjustedRate:.85};
    assert.ok(advanceShift(state,shift,"senior:toshi:wall"));
    assert.ok(shift.log.some(line=>line.speaker==="volde"&&line.expression==="happy"));
    assert.equal(shift.log.some(line=>line.speaker==="volde"&&line.expression==="embarrassed"),success);
  }
});

test("LEDが完成したときだけ、たかお先生との成功とハスラーくんの喜びが表示される",()=>{
  const state=createState(42),shift=openShift(state,"decorate");
  assign(shift,{wall:"teaver",hang:"ham"});
  assert.ok(startShift(state,shift));
  assert.ok(!shift.log.some(line=>line.speaker==="hustler"&&line.expression==="happy"));
  assert.ok(advanceShift(state,shift,"assist:lights"));
  assert.ok(shift.log.some(line=>line.speaker==="takao"&&line.text.includes("ぼくらの照明")));
  assert.ok(shift.log.some(line=>line.speaker==="hustler"&&line.expression==="happy"));
  assert.equal(progress(shift,"lights"),3);
});

test("あかねくんの試合終了時の喜び顔は勝利時に表示される",()=>{
  for(const goals of [0,2]){
    const state=createState(42),match=openMatch(state);
    Object.assign(match,{phase:"play",turn:3,pants:"teacher",changed:true,score:[goals,1]});
    match.rolls["kick:3"]={success:false,specificSuccess:true};
    match.rolls["counter:3"]={success:false,specificSuccess:true};
    assert.ok(playMatch(state,match,"teaver"));
    assert.equal(match.log.some(line=>line.speaker==="akane"&&line.expression==="happy"),goals===2);
  }
});

test("血反吐ちゃんは状況確認と仲裁で表情を変え、支援の基本成功率を40ポイント上げる",()=>{
  for(const arguing of [false,true]){
    const state=createState(42),shift=openShift(state,"decorate");
    shift.available=2;
    assign(shift,{wall:"okuba",hang:"ham"});
    if(arguing)assert.ok(setJob(shift,"wall","helper","volde"));
    assert.ok(startShift(state,shift));
    assert.ok(advanceShift(state,shift,"senior:chigero:wall"));
    assert.equal(shift.log.find(line=>line.speaker==="chigero").expression,arguing?"scolding":"thinking");
    assert.equal(shift.rolls["senior:wall"].adjustedRate,.85);
  }
});

test("としくんの表情は支援の結果に応じて変わり、基本成功率の補正は従来どおり",()=>{
  for(const success of [true,false]){
    const state=createState(42),shift=openShift(state,"decorate");
    shift.available=2;
    assign(shift,{wall:"okuba",hang:"ham"});
    assert.ok(startShift(state,shift));
    shift.rolls["senior:wall"]={success,specificSuccess:true,adjustedRate:.85};
    assert.ok(advanceShift(state,shift,"senior:toshi:wall"));
    assert.ok(shift.log.some(line=>line.speaker==="toshi"&&line.expression==="confident"));
    assert.equal(shift.log.find(line=>line.portrait?.id==="toshi").portrait.expression,success?"happy":"surprised");
    assert.equal(shift.rolls["senior:wall"].adjustedRate,.85);
  }
});

test("前田くんは客席を確認し、支援結果に応じて表情を変える",()=>{
  for(const success of [true,false]){
    const state=createState(42),shift=openShift(state,"decorate");
    shift.available=2;
    assign(shift,{wall:"okuba",hang:"ham"});
    assert.ok(startShift(state,shift));
    shift.rolls["senior:wall"]={success,specificSuccess:true,adjustedRate:.85};
    assert.ok(advanceShift(state,shift,"senior:maeda:wall"));
    assert.equal(shift.log.find(line=>line.speaker==="maeda").expression,"thinking");
    assert.equal(shift.log.find(line=>line.portrait?.id==="maeda").portrait.expression,success?"happy":"surprised");
  }
});
