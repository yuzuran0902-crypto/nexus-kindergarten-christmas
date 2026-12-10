import test from "node:test";
import assert from "node:assert/strict";
import {CHILDREN,createState} from "../engine.js";
import {ROUNDS} from "../management-data.js";
import {SCENES} from "../game-data.js";
import {buildScenario} from "../expanded-scenes.js";
import {
  beginManagement,advanceManagement,takeManagementAction,managementActions,
  assignManagementChild,finishManagement,managementObservation,managementPreview,managementStoryBeat
} from "../management.js";
import {managementHTML,wireManagement} from "../management-ui.js";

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
    ["craft_assign","craft","craft_choice"],
    ["decorate_tension_08","decorate","decorate_choice"],
    ["sports_assign_03","sports","sports_01"],
    ["party_assign_03","party","cake_01"]
  ]){
    const management=nodes[nodes[entry].next];
    assert.equal(management.type,"management");
    assert.equal(management.round,round);
    let next=management.next;
    for(const index of ROUNDS[round].tasks.keys()){
      for(const kind of ["work","conflict","retort","outcome"]){
        const node=nodes[next];
        assert.deepEqual(node.managementBeat,{round,index,kind});
        next=node.next;
      }
    }
    assert.equal(next,exit);
    assert.deepEqual(Object.keys(ROUNDS[round].people),CHILDREN);
  }
  assert.equal(nodes.c6_breaker_absence_05.next,"decorate_01");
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

test("揉めた二人を同じ係にすると注意が出て、作業中の台詞にも反映される",()=>{
  const state=createState(42),round=activate(state,"craft");
  allocate(round,[["okuba","obenjo"],["volde","katana"],["ham","akane"]]);
  assert.match(managementPreview(state,round,0),/また手が止まりそう/);
  finishManagement(state,round);
  const saved=JSON.parse(JSON.stringify(state));
  const beat=kind=>managementStoryBeat(saved,{round:"craft",index:0,kind});
  assert.deepEqual(beat("work").chars,["okuba","obenjo"]);
  assert.match(beat("work").text,/奥歯くんが見本.*おべんじょちゃんは折り目/);
  assert.equal(beat("conflict").speaker,"obenjo");
  assert.equal(beat("retort").speaker,"okuba");
  assert.ok(beat("outcome").chars.includes("momo"));
  assert.match(beat("outcome").text,/ももさんが/);
  assert.deepEqual(saved,state);

  const helped=createState(42),settled=activate(helped,"craft");
  takeManagementAction(helped,settled,"okuba","listen");
  allocate(settled,[["okuba","obenjo"],["volde","katana"],["ham","akane"]]);
  assert.doesNotMatch(managementPreview(helped,settled,0),/また手が止まりそう/);
  const resolved=finishManagement(helped,settled).tasks[0];
  assert.equal(resolved.conflict,false);
  assert.equal(resolved.outcome,"done");
  assert.equal(managementStoryBeat(helped,{round:"craft",index:0,kind:"conflict"}),null);
  assert.match(managementStoryBeat(helped,{round:"craft",index:0,kind:"outcome"}).text,/星の形がそろった/);
  delete resolved.conflict;
  assert.equal(managementStoryBeat(helped,{round:"craft",index:0,kind:"conflict"}),null);
});

test("作業を見るボタンのクリックで最初の台詞が飛ばない",()=>{
  const panel={};
  const calls=[];
  wireManagement(panel,createState(42),{phase:"result"},{continueStory:()=>calls.push("continue")});
  panel.onclick({
    target:{closest:selector=>selector==="[data-management]"?{dataset:{management:"continue"}}:null},
    stopPropagation:()=>calls.push("stop")
  });
  assert.deepEqual(calls,["stop","continue"]);
});
