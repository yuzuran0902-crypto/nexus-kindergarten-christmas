import test from "node:test";
import assert from "node:assert/strict";
import {createState,resolveCheck,addEvaluation} from "../engine.js";

test("年長組の支援は基本成功率だけを40ポイント上げる",()=>{
  const state=createState(123);
  const r=resolveCheck({state,key:"support",baseRate:.45,support:"toshi",specific:"obenjo"});
  assert.equal(r.adjustedRate,.85);
  assert.equal(r.specific,"obenjo");
});

test("保存済み判定は引き直さない",()=>{
  const state=createState(999);
  const a=resolveCheck({state,key:"same",baseRate:.5,specific:"katana"});
  const after=state.rngState;
  const b=resolveCheck({state,key:"same",baseRate:.5,specific:"katana"});
  assert.deepEqual(a,b); assert.equal(state.rngState,after);
});

test("同じ選択肢で評価を二重加算しない",()=>{
  const state=createState(1); const record={eventId:"e",target:"x",choiceId:"c",action:"a",points:{"共感力":2}};
  addEvaluation(state,record); addEvaluation(state,record);
  assert.equal(state.evaluation["共感力"],2); assert.equal(state.records.length,1);
});
