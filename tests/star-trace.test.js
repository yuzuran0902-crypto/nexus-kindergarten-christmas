import test from "node:test";
import assert from "node:assert/strict";
import {STAR_POINTS,STAR_TIME,createStarTrace,scoreStar,starGrade,startOrResumeStar,traceStarTo} from "../star-trace.js";
import {createState} from "../engine.js";
import {SCENES} from "../game-data.js";
import {buildScenario} from "../expanded-scenes.js";
import {applyStarCutResult,openShift} from "../workday.js";

function draw(points,type="mouse",samples=1){
  const trace=createStarTrace();
  assert.equal(startOrResumeStar(trace,points[0],type),true);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    for(let step=1;step<=samples;step++){
      const t=step/samples;
      traceStarTo(trace,{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
    }
  }
  return scoreStar(trace);
}

const route=[...STAR_POINTS,STAR_POINTS[0]];

test("mouse and touch traces can both reach a full score without depending on sample frequency",()=>{
  assert.equal(STAR_TIME,15_000);
  for(const type of ["mouse","touch"]){
    const sparse=draw(route,type),dense=draw(route,type,15);
    assert.equal(sparse.score,100);
    assert.equal(dense.score,100);
    assert.equal(dense.closed,true);
  }
});

test("shortcuts across the centre and skipped corners produce a low score and a real altered shape",()=>{
  const centre={x:160,y:166};
  const shortcuts=[route[0],route[1],centre,route[3],route[5],route[7],route[9],route[10]];
  const result=draw(shortcuts);
  assert.equal(result.closed,true);
  assert.ok(result.score<60);
  assert.ok(result.points.some(([x,y])=>x===160&&y===166));
  assert.ok(draw([route[0],route[1],route[2],route[4],route[6],route[8],route[9],route[10]]).score<80);
});

test("the cut tip can be resumed locally, but a tap far away cannot move the trace",()=>{
  const trace=createStarTrace();
  assert.equal(startOrResumeStar(trace,STAR_POINTS[3],"touch"),false);
  const initial=new class {
    get x(){return route[0].x;}
    get y(){return route[0].y;}
  }();
  assert.equal(startOrResumeStar(trace,initial,"touch"),true);
  traceStarTo(trace,route[1]);
  assert.equal(startOrResumeStar(trace,route[4],"touch"),false);
  assert.equal(startOrResumeStar(trace,{x:route[1].x+7,y:route[1].y},"touch"),true);
  assert.deepEqual(trace.cursor,route[1]);
  const partial=scoreStar(trace);
  assert.equal(partial.closed,false);
  assert.ok(partial.score<40);
  assert.equal(partial.points.length,2);
});

test("completion and reaction thresholds award the star once without adding global progress twice",()=>{
  assert.deepEqual([39,40,59,60,79,80,94,95].map(starGrade),
    ["terrible","bad","bad","crooked","crooked","good","good","great"]);
  const state=createState(42);
  const perfect=draw(route);
  assert.equal(applyStarCutResult(state,perfect),true);
  const loaded=JSON.parse(JSON.stringify(state));
  assert.equal(applyStarCutResult(loaded,perfect),false);
  assert.equal(openShift(loaded,"craft").jobs.find(job=>job.id==="stars").count,1);
  assert.equal(loaded.problem.okuba,22);
  assert.equal(loaded.progress,0);

  const failed=createState(42);
  assert.equal(applyStarCutResult(failed,draw(route.slice(0,3))),true);
  assert.equal(openShift(failed,"craft").jobs.find(job=>job.id==="stars").count,0);
  assert.equal(failed.problem.okuba,38);
});

test("all results return to the existing craft, with one dedicated anger cue",()=>{
  const scene=buildScenario(SCENES);
  assert.equal(scene.work_craft_intro_04.next,"work_star_offer");
  assert.equal(scene.work_star_ask.next,"work_star_cut");
  assert.equal(scene.work_star_cut.type,"starCut");
  for(let id of Object.values(scene.work_star_cut.results)){
    for(let steps=0;steps<5&&id!=="work_craft_intro_05";steps++)id=scene[id].next;
    assert.equal(id,"work_craft_intro_05");
  }
  assert.equal(scene.work_star_snap.se,"okuba_anger");
});
