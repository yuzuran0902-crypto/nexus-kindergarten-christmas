import test from "node:test";
import assert from "node:assert/strict";
import {MISO_KIDS,MISO_THROWS,canRescue,createMisoGame,mergeMisoRecord,misoMood,misoPitch,misoSummary,misoTiming,nextMisoPitch,pressMiso,startMisoCatch} from "../miso-game.js";
import {createState,mulberry32} from "../engine.js";
import {applyMisoStoryResult} from "../workday.js";
import {renderEffect} from "../audio-manager.js";
import {SCENES} from "../game-data.js";
import {buildScenario} from "../expanded-scenes.js";

const center=(g,id,rescue=false)=>{const t=misoTiming(g,id,rescue);return t.center*t.duration;};
test("arcade catch and rescue windows tighten with laps without changing story timing",()=>{
  const story=createMisoGame({story:true});
  const arcade=createMisoGame();
  assert.equal(misoTiming(story,"ham").width,.38);
  for(const rescue of [false,true]){
    const first=misoTiming(arcade,"ham",rescue);
    const laterLap={...arcade,lap:4,used:MISO_KIDS.slice(0,4)};
    assert.equal(misoPitch(laterLap).id,misoPitch(arcade).id);
    const later=misoTiming(laterLap,"ham",rescue);
    assert.ok(later.width<first.width);
    assert.ok(later.duration<first.duration);
  }
});
const layout=[["volde","akane"],["ham",null],["katana","ham"],["teaver",null],
  ["akane",null],["obenjo","teaver"],["okuba",null],["hustler",null]];
function firstLap(g){
  for(const [id,helper] of layout){
    assert.ok(startMisoCatch(g,id,helper));
    pressMiso(g,center(g,id));
    if(g.phase==="rescue")assert.equal(pressMiso(g,center(g,helper,true)).ok,true);
    if(g.phase==="review")assert.ok(nextMisoPitch(g));
  }
}

test("three reserved rescuers guarantee a playable first lap even if both child quirks fail",()=>{
  const arcade=createMisoGame({random:()=>.92});
  firstLap(arcade);
  assert.equal(arcade.cleared,1);
  assert.equal(arcade.guarded,8);
  assert.equal(arcade.saves,3);
  assert.equal(arcade.lap,2);
  assert.deepEqual(arcade.used,[]);
  assert.deepEqual(arcade.helpers,[]);
  assert.equal(arcade.rescues,3);
  const story=createMisoGame({story:true,random:()=>.92});
  firstLap(story);
  assert.equal(story.phase,"done");
  assert.equal(nextMisoPitch(story),false);
});
test("a rescue uses the original child's turn and each helper can rescue only once per lap",()=>{
  const g=createMisoGame({random:()=>.85});
  startMisoCatch(g,"volde","akane");
  assert.equal(pressMiso(g,center(g,"volde")).ok,false);
  assert.equal(g.rescues,2);
  assert.equal(pressMiso(g,center(g,"akane",true)).ok,true);
  assert.deepEqual(g.used,["volde"]);
  nextMisoPitch(g);
  assert.equal(canRescue(g,"akane","ham"),false);
  assert.equal(startMisoCatch(g,"volde"),false);
  assert.equal(startMisoCatch(g,"akane","akane"),false);
  assert.equal(startMisoCatch(g,"akane","teaver"),true);
  assert.equal(pressMiso(g,center(g,"akane")).ok,true);
  assert.equal(g.rescues,2);
  assert.equal(g.cleared,0);
});
test("Volde succeeds on a roll below 2% only within the catch or rescue window",()=>{
  for(const story of [false,true]){
    for(const isRescue of [false,true]){
      for(const [roll,onTime,ok] of [[.019,true,true],[.02,true,false],[0,false,false]]){
        const g=createMisoGame({story,random:()=>roll});
        if(isRescue){startMisoCatch(g,"ham","volde");pressMiso(g,1);}
        else startMisoCatch(g,"volde");
        assert.equal(pressMiso(g,onTime?center(g,"volde",isRescue):1).ok,ok);
        assert.equal(g.phase,ok?"review":"dropped");
      }
    }
  }
});
test("specific obedience/use remains exactly one third or one half in catches and rescues",()=>{
  for(const [id,boundary] of [["katana",.5],["obenjo",1/3]]){
    for(const isRescue of [false,true]){
      for(const [roll,ok] of [[boundary-Number.EPSILON,true],[boundary,false]]){
        const g=createMisoGame({random:()=>roll});
        if(isRescue){
          startMisoCatch(g,"ham",id);
          pressMiso(g,1);
        }else startMisoCatch(g,id);
        assert.equal(pressMiso(g,center(g,id,isRescue)).ok,ok);
      }
    }
  }
});
test("throw strengths, visible mood, elapsed time and later laps change difficulty",()=>{
  const g=createMisoGame({random:mulberry32(4)});
  assert.equal(Object.keys(MISO_THROWS).length,6);
  assert.equal(misoMood(g),"乗り気");
  const ordinary=misoTiming(g,"hustler");
  g.used=["obenjo","katana"];
  assert.equal(misoMood(g),"低め");
  assert.ok(misoTiming(g,"hustler").width<ordinary.width);
  g.used=["obenjo"];
  assert.equal(misoPitch(g).id,"high");
  assert.ok(misoTiming(g,"ham").width>misoTiming(g,"teaver").width);
  const before=misoTiming(g,"ham",true);
  g.lap=3;
  assert.ok(misoTiming(g,"ham",true).duration<before.duration);
  const fast=createMisoGame();
  startMisoCatch(fast,"ham");
  assert.equal(pressMiso(fast,100).ok,false);
});
test("story results are applied once and failure still returns to the soccer story",()=>{
  const g=createMisoGame({story:true,random:()=>.9});
  firstLap(g);
  const state=createState(7);
  assert.equal(applyMisoStoryResult(state,misoSummary(g)),true);
  assert.equal(applyMisoStoryResult(JSON.parse(JSON.stringify(state)),misoSummary(g)),false);
  assert.equal(state.progress,4);
  const failed=createState(3);
  const lose=createMisoGame({story:true,random:()=>.5});
  startMisoCatch(lose,"volde");
  pressMiso(lose,center(lose,"volde"));
  applyMisoStoryResult(failed,misoSummary(lose));
  assert.equal(failed.problem.obenjo,36);
  const scenario=buildScenario(SCENES);
  assert.equal(scenario.sports_miso_reply.next,"sports_miso_catch");
  assert.equal(scenario[scenario.sports_miso_catch.next].next,"work_sports_intro_01");
});
test("records keep the best result and unique titles; the two anger effects exist separately",()=>{
  const g=createMisoGame({random:()=>.5});
  startMisoCatch(g,"volde");
  pressMiso(g,center(g,"volde"));
  const bad=misoSummary(g);
  const record=mergeMisoRecord({best:{guarded:8},badges:["味噌運搬係"]},bad);
  assert.equal(record.best.guarded,8);
  assert.deepEqual(record.badges,["味噌運搬係","味噌への冒涜","確信犯"]);
  assert.notEqual(renderEffect("obenjo_anger").length,renderEffect("okuba_anger").length);
});
