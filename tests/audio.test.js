import test from "node:test";
import assert from "node:assert/strict";
import {TRACKS,EFFECTS,arrange} from "../audio-score.js";
import {SAMPLE_RATE,renderTrack,renderEffect,AudioManager} from "../audio-manager.js";
import {entryCue,musicFor} from "../audio-scenes.js";
import {SCENES} from "../game-data.js";
import {buildScenario} from "../expanded-scenes.js";

const scenario=buildScenario(SCENES);
const energy=samples=>Math.sqrt(samples.reduce((sum,sample)=>sum+sample*sample,0)/samples.length);

test("11曲の譜面とループ波形に複数の音色と演奏の変化がある",async()=>{
  assert.equal(Object.keys(TRACKS).length,11);
  for(const [id,track] of Object.entries(TRACKS)){
    assert.ok(track.seconds>=30&&track.seconds<=60,id);
    assert.ok(new Set(arrange(track).map(note=>note.voice)).size>=3,id);
    const samples=await renderTrack(id);
    assert.equal(samples.length,Math.round(track.seconds*SAMPLE_RATE),id);
    assert.ok(samples.every(sample=>Number.isFinite(sample)&&Math.abs(sample)<.8),id);
    assert.ok(energy(samples)>.035,id);
    assert.ok(samples.some((sample,index)=>index>samples.length*.7&&Math.abs(sample-samples[index-Math.floor(samples.length/2)])>.12),id);
  }
  assert.deepEqual(TRACKS.title.melody,TRACKS.christmas.melody);
  assert.deepEqual(TRACKS.title.melody,TRACKS.sunset.melody);
  assert.deepEqual(TRACKS.title.melody,TRACKS.ending.melody);
});

test("効果音に無音・クリッピングはなく、激怒は指定の長さで鳴る",()=>{
  assert.ok(Object.keys(EFFECTS).length>=19);
  for(const id of Object.keys(EFFECTS)){
    const samples=renderEffect(id);
    assert.ok(samples.every(sample=>Number.isFinite(sample)&&Math.abs(sample)<.8),id);
    assert.ok(energy(samples)>.02,id);
  }
  assert.equal(renderEffect("okuba_anger").length/SAMPLE_RATE,1.16);
  assert.notDeepEqual(renderEffect("event_impact"),renderEffect("burst"));
});

test("場面とロードの音楽を復元し、演出用の無音とページ別の効果音を識別する",()=>{
  const cue=id=>musicFor(scenario[id],id,{musicTrack:"daily"});
  assert.equal(cue("steak_08").track,"restaurant");
  for(const id of ["steak_09","steak_pause","steak_react_03"]){
    assert.deepEqual(cue(id),{track:null,hard:true});
  }
  assert.equal(cue("fight_03").track,"trouble");
  assert.equal(cue("fight_okuba_snap").track,"battle");
  assert.equal(cue("santa_words_01").track,"santa_story");
  assert.equal(cue("smoking1_01").track,"sunset");
  assert.equal(cue("ending_01").track,"sunset");
  assert.equal(cue("ending_feedback").track,"ending");
  assert.equal(entryCue(scenario.steak_09,"steak_09",0),"event_impact");
  assert.equal(entryCue(scenario.steak_09,"steak_09",1),null);
  assert.equal(entryCue({audioPages:{2:{se:"paper"}}},"demo",2),"paper");
});

test("再生中の同じ曲は重複せず、即時停止と効果音の遅延を指定できる",async()=>{
  const original=globalThis.document;
  globalThis.document={hidden:false};
  try{
    const manager=new AudioManager();
    const param=()=>({value:1,setValueAtTime(){},linearRampToValueAtTime(){},cancelAndHoldAtTime(){},setTargetAtTime(){}});
    const sources=[];
    const gain=()=>({gain:param(),connect(node){return node;},disconnect(){}});
    manager.ctx={
      state:"running",currentTime:7,createGain:gain,
      createBufferSource(){
        const node={connect(target){return target;},disconnect(){},start(when){this.started=when??7;},stop(when){this.stopped=when??7;}};
        sources.push(node);return node;
      }
    };
    manager.tracks.set("title",Promise.resolve({}));
    manager.effects.set("punchline",{});
    manager.duckLevel=gain();
    manager.effectLevel=gain();
    manager.setTrack("title");
    manager.setTrack("title");
    await Promise.resolve();
    assert.equal(sources.length,1);
    manager.setTrack(null,{hard:true});
    assert.equal(sources[0].stopped,7);
    manager.play("punchline",{delay:.47});
    assert.equal(sources[1].started,7.47);
  }finally{
    if(original===undefined)delete globalThis.document;
    else globalThis.document=original;
  }
});

test("音量の独立調整、ミュート、タブ非表示時の停止と復帰に対応する",async()=>{
  const original=globalThis.document;
  globalThis.document={hidden:false};
  try{
    const manager=new AudioManager(), levels={}, actions=[];
    manager.ctx={
      state:"running",currentTime:2,
      async suspend(){actions.push("pause");this.state="suspended";},
      async resume(){actions.push("resume");this.state="running";}
    };
    const gain=name=>({gain:{setTargetAtTime(value){levels[name]=value;}}});
    manager.musicLevel=gain("music");
    manager.effectLevel=gain("effect");
    manager.configure({bgm:.3,se:.6,mute:false});
    assert.deepEqual(levels,{music:.168,effect:.39});
    manager.configure({bgm:.3,se:.6,mute:true});
    assert.deepEqual(levels,{music:0,effect:0});
    globalThis.document.hidden=true;
    manager.visibility();
    await Promise.resolve();
    assert.equal(manager.ctx.state,"suspended");
    globalThis.document.hidden=false;
    manager.visibility();
    await Promise.resolve();
    assert.deepEqual(actions,["pause","resume"]);
  }finally{
    if(original===undefined)delete globalThis.document;
    else globalThis.document=original;
  }
});
