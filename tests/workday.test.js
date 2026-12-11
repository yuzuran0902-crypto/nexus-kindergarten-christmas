import test from "node:test";
import assert from "node:assert/strict";
import {createState, CHILDREN} from "../engine.js";
import {SCENES} from "../game-data.js";
import {buildScenario} from "../expanded-scenes.js";
import {contactFamilies,openShift,setJob,startShift,shiftOptions,advanceShift,openMatch,playMatch,handlePants} from "../workday.js";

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
  assert.equal(shift.left,4);
  assert.ok(shiftOptions(state,shift).some(option=>option.key==="reuse:obenjo:stars"));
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
  assert.equal(progress(party,"lights"),progress(shift,"lights"));
  assert.equal(setJob(party,"gift","owner","katana"),false);
  assert.equal(setJob(party,"kitchen","owner","ham"),false);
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
