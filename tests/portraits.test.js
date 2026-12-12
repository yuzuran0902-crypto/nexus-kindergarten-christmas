import test from "node:test";
import assert from "node:assert/strict";
import {portraitShot,portraitSize} from "../portraits.js";
import {retainPortraitPoses} from "../engine.js";

test("framing does not reset the off-screen cast or drop a returning character's expression",()=>{
  const state={};
  const cast=["okuba","volde","ham"];
  let actors=retainPortraitPoses(state,{speaker:"okuba",expression:"angry"},cast,"party");
  assert.deepEqual(portraitShot(actors,"okuba",null,"fight_okuba_snap").portraits,[{id:"okuba",expression:"angry"}]);
  actors=retainPortraitPoses(state,{speaker:"volde",expression:"mocking"},cast,"party");
  assert.equal(portraitShot(actors,"volde","okuba","fight_05").focus,"volde");
  assert.equal(portraitShot(actors,"narrator","volde","fight_cake_crowd").focus,"volde");
  assert.equal(portraitShot(actors,"okuba","volde","fight_cake_tray").portraits[0].expression,"angry");
  assert.equal(portraitShot(actors,"narrator",null,"new_scene").focus,null);
});

test("intentional reaction shots use costume aliases without changing body proportions",()=>{
  const actor=(id,expression="normal")=>({id,expression});
  const cast=[actor("breaker","santa_happy"),actor("yamaken"),actor("nishida")];
  assert.deepEqual(portraitShot(cast,"santa",null,"party_02").portraits.map(x=>x.id),["breaker","yamaken"]);
  assert.equal(portraitShot(cast,"yamaken_reindeer","breaker","party_reindeer_01").focus,"yamaken");
  assert.deepEqual(portraitShot(cast,"narrator",null,"nishida_santa_entrance").portraits.map(x=>x.id),["nishida","breaker","yamaken"]);
  assert.ok(portraitSize("breaker").height>portraitSize("okuba").height);
  assert.ok(portraitSize("katana").height<portraitSize("hustler").height);
  assert.ok(portraitSize("breaker_santa").height>portraitSize("breaker").height);
});

test("the player line shows its addressee, and thoughts leave framing alone",async()=>{
  const {addressedPortrait}=await import("../portraits.js");
  assert.equal(addressedPortrait({speaker:"player"},{speaker:"okuba"},["volde"],"volde","any"),"okuba");
  assert.equal(addressedPortrait({speaker:"player",thought:true},{speaker:"okuba"},["volde"],"volde","any"),null);
});
