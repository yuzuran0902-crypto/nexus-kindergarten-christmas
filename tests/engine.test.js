import test from "node:test";
import assert from "node:assert/strict";
import {createState,resolveCheck,addEvaluation,saveChapterStart,chapterStart,progressStore} from "../engine.js";

test("年長組の支援は基本成功率だけを40ポイント上げる",()=>{
  const state=createState(123);
  const r=resolveCheck({state,key:"support",baseRate:.45,support:"toshi",specific:"obenjo"});
  assert.equal(r.adjustedRate,.85);
  assert.equal(r.specific,"obenjo");
});

test("章を読み直しても、本編のセーブと章開始時点の進捗を上書きしない",()=>{
  const main=createState(12);
  main.nodeId="chapter_2";
  main.progress=19;
  saveChapterStart(main);
  main.nodeId="work_contacts";
  main.progress=24;
  const review=chapterStart(main,"chapter_2");
  assert.equal(review.progress,19);
  assert.equal(review.nodeId,"chapter_2");
  review.progress=30;
  review.flags.contactCorrect=true;
  const original={auto:main,slots:[structuredClone(main)]};
  const saved=progressStore(original,review,true);
  const loaded=JSON.parse(JSON.stringify(saved));
  assert.equal(loaded.auto.progress,24);
  assert.equal(loaded.replay.progress,30);
  assert.equal(loaded.auto.flags.contactCorrect,undefined);
  assert.equal(chapterStart(loaded.auto,"chapter_2").progress,19);
  assert.equal(saved.slots,original.slots);
});

test("旧版のセーブでも第1章から見返せ、未記録の章を仮の進捗で開かない",()=>{
  const main=createState(42);
  main.playerName="テスト";
  main.nodeId="work_match";
  const review=chapterStart(main,"chapter_1");
  assert.equal(review.seed,42);
  assert.equal(review.playerName,"テスト");
  assert.equal(main.nodeId,"work_match");
  assert.equal(chapterStart(main,"chapter_7"),null);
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
