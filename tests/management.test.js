import test from "node:test";
import assert from "node:assert/strict";
import {CHILDREN,createState} from "../engine.js";
import {ROUNDS} from "../management-data.js";
import {SCENES} from "../game-data.js";
import {buildScenario} from "../expanded-scenes.js";
import {
  beginManagement,advanceManagement,takeManagementAction,managementActions,
  assignManagementChild,finishManagement,managementObservation
} from "../management.js";
import {managementHTML} from "../management-ui.js";

const activate=(state,id)=>{
  const round=beginManagement(state,id);
  assert.equal(round.phase,"observe");
  advanceManagement(round);
  return round;
};
const allocate=(round,pairs)=>{
  advanceManagement(round);
  for(const [i,[lead,help]] of pairs.entries()){
    assert.equal(assignManagementChild(round,i,"lead",lead),true);
    if(help)assert.equal(assignManagementChild(round,i,"help",help),true);
  }
};

test("四つの運営パートから既存の選択とイベントに戻る",()=>{
  const nodes=buildScenario(SCENES);
  for(const [entry,round,exit] of [
    ["craft_04","craft","craft_choice"],
    ["c6_breaker_absence_05","decorate","decorate_01"],
    ["c7_before_13","sports","sports_01"],
    ["c8_before_15","party","cake_01"]
  ]){
    assert.deepEqual(nodes[nodes[entry].next],{type:"management",round,next:exit});
    assert.deepEqual(Object.keys(ROUNDS[round].people),CHILDREN);
  }
});

test("行動は三回、同じ行動は再使用できず、対応が他児にも波及する",()=>{
  const state=createState(42),round=activate(state,"craft");
  const akane=state.burden.akane;
  takeManagementAction(state,round,"teaver","broadcast");
  assert.ok(state.burden.akane<akane);
  assert.equal(takeManagementAction(state,round,"teaver","broadcast"),null);
  assert.equal(round.remaining,2);
  takeManagementAction(state,round,"ham","relieve");
  takeManagementAction(state,round,"okuba","listen");
  assert.equal(round.remaining,0);
  assert.equal(takeManagementAction(state,round,"hustler","design"),null);
  assert.equal(state.records.length,3);
  assert.equal(state.maxEvaluation["忍耐力"],0,"選択に無関係な項目まで評価を下げない");
});

test("周囲の煽りで奥歯の機嫌が悪化し、激怒は一度だけ起きる",()=>{
  const state=createState(42),round=activate(state,"craft");
  assert.equal(takeManagementAction(state,round,"volde","banter").anger,true);
  assert.equal(takeManagementAction(state,round,"okuba","scold").anger,false);
  assert.equal(round.log.filter(item=>item.anger).length,1);
  assert.equal(managementObservation(state,round,"okuba").expression.id,"angry");
});

test("固有確率の判定を保持し、失敗を見てからカタナをフォローできる",()=>{
  const seeds=2400;
  let missesKatana=0,missesObenjo=0;
  for(let seed=0;seed<seeds;seed++){
    const state=createState(seed),round=activate(state,"craft");
    takeManagementAction(state,round,"katana","show");
    takeManagementAction(state,round,"obenjo","instruct");
    if(!round.guidance.katana.specificSuccess){
      missesKatana++;
      assert.ok(managementActions(round,"katana").some(action=>action.key==="repair"));
      takeManagementAction(state,round,"katana","repair");
      assert.deepEqual(round.guidance.katana,{specificSuccess:false,repaired:true});
    }
    if(!round.guidance.obenjo.specificSuccess)missesObenjo++;
  }
  assert.ok(Math.abs(missesKatana/seeds-.5)<.04);
  assert.ok(Math.abs(missesObenjo/seeds-2/3)<.04);
});

test("年長組は一人一回で、基本成功率のみに40ポイント加える",()=>{
  const state=createState(7),round=activate(state,"decorate");
  takeManagementAction(state,round,"katana","toshi");
  assert.ok(!managementActions(round,"okuba").some(action=>action.senior));
  allocate(round,[["katana","obenjo"],["hustler","volde"],["ham","teaver"]]);
  assert.equal(assignManagementChild(round,1,"help","katana"),false);
  const first=finishManagement(state,round).tasks[0].result;
  assert.equal(first.support,"toshi");
  assert.equal(first.specific,"katana");
  assert.equal(first.adjustedRate,Math.min(1,Math.round((first.baseRate+.4)*100)/100));
  assert.equal(first.specificSuccess,first.specificRoll<.5);
});

test("同じ種でも手当てと役割次第で成績が変わり、休んだ子の負担は軽くなる",()=>{
  const good=createState(42),g=activate(good,"craft");
  for(const [id,key] of [["okuba","listen"],["ham","relieve"],["akane","share"]])takeManagementAction(good,g,id,key);
  allocate(g,[["okuba","katana"],["obenjo","volde"],["ham","akane"]]);
  const goodResult=finishManagement(good,g);
  const poor=createState(42),p=activate(poor,"craft");
  for(const [id,key] of [["okuba","scold"],["ham","load"],["akane","delegate"]])takeManagementAction(poor,p,id,key);
  allocate(p,[["obenjo","ham"],["hustler","okuba"],["katana","volde"]]);
  const poorResult=finishManagement(poor,p);
  assert.equal(goodResult.done,3);
  assert.ok(goodResult.done>poorResult.done);
  assert.ok(good.burden.ham<poor.burden.ham);
  assert.ok(poorResult.resting.includes("akane"));
  assert.ok(poor.burden.akane<31);
});

test("途中セーブを復元しても結果や評価が二重に変化しない",()=>{
  const state=createState(42),round=activate(state,"party");
  const legacyRng=state.rngState;
  takeManagementAction(state,round,"akane","share");
  allocate(round,[["okuba","ham"],["hustler","teaver"],["akane","obenjo"]]);
  const restored=JSON.parse(JSON.stringify(state)),r=beginManagement(restored,"party");
  assert.deepEqual(r,round);
  assert.deepEqual(finishManagement(restored,r),finishManagement(state,round));
  const savedResult=JSON.stringify(restored);
  assert.deepEqual(finishManagement(restored,r),round.outcome);
  assert.equal(JSON.stringify(restored),savedResult);
  assert.equal(restored.rngState,legacyRng);
  assert.ok(!managementHTML(restored,r,{characters:{}}).includes(String(restored.burden.ham)+"点"));
});
