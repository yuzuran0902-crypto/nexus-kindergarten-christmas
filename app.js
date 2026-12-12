import {mountMiso} from "./miso-ui.js";
import {mergeMisoRecord} from "./miso-game.js";
import {renderStarCutGame} from "./star-cut-ui.js";
import {addressedPortrait,portraitSize,portraitSpeaker,portraitShot} from "./portraits.js";
import {AudioManager} from "./audio-manager.js";
import {TRACKS,EFFECTS} from "./audio-score.js";
import {musicFor,entryCue,silentDialogue} from "./audio-scenes.js";
import {CHARACTERS,EVENTS,SCENES,ENDING_LETTERS,ALBUM,ASSETS} from "./game-data.js";
import {createState,saveChapterStart,chapterStart,progressStore,applyEffects,resolveCheck,addEvaluation,normalizedGrades,retainPortraitPoses} from "./engine.js";
import {buildScenario} from "./expanded-scenes.js";
import {preloadBackgrounds,prepareBackdrop,sceneBackdrop,scenePlace,sceneTransition,showBackdrop} from "./backgrounds.js";
import {managementHTML,wireManagement,managementSummaryHTML} from "./management-ui.js";
import {beginManagement,managementStoryBeat} from "./management.js";
import {SHIFT,PERFORMANCES,ROSTER,ROSTER_FOOT,applyMisoStoryResult,applyStarCutResult,openShift,setJob,startShift,shiftOptions,advanceShift,partyCheckOptions,completePartyCheck,partyReadyText,contactFamilies,openMatch,matchField,matchPlayLabel,playMatch,handlePants,openFinalResponse,respondFinal,finalOptions,dialoguePages,staffConversation} from "./workday.js";

const KEY="nexus-christmas-v1"; const META="nexus-christmas-meta-v1";
const app=document.querySelector("#app"), toastEl=document.querySelector("#toast"), importer=document.querySelector("#import-file");
let state=null,replaying=false,settings={textSpeed:35,bgm:.45,se:.65,mute:false,reducedMotion:matchMedia("(prefers-reduced-motion: reduce)").matches};
const SCENARIO=buildScenario(SCENES);
const EPISODES=Object.entries(SCENARIO).filter(([,node])=>node.type==="chapter");
let assets={backgrounds:{},characters:{}};
const audio=new AudioManager();
let previousProblem=null;
let saveStatus="saved";
const spriteCache=new Map();
let typing={active:false,fullText:"",timer:null};
const meta=()=>{try{return JSON.parse(localStorage.getItem(META))||{clears:[],unlocked:{}}}catch{return {clears:[],unlocked:{}}}};
const saveMeta=m=>localStorage.setItem(META,JSON.stringify(m));
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const formatTime=ms=>`${String(Math.floor(ms/3600000)).padStart(2,"0")}:${String(Math.floor(ms/60000)%60).padStart(2,"0")}`;
const stamp=()=>new Date().toLocaleString("ja-JP");
function toast(message){toastEl.textContent=message;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),1600)}

async function loadAssets(){try{assets=await fetch("./asset-manifest.json").then(r=>r.json())}catch{} }
function setSceneAudio(node,cursor=0){
  const page=node.audioPages?.[cursor];
  const cue=page?.bgm!==undefined?{track:page.bgm,hard:page.hard}:musicFor(node,state.nodeId,state);
  state.musicTrack=cue.track;
  audio.setTrack(cue.track,{hard:cue.hard});
}
function playOnce(key,cue,options){
  if(!cue)return;
  state.heardAudio??=[];
  if(state.heardAudio.includes(key))return;
  state.heardAudio.push(key);
  playSE(cue,options);
}
function playSceneCue(node,cursor,first){
  if(cursor===0&&!first)return;
  playOnce(`scene:${state.nodeId}:${cursor}`,entryCue(node,state.nodeId,cursor));
}
function observeProblem(quiet=false){
  if(previousProblem&&!quiet){
    const changes=Object.keys(state.problem).map(id=>state.problem[id]-previousProblem[id]);
    if(changes.some(value=>value>0))playSE("problem_up");
    else if(changes.some(value=>value<0))playSE("problem_down");
  }
  previousProblem={...state.problem};
}
function indicateSave(status){
  const icon=document.querySelector("#auto-save-indicator");
  if(icon){
    icon.dataset.status=status;
    icon.setAttribute("aria-label",{saving:"保存中",saved:"自動保存済み",error:"自動保存に失敗"}[status]);
    icon.textContent={saving:"…",saved:"✓",error:"!"}[status];
  }
  saveStatus=status;
}
function persist(){
  if(!state)return;
  const previous=state.lastSavedAt;
  const failed=saveStatus==="error";
  const now=Date.now();
  state.playTime=now-state.startedAt+(state.playTime||0);
  state.startedAt=now;
  state.lastSavedAt=new Date(now).toISOString();
  indicateSave("saving");
  try{
    localStorage.setItem(KEY,JSON.stringify(progressStore(readStore(),state,replaying)));
    indicateSave("saved");
  }catch{
    state.lastSavedAt=previous;
    indicateSave("error");
    if(!failed)toast("自動保存できませんでした。");
  }
}
function readStore(){try{return JSON.parse(localStorage.getItem(KEY))||{slots:[]}}catch{return {slots:[]}}}
function loadProgress(saved,replay=false){
  if(!saved)return false;
  audio.clearEffects();
  state=saved;saveStatus="saved";replaying=replay;state.startedAt=Date.now();showGame();return true;
}
function loadAuto(){return loadProgress(readStore().auto)}
function openNewGame(hasSave){
  modal(`<h2>主人公の名前</h2><form id="new-game-form"><label for="player-name">名前（任意）</label>
    <input id="player-name" name="playerName" type="text" maxlength="16" placeholder="入力しない場合は「わたし」">
    ${hasSave?"<p>開始すると、現在のオートセーブが上書きされます。</p>":""}
    <div class="modal-actions"><button class="btn primary" type="submit">ゲームを始める</button><button class="btn" type="button" data-close>戻る</button></div></form>`);
  const form=document.querySelector("#new-game-form"),input=form.elements.playerName;
  form.onsubmit=e=>{
    e.preventDefault();
    replaying=false;
    state=createState();
    state.playerName=input.value.trim();
    showGame();
    persist();
    openControls(true);
  };
  input.focus();
}

const illustratedCharacters=["okuba","obenjo","katana","teaver","ham","volde","hustler","akane","chigero","toshi","maeda","yamaken","breaker","takao","momo","nishida"];

function screenArtwork(key,fallback){
  const art=assets.artwork?.[key]?.path?assets.artwork[key]:assets.artwork?.[fallback];
  return art?.path?`<img class="screen-art" src="${esc(art.path)}" alt="" onerror="this.hidden=true">`:"";
}

function title(){
  clearInterval(typing.timer);
  audio.clearEffects();
  audio.setTrack("title");
  const m=meta(),store=readStore(),has=!!store.auto,clear=m.clears.length>0;
  app.innerHTML=`<section class="screen title-screen">${screenArtwork("title")}<div class="title-card"><h1>NEXUS幼稚園の<br>クリスマス会</h1>
    <p class="title-sound-notice"><strong>音量にご注意ください。</strong> ゲーム中に音が出ます。「設定」で音量を調整できます。</p>
    <div class="menu-grid">
    <button class="btn primary" data-a="new">はじめから</button><button class="btn gold" data-a="continue" ${has?"":"disabled"}>つづきから</button>
    <button class="btn" data-a="controls">操作方法</button><button class="btn" data-a="chapters" ${has?"":"disabled"}>章を見返す</button>
    ${store.replay?`<button class="btn" data-a="replay">見返しのつづき</button>`:""}
    <button class="btn" data-a="arcade">ミニゲーム</button><button class="btn" data-a="saves">セーブデータ</button><button class="btn" data-a="settings">設定</button>
    <button class="btn" data-a="history" ${clear?"":"disabled"}>評価履歴</button><button class="btn" data-a="album" ${clear?"":"disabled"}>元ネタアルバム</button>
  </div><p class="unlock">${clear?`クリア回数 ${m.clears.length}回・クリア後コンテンツ解放済み`:`クリア後に評価履歴と元ネタアルバムが解放されます`}</p></div></section>`;
  app.onclick=e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;if(a==="new")openNewGame(has);if(a==="continue")loadAuto();if(a==="controls")openControls();if(a==="chapters")openChapterList();if(a==="replay")loadProgress(readStore().replay,true);if(a==="arcade")showArcade();if(a==="saves")openSaves(true);if(a==="settings")openSettings();if(a==="history")openHistory();if(a==="album")openAlbum()};
}

const ARCADE="nexus-christmas-arcade-v1";
function arcadeData(){
  try{return JSON.parse(localStorage.getItem(ARCADE))??{};}catch{return {};}
}
function saveArcade(data){
  try{localStorage.setItem(ARCADE,JSON.stringify(data));}catch{toast("ミニゲームの記録を保存できませんでした。");}
}
function showArcade(){
  audio.clearEffects();
  audio.setTrack("title");
  const {miso,star}=arcadeData();
  app.innerHTML=`<section class="screen title-screen"><div class="title-card arcade-menu">
    <h2>ミニゲーム</h2><div class="arcade-games">
    <article><button class="btn gold" id="arcade-star">お星さまを切り抜こう！</button><p>最高記録　${star?.score??"—"}点</p></article>
    <article><button class="btn primary" id="arcade-miso">絶対に味噌を落とすな！</button><p>最高記録　${miso?.best?.guarded??"—"} 回</p>
    ${miso?.badges?.length?`<p>称号　${miso.badges.map(esc).join("・")}</p>`:""}</article></div>
    <button class="btn" id="arcade-home">ホームへ戻る</button></div></section>`;
  document.querySelector("#arcade-star").onclick=()=>showPracticeStar();
  document.querySelector("#arcade-miso").onclick=showArcadeMiso;
  document.querySelector("#arcade-home").onclick=title;
}
function showPracticeStar(result=null){
  audio.setTrack("daily");
  app.innerHTML='<section class="screen arcade-screen"><div class="star-game"></div></section>';
  const surface=app.querySelector(".star-game");
  const outcomes=SCENARIO.work_star_cut.results;
  const beat=result&&SCENARIO[outcomes[result.grade]];
  const outburst=SCENARIO.work_star_snap;
  const reaction=beat?{
    name:CHARACTERS[beat.speaker].name,
    portrait:portraitSource({id:beat.speaker,expression:beat.expression}).entry,
    lines:result.grade==="terrible"?[beat.text,outburst.text]:[beat.text]
  }:null;
  if(!result)for(const id of Object.values(outcomes)){
    const {speaker,expression}=SCENARIO[id];
    warmSprite(portraitSource({id:speaker,expression}).entry);
  }
  renderStarCutGame(surface,{
    result,reaction,onContinue:()=>showPracticeStar(),
    onFinish(score){
      const data=arcadeData();
      if(!data.star||score.score>data.star.score)saveArcade({...data,star:{score:score.score}});
      if(score.score>=80&&score.closed)playSE("success");
      if(score.grade==="terrible")playSE(outburst.se);
      showPracticeStar(score);
    }
  });
  if(result)surface.querySelector("#star-continue").textContent="もう一回";
  surface.insertAdjacentHTML("beforeend",'<footer class="miso-footer"><button class="btn" id="practice-list">一覧へ戻る</button><button class="btn" id="practice-home">ホームへ戻る</button></footer>');
  surface.querySelector("#practice-list").onclick=showArcade;
  surface.querySelector("#practice-home").onclick=title;
}
function showArcadeMiso(){
  audio.clearEffects();
  audio.setTrack("sports");
  app.innerHTML='<section class="screen arcade-screen"><div class="miso-game"></div></section>';
  mountMiso(app.querySelector(".miso-game"),{
    assets,cue:playSE,onList:showArcade,onExit:title,onRetry:showArcadeMiso,
    onResult(result){
      const data=arcadeData();
      const record=mergeMisoRecord(data.miso,result);
      saveArcade({...data,miso:{best:record.best,badges:record.badges}});
      return record;
    }
  });
}

function openControls(intro=false){
  modal(`<h2>操作方法</h2><dl class="controls-guide">
    <dt>会話を進める</dt><dd>画面をクリック・タップ、または Enter。文字送りの途中では全文を表示します。</dd>
    <dt>選ぶ</dt><dd>選択肢を押します。番号付きの選択肢は数字キーでも選べます。工作などは先に担当を決め、対応のたびに時間が進みます。</dd>
    <dt>確認する</dt><dd>「名簿」で園児の得意なことを確認。「前のセリフ」で直前の会話を読み返せます。</dd>
    <dt>章を見返す</dt><dd>「章」から到達済みの章を選ぶと、その章の冒頭に戻れます。見返し中は「本編に戻る」で元の進行に戻ります。</dd>
  </dl><button class="btn primary" data-close>${intro?"第1章へ":"閉じる"}</button>`);
}

function openChapterList(){
  document.querySelector("#modal")?.remove();
  const store=readStore();
  const base=store.auto;
  modal(`<h2>章を見返す</h2><p>章の冒頭から読み直し、別の選択肢も試せます。本編はそのまま保存されます。</p>
    <ul class="chapter-list">${EPISODES.map(([id,episode])=>{
      const available=Boolean((id==="chapter_1"&&base)||base?.checkpoints?.[id]||store.replay?.checkpoints?.[id]);
      const status=base?.applied?.includes(id)?"再開記録なし":"未到達";
      return `<li><button class="btn" data-chapter="${id}" ${available?"":"disabled"}>
        <small>DAY ${episode.day}　${esc(episode.number)}</small><strong>${esc(episode.title)}</strong>${available?"":`<span>${status}</span>`}</button></li>`;
    }).join("")}</ul><button class="btn" data-close>閉じる</button>`);
  document.querySelectorAll("[data-chapter]").forEach(button=>button.onclick=()=>{
    const id=button.dataset.chapter;
    const start=chapterStart(base,id)??chapterStart(store.replay,id);
    if(start){
      start.checkpoints={...store.replay?.checkpoints};
      loadProgress(start,true);
    }
  });
}

function showGame(){
  previousProblem={...state.problem};
  app.innerHTML=`<section class="screen game"><header class="hud">
    <div class="hud-location"><strong id="chapter-title"></strong>
      <span class="hud-context">DAY <span id="day"></span>・<span id="period"></span> <span id="event"></span></span>
    </div>
    <div class="progress-wrap"><span>準備</span><div class="bar"><i id="progress-bar"></i></div><b id="progress"></b></div>
    <div class="game-controls">
      <button class="icon-btn" id="review-dialogue" disabled>前のセリフ</button>
      <button class="icon-btn" id="roster">名簿</button>
      <button class="icon-btn" id="chapters">章</button>
      ${replaying?`<button class="icon-btn replay-mode" id="return-main">本編に戻る</button>`:""}
      <button class="icon-btn" id="menu">メニュー</button>
      <span id="auto-save-indicator" role="img" aria-label="自動保存済み">✓</span>
    </div>
  </header><div class="stage" id="stage"><div class="scene-background" aria-hidden="true"></div><div class="scene-content"></div></div><footer></footer></section>`;
  document.querySelector("#review-dialogue").onclick=openDialogueReview;
  document.querySelector("#roster").onclick=()=>openRoster();
  document.querySelector("#chapters").onclick=openChapterList;
  if(replaying)document.querySelector("#return-main").onclick=loadAuto;
  document.querySelector("#menu").onclick=openGameMenu;
  renderNode();
}
function openRoster(selected){
  if(document.querySelector("#roster-dialog"))return;
  const previous=document.activeElement;
  const dialog=document.createElement("dialog");
  dialog.id="roster-dialog";
  dialog.className="modal roster-dialog";
  dialog.setAttribute("aria-labelledby","roster-heading");
  dialog.innerHTML=`<header><h2 id="roster-heading">年中組の名簿</h2><button type="button" class="btn" autofocus>閉じる</button></header>
    <div class="roster-list">${Object.entries(ROSTER).map(([id,[character,strength,weakness,note,behavior]])=>{
      const child=CHARACTERS[id];
      const portrait=assets.characters?.[id]?.normal;
      return `<article class="roster-card" data-roster-id="${id}">
        <div class="roster-photo" aria-hidden="true">
          ${portrait?`<img src="${esc(portrait)}" alt="" onerror="this.hidden=true">`:""}<span>${child.face}</span>
        </div>
        <div><h3>${esc(child.name)}</h3><p>${esc(character)}</p><p>得意　${esc(strength)} ／ 苦手　${esc(weakness)}</p>
        <p><strong>ブレーカー先生のメモ</strong>　${esc(note)}</p><p><strong>ゲーム中の行動</strong>　${esc(behavior)}</p></div></article>`;
    }).join("")}</div>
    <p>${esc(ROSTER_FOOT)}　— ブレーカー先生</p>`;
  app.append(dialog);
  dialog.querySelector("button").onclick=()=>dialog.close();
  dialog.addEventListener("close",()=>{dialog.remove();previous?.focus({preventScroll:true});});
  dialog.showModal();
  if(selected)dialog.querySelector(`[data-roster-id="${selected}"]`)?.scrollIntoView({block:"nearest"});
}
function activeNode(){
  while(SCENARIO[state.nodeId]){
    const node=SCENARIO[state.nodeId];
    if(state.nodeId==="work_party_ready"&&!state.applied?.includes("work_cake_finish_01")){
      state.nodeId="cake_01";
      continue;
    }
    if(state.nodeId==="work_party_intro_01"&&state.shifts?.party?.phase==="result"){
      state.nodeId="work_party_ready";
      continue;
    }
    const contacted=state.flags.contacted??(state.flags.contactCorrect?["obenjo","volde"]:[]);
    if(!node.redirect&&(!node.condition||state.flags[node.condition]||
      (node.condition==="showQuiz"&&state.flags.performance==="quiz")||
      (node.condition==="showSong"&&state.flags.performance==="song"))&&
      (!node.contact||contacted.includes(node.contact))&&
      (!node.anyContact||contacted.some(id=>["obenjo","volde"].includes(id)))){
      if(!node.managementBeat)return node;
      const beat=managementStoryBeat(state,node.managementBeat);
      if(beat)return {...node,...beat};
    }
    state.nodeId=node.next;
  }
}
function resolveNodeText(node){
  if(node.dynamic){
    if(node.dynamic==="partyReady")return partyReadyText(state.shifts?.party,node.text);
    if(node.dynamic==="directorCraftReply"){
      return state.shifts?.craft?.used?.["obenjo:stars"]
        ? "星だよ〜！ 一個で八個分の大きさにしてみたの。"
        : "クリスマスの飾り！ 窓から見えるかな？";
    }
    const shift=state.shifts?.[node.dynamic];
    if(node.dynamic==="craft"){
      const count=shift?.jobs.find(j=>j.id==="stars")?.count;
      return count===undefined?"工作の箱を開けると、窓に貼る星が入っていた。":`きのう作った窓の星は${count}個。輪飾りは${shift.jobs.find(j=>j.id==="rings").count}本あった。`;
    }
    if(node.dynamic==="opening"){
      const decor=state.shifts?.decorate;
      const wall=decor?.jobs.find(j=>j.id==="wall");
      const lights=state.shifts?.party?.jobs.find(j=>j.id==="lights");
      const entrance=wall&&wall.count<wall.target?"入口には飾りのない場所があった。"
        :decor?.layout==="集める"?"入口の真ん中に星が集まり、左右を輪飾りが囲んでいた。":"入口に広げた星が客席からも見えた。";
      return entrance+(state.flags.lightsWhite?"色は切り替えず、白い照明だけで客席を迎えた。"
        :lights&&lights.count<lights.target?"LEDは最後の何色かが点かないままだ。":"LEDが順番に光った。");
    }
    if(node.dynamic==="show"){
      if(state.flags.showUnrehearsed)return "目印を置く間がなかった。前田くんは袖から手を振り、出し物の列をその場で組んだ。";
      if((state.shifts?.party?.jobs.find(j=>j.id==="show")?.count??3)<3)return "ももさんが舞台の箱を動かした。前田くんが手を振り、ようやく幕が開いた。";
      return "前田くんが片手を上げると、客席のおしゃべりがぴたりと止まった。";
    }
    if(node.dynamic==="performance"){
      if(state.flags.performance==="pose")return "前田くんが片足を上げると、カタナちゃんは逆の足を上げて前田くんに寄りかかった。";
      if(state.flags.performance==="quiz")return "前田くんが客席に向かって手を上げた。";
      return "全員で歌い終わり、前田くんがマイクを下ろした。ティーバーちゃんのところだけ二番が始まった。";
    }
    if(node.dynamic==="ham"&&state.burden.ham>=14){
      return state.flags.hamWork
        ?`「${state.flags.hamWork}」のときから、ずっと何か持ってるよ！ ぼくだって休みたいんだよ！`
        :"お皿も台も袋も、なんで全部ぼくなの！";
    }
    if(node.dynamic==="akane"&&state.burden.akane>=12){
      return state.flags.akaneWork
        ?`「${state.flags.akaneWork}」もぼくがやったよ！ ぼくだって座って見たいんだよ！`
        :"ぼくだって、みんなと一緒に座って見たかったんだよ！";
    }
    if(node.dynamic==="dispute"){
      const pending=state.shifts?.decorate?.result?.pending.some(i=>i.kind==="tease");
      return pending?"星のときも勝手に並びを変えたじゃんか！ 今度はケーキまで変えるのかよ！":"聞いてよ！ ぼく抜きで直そうとしないで！";
    }
    if(node.dynamic==="letter"){
      return state.flags.letterGrudge?"手紙のときも、言わないでって言ったよね！ 今は私の番！":"そのお皿こっち貸して！ ざくざくなら私がのせる！";
    }
    if(node.dynamic==="star"){
      if(state.flags.starFinished)return "舞台の端で、巨大な星がLEDをまぶしく光らせた。サンタさんがせき込んだ、ちょうどその拍子だった。";
      if(state.flags.starMount)return "巨大な星が端で一度だけまたたいた。ハスラーくんは照明卓で首をかしげている。";
      if(state.flags.starFloor)return "舞台の端には、横向きに立てかけた巨大な星があった。";
      return "";
    }
  }
  if(!node.variants)return node.text||"";
  const selected=new Set(state.history.map(x=>x.choiceId));
  const contacted=state.flags.contacted??(state.flags.contactCorrect?["obenjo","volde"]:[]);
  const variant=node.variants.find(v=>(!v.choice||selected.has(v.choice))&&(!v.flag||state.flags[v.flag])&&
    (!v.contact||contacted.includes(v.contact))&&(!v.minBurden||state.burden[v.minBurden.id]>=v.minBurden.value));
  return variant?.text??node.text??"";
}
function prepareSpecial(node){state.applied||=[];const first=!state.applied.includes(state.nodeId);if(first&&node.meta)applyEffects(state,node.meta);if(first&&node.effects)applyEffects(state,node.effects);if(first)state.applied.push(state.nodeId);if(node.type!=="shift")setSceneAudio(node);playSceneCue(node,0,first);return first}
function previousDialogue(){
  const currentId=state.nodeId==="ending_feedback"
    ? `${state.nodeId}:${state.feedbackPage??0}`
    : state.nodeId+":"+(state.pageCursor?.id===state.nodeId?state.pageCursor.index:0);
  const lines=(state.backlog??[]).filter(entry=>entry.text?.trim()&&!SCENARIO[entry.nodeId]?.choices);
  if(lines.at(-1)?.nodeId===currentId)lines.pop();
  return lines;
}
function updateHud({quiet=false}={}){
  observeProblem(quiet);
  document.querySelector("#day").textContent=state.day;
  document.querySelector("#period").textContent=state.period;
  document.querySelector("#event").textContent=EVENTS[state.eventId]||"";
  const chapter=EPISODES.findLast(([id])=>id===state.nodeId||state.checkpoints?.[id])?.[1];
  document.querySelector("#chapter-title").textContent=chapter?.title??EVENTS[state.eventId]??EPISODES[0][1].title;
  document.querySelector("#progress").textContent=`${state.progress}%`;
  document.querySelector("#progress-bar").style.width=`${state.progress}%`;
  document.querySelector("#review-dialogue").disabled=previousDialogue().length===0;
}
function openDialogueReview(event){
  event.stopPropagation();
  const opener=event.currentTarget;
  const lines=previousDialogue();
  if(!lines.length||document.querySelector("#dialogue-review"))return;
  let index=lines.length-1;
  app.insertAdjacentHTML("beforeend",`<dialog class="modal dialogue-review" id="dialogue-review" aria-labelledby="review-heading">
    <h2 id="review-heading">前のセリフ</h2>
    <div class="review-card" aria-live="polite">
      <p class="review-position"></p>
      <strong class="review-speaker"></strong>
      <p class="review-text"></p>
    </div>
    <div class="modal-actions review-actions">
      <button class="btn" id="review-previous">← 前へ</button>
      <button class="btn" id="review-next">次へ →</button>
      <button class="btn primary" id="review-close" autofocus>会話に戻る</button>
    </div>
  </dialog>`);
  const dialog=document.querySelector("#dialogue-review");
  const previous=dialog.querySelector("#review-previous");
  const next=dialog.querySelector("#review-next");
  const close=dialog.querySelector("#review-close");
  const showLine=()=>{
    const {speaker,text}=lines[index];
    dialog.querySelector(".review-position").textContent=`${lines.length-index}つ前`;
    dialog.querySelector(".review-speaker").textContent=speaker||"";
    dialog.querySelector(".review-text").textContent=text;
    previous.disabled=index===0;
    next.disabled=index===lines.length-1;
  };
  const move=offset=>{
    const target=index+offset;
    if(target<0||target>=lines.length)return;
    index=target;
    showLine();
    if(document.activeElement===previous&&previous.disabled)(next.disabled?close:next).focus();
    if(document.activeElement===next&&next.disabled)(previous.disabled?close:previous).focus();
  };
  previous.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  close.onclick=()=>dialog.close();
  dialog.addEventListener("keydown",event=>{
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
      event.preventDefault();
      move(event.key==="ArrowLeft"?-1:1);
    }
  });
  dialog.addEventListener("close",()=>{
    dialog.remove();
    opener.focus();
  },{once:true});
  showLine();
  dialog.showModal();
}
function episodeProgressHTML(completed){
  const total=EPISODES.length;
  const previous=EPISODES[completed-1]?.[1];
  return `<div class="episode-progress">
    ${previous?`<p class="episode-finished">${esc(previous.number)}「${esc(previous.title)}」完了</p>`:""}
    <p class="episode-count"><strong>${completed} / ${total}</strong> エピソード完了</p>
    <progress aria-label="エピソードの進み具合" aria-valuetext="全${total}話中${completed}話完了" value="${completed}" max="${total}"></progress>
  </div>`;
}
function renderChapter(node){
  prepareSpecial(node);
  if(node.day)state.day=node.day;
  saveChapterStart(state);
  updateHud();
  const completed=EPISODES.findIndex(([id])=>id===state.nodeId);
  const stage=document.querySelector("#stage");
  stage.querySelector(".scene-content").innerHTML=`<section class="chapter-screen">${screenArtwork(state.nodeId,completed?"chapter_end":"chapter")}
    <div class="chapter-card"><p class="chapter-kicker">DAY ${esc(node.day)} · ${esc(node.number)}</p>
    <h1>${esc(node.title)}</h1><p class="chapter-subtitle">${esc(node.subtitle)}</p>
    ${episodeProgressHTML(completed)}<button class="btn primary" id="chapter-next">この章を始める</button></div></section>`;
  stage.onclick=()=>{state.nodeId=node.next;renderNode()};
  persist();
}
function renderTransition(node){
  prepareSpecial(node);
  // The card formerly advanced the date before the player had left Day 1.
  if(node.sceneCut==="dayEnd")applyEffects(state,node.meta);
  updateHud();
  const stage=document.querySelector("#stage");
  stage.querySelector(".scene-content").innerHTML=`<section class="transition-card${state.nodeId==="tr_day1_morning"?" exterior-opening":""}${node.sceneCut==="dayEnd"?" day-end-card":""}"><p>${esc(node.title)}</p><strong>${esc(node.subtitle)}</strong><button class="transition-next" type="button">次へ</button></section>`;
  stage.onclick=()=>{state.nodeId=node.next;renderNode()};
  persist();
}
function renderNode(){
  const stage=document.querySelector("#stage");
  if(!stage||stage.dataset.transitioning)return;
  const node=activeNode(); if(!node){toast("シナリオ読み込みエラー");title();return}
  const background=node.bg||state.currentBg||"年中組教室";
  if(node.type==="chapter")return renderScene(stage,node,background);
  const previous=stage.scenePosition;
  const next={day:node.meta?.day??state.day,period:node.meta?.period??state.period,place:scenePlace(background)};
  const timing=sceneTransition(previous,next,node.sceneCut);
  if(timing&&!settings.reducedMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    void transitionScene(stage,node,background,next,timing);
    return;
  }
  stage.scenePosition=next;
  if(timing)clearStageCast(stage);
  renderScene(stage,node,background);
}

function clearStageCast(stage){
  const content=stage.querySelector(".scene-content");
  content.replaceChildren();
  content.classList.remove("event-cg-active");
}

async function transitionScene(stage,node,background,next,timing){
  const content=stage.querySelector(".scene-content");
  const hud=stage.parentElement.querySelector(".hud");
  const veil=document.createElement("div");
  veil.className="scene-transition-veil";
  veil.setAttribute("aria-hidden","true");
  veil.onclick=event=>event.stopPropagation();
  stage.append(veil);
  stage.dataset.transitioning="true";
  stage.onclick=null;
  content.inert=true;
  hud.inert=true;
  const fade=(from,to,duration)=>veil.animate([{opacity:from},{opacity:to}],{duration,fill:"forwards",easing:"ease-in-out"}).finished;
  try{
    await Promise.all([
      fade(0,1,timing.out),
      prepareBackdrop(sceneBackdrop(background,state),assets.backgrounds)
    ]);
    if(!stage.isConnected)return;
    clearStageCast(stage);
    stage.scenePosition=next;
    renderScene(stage,node,background);
    if(timing.hold)await new Promise(resolve=>setTimeout(resolve,timing.hold));
    await fade(1,0,timing.in);
  }finally{
    delete stage.dataset.transitioning;
    content.inert=false;
    hud.inert=false;
    veil.remove();
  }
}

function renderScene(stage,node,background){
  const content=stage.querySelector(".scene-content");
  if(!node.eventCg)content.classList.remove("event-cg-active");
  if(node.type!=="chapter"&&node.round!=="decorate")setStageBackdrop(stage,background,!!stage.dataset.transitioning);
  if(node.type==="chapter"||node.type==="transition"){
    delete state.portraitPoses;
    delete state.portraitFocus;
    state.currentChars=[];
    return node.type==="chapter"?renderChapter(node):renderTransition(node);
  }
  if(node.type==="management"){setSceneAudio(node);return renderManagement(node);}
  if(node.type==="starCut")return renderStarCut(node);
  if(node.type==="misoCatch")return renderMisoStory(node);
  if(["briefing","contacts","shift","match","performance","finalResponse"].includes(node.type))return renderWorkday(node);
  if(node.type==="feedback"){setSceneAudio(node);return renderFeedback(node);}
  if(node.type==="report"){
    setSceneAudio(node);
    playOnce("report",entryCue(node,state.nodeId,0));
    return renderReport(node);
  }
  if(node.type==="endingLetters")return renderEndingLetters();
  const playerName=typeof state.playerName==="string"?state.playerName.trim():"";
  const nodeText=resolveNodeText(node).replace(/\{player(Name|Address)\}/g,(_token,kind)=>{
    if(kind==="Name")return playerName||CHARACTERS.player.name;
    return playerName?`${playerName}さん`:"職場体験の人";
  });
  state.applied ||= [];
  const firstVisit=!state.applied.includes(state.nodeId);
  if(firstVisit&&node.meta){applyEffects(state,node.meta)} if(firstVisit&&node.effects){applyEffects(state,node.effects)}
  if(firstVisit&&node.evaluateAuto&&!state.records.some(r=>r.choiceId===state.nodeId))addEvaluation(state,{eventId:state.eventId,choiceId:state.nodeId,action:"シナリオ行動",appropriate:true,...node.evaluateAuto});
  if(firstVisit)state.applied.push(state.nodeId);
  if(!state.read.includes(state.nodeId))state.read.push(state.nodeId);
  const character=CHARACTERS[node.speaker]||CHARACTERS.narrator;
  const speaker={...character,name:node.anonymousSpeaker?"？":node.speaker==="player"&&playerName?playerName:character.name};
  const pages=dialoguePages(nodeText);
  const cursor=state.pageCursor?.id===state.nodeId?Math.min(state.pageCursor.index,pages.length-1):0;
  const pageId=state.nodeId+":"+cursor;
  if(!node.choices&&!state.backlog.some(item=>item.nodeId===pageId)){
    state.backlog.push({speaker:speaker.name,text:pages[cursor],nodeId:pageId});
  }
  if(state.backlog.length>500)state.backlog.shift();
  if(firstVisit&&state.nodeId==="steak_09")audio.clearEffects();
  setSceneAudio(node,cursor);
  if(firstVisit&&state.nodeId==="fight_05")audio.duck();
  updateHud({quiet:silentDialogue(state.nodeId)||Boolean(firstVisit&&entryCue(node,state.nodeId,cursor))});
  stage.classList.toggle("shake",firstVisit&&!!node.shake&&!settings.reducedMotion);
  if(firstVisit&&node.shake)setTimeout(()=>stage.classList.remove("shake"),600);
  playSceneCue(node,cursor,firstVisit);
  const cast=node.chars??state.currentChars??[];
  state.currentChars=cast;
  const idOf=character=>typeof character==="string"?character:character.id;
  const costumes=partyCostumes(node);
  const actors=costumes.length
    ?[...costumes,...cast.filter(character=>!["santa","breaker","yamaken","yamaken_reindeer","nishida_santa"].includes(idOf(character)))]
    :cast.filter(character=>idOf(character)!=="children");
  const speaking=portraitSpeaker(node.speaker);
  const speakerIndex=actors.findIndex(character=>idOf(character)===speaking);
  if(illustratedCharacters.includes(speaking)){
    const current=actors[speakerIndex];
    const descriptor=typeof current==="object"?current:{};
    const portrait={...descriptor,id:speaking,
      expressionAtBurden:node.expressionAtBurden??descriptor.expressionAtBurden,
      anonymous:node.anonymousSpeaker||descriptor.anonymous};
    if(speakerIndex>=0)actors[speakerIndex]=portrait;
    else{
      actors.push(portrait);
      if(!costumes.some(actor=>actor.id===speaking))state.currentChars=[...cast,speaking];
    }
  }
  const location=`${state.day}:${scenePlace(background)}`;
  const sameScene=state.portraitPoses?.scene===(node.portraitScene??location);
  const prior=sameScene?state.portraitFocus:null;
  const addressed=addressedPortrait(node,SCENARIO[node.next],actors.map(idOf).filter(id=>illustratedCharacters.includes(id)),prior,state.nodeId);
  if(illustratedCharacters.includes(addressed)&&!actors.some(actor=>idOf(actor)===addressed)){
    actors.push(addressed);
    state.currentChars=[...state.currentChars,addressed];
  }
  const chars=retainPortraitPoses(state,{...node,speaker:speaking},actors.filter(character=>idOf(character)!=="children"),location);
  const shot=portraitShot(chars,addressed??node.speaker,prior,state.nodeId);
  state.portraitFocus=shot.focus;
  const nextNodes=node.choices?.flatMap(choice=>choice.check?[choice.check.success,choice.check.fail]:[choice.next])??[node.next];
  for(const id of new Set(nextNodes)){
    const upcoming=SCENARIO[id];
    if(!upcoming)continue;
    const speakerId=portraitSpeaker(upcoming.speaker);
    const portrait=partyCostumes(upcoming).find(actor=>actor.id===speakerId)
      ??{id:speakerId,expression:upcoming.expression??state.portraitPoses.poses[speakerId]};
    warmSprite(portraitSource(portrait).entry);
  }
  const choosing=Boolean(node.choices)&&cursor===pages.length-1;
  stage.onchange=null;
  const eventCg=choosing?null:assets.events?.[node.eventCg];
  updateConversation(content,shot,`${node.hideProblemPanel?"":problemHTML()}${choosing?choicesHTML(node,pages[cursor]):dialogueHTML(speaker,node)}`,eventCg);
  stage.onclick=e=>{if(e.target.closest(".problem-panel"))return;const choice=e.target.closest(".choice");if(choice)return choose(node,choice.dataset.id);if(!choosing)advance(node,cursor,pages.length)};
  if(!choosing){
    stage.querySelector(".dialogue-review-btn").onclick=openDialogueReview;
    startTyping(pages[cursor]);
  }
  persist();
}
function warmSprite(path){
  if(path&&!spriteCache.has(path)){
    const image=new Image();
    image.src=path;
    spriteCache.set(path,image.decode().catch(()=>{}));
  }
  return spriteCache.get(path);
}

function updateConversation(content,{focus,portraits},markup,eventCg){
  const previousArt=content.querySelector(".event-cg:not(.event-cg-leaving)");
  let layer=content.querySelector(":scope > .portrait-plane");
  if(!layer){
    layer=document.createElement("div");
    layer.className="character-layer portrait-plane";
  }
  for(const child of [...content.children])if(child!==layer)child.remove();
  if(!layer.isConnected)content.append(layer);

  layer.dataset.count=portraits.length;
  const previous=new Map([...layer.children].map(element=>[element.dataset.character,element]));
  const template=document.createElement("template");
  template.innerHTML=portraits.map(characterHTML).join("");
  const next=[...template.content.children].map((incoming,index)=>{
    const key=incoming.dataset.character;
    const actor=portraits[index];
    const geometry=portraitSize(key==="breaker"&&actor.expression?.startsWith("santa_")?"breaker_santa":key);
    const current=previous.get(key);
    const oldImage=current?.querySelector("img");
    const newImage=incoming.querySelector("img");
    const element=Boolean(oldImage)===Boolean(newImage)&&current?current:incoming;
    const src=newImage?.getAttribute("src");
    if(src&&element===current){
      element.dataset.requested=src;
      oldImage.alt=newImage.alt;
      if(oldImage.getAttribute("src")!==src)warmSprite(src)?.then(()=>{
        if(element.isConnected&&element.dataset.requested===src)oldImage.src=src;
      });
    }else if(src)warmSprite(src);
    const offsets=portraits.length===3?[23,49,76]:portraits.length===2?[35,65]:[50];
    element.dataset.expression=incoming.dataset.expression;
    element.classList.toggle("is-focus",actor.id===focus);
    element.style.setProperty("--portrait-x",offsets[index]+"%");
    element.style.setProperty("--sprite-width",geometry.width);
    element.style.setProperty("--sprite-height",geometry.height);
    element.style.setProperty("--sprite-foot",geometry.foot);
    element.style.setProperty("--sprite-fit",geometry.fit);
    return element;
  });
  for(const element of previous.values())if(!next.includes(element))element.remove();
  next.forEach((element,index)=>{if(layer.children[index]!==element)layer.insertBefore(element,layer.children[index]??null);});
  content.insertAdjacentHTML("beforeend",markup);
  renderEventCg(content,eventCg,previousArt);
}

function renderEventCg(content,event,previousArt){
  content.classList.toggle("event-cg-active",Boolean(event?.path));
  if(!event?.path){
    if(previousArt?.classList.contains("event-cg-fade")&&!settings.reducedMotion){
      previousArt.classList.add("event-cg-leaving");
      previousArt.setAttribute("aria-hidden","true");
      previousArt.addEventListener("animationend",()=>previousArt.remove(),{once:true});
      content.prepend(previousArt);
    }
    return;
  }
  if(previousArt?.dataset.path===event.path){
    content.prepend(previousArt);
    return;
  }
  const frame=document.createElement("div");
  frame.className=event.fade&&!settings.reducedMotion?"event-cg event-cg-fade":"event-cg";
  frame.dataset.path=event.path;
  const image=new Image();
  image.alt=event.label;
  image.onerror=()=>{
    if(!frame.isConnected)return;
    frame.remove();
    content.classList.remove("event-cg-active");
  };
  frame.append(image);
  content.prepend(frame);
  image.src=event.path;
}
function setStageBackdrop(stage,location,immediate=false){
  stage.scenePosition={...stage.scenePosition,place:scenePlace(location)};
  state.currentBg=location;
  showBackdrop(stage.querySelector(".scene-background"),sceneBackdrop(location,state),assets.backgrounds,immediate||settings.reducedMotion);
}
function partyCostumes(node){
  const cast=[];
  if(node.santaPose)cast.push({id:"breaker",expression:"santa_"+node.santaPose,explicitExpression:true});
  if(node.reindeerPose)cast.push({id:"yamaken",costume:"reindeer",expression:node.reindeerPose,explicitExpression:true});
  if(node.nishidaPose)cast.push({id:"nishida",costume:"santa",expression:node.nishidaPose,explicitExpression:true});
  return cast;
}
function portraitSource(character){
  const descriptor=typeof character==="string"?{id:character}:character;
  const {id,expressionAtBurden}=descriptor;
  const expression=expressionAtBurden&&(state?.burden?.[id]??0)>=expressionAtBurden.minimum
    ?expressionAtBurden.expression:descriptor.expression??"normal";
  const reindeer=id==="yamaken"&&descriptor.costume==="reindeer";
  const nishidaSanta=id==="nishida"&&descriptor.costume==="santa";
  const assetId=reindeer?"yamaken_reindeer":nishidaSanta?"nishida_santa":id;
  const costume=id==="breaker"&&expression.startsWith("santa_");
  const registered=assets.characters?.[assetId]||{};
  const entry=registered[expression]??registered[costume?"santa_normal":"normal"];
  return {id,assetId,expression,entry,costume};
}
function characterHTML(character){
  const {id,assetId,expression,entry,costume}=portraitSource(character);
  const ch=CHARACTERS[assetId]||{name:id,face:"◇"};
  const expressionLabel=costume?expression.slice("santa_".length):expression;
  const displayName=character.anonymous?"？":costume?CHARACTERS.santa.name:ch.name;
  if(costume&&!entry)return characterHTML("santa");
  const labels={normal:"ふつう",happy:"喜び",cheerful:"楽しげ",frustrated:"悔しい",angry:["okuba","ham","volde","akane"].includes(id)?"激怒":"怒り",
    surprised:"驚き",sorry:"申し訳ない",confident:"自信満々",laughing:"爆笑",laugh:"爆笑",excited:"わくわく",blank:"ぽかん",confused:"困惑",awkward:"苦笑い",eating:"食事中",crying:"大泣き",thinking:"思考中",troubled:"困っている",mocking:"冷笑",embarrassed:"照れ",delighted:"ご満悦",scolding:"注意",kind:"優しい笑顔"};
  if(illustratedCharacters.includes(id)&&entry)return `<div class="standee illustrated-standee" data-character="${esc(assetId)}" data-expression="${esc(expression)}">
    <img class="character-sprite" src="${esc(entry)}" alt="${esc(displayName)}（${esc(labels[expressionLabel]??labels.normal)}）" onerror="this.remove()">
    <span class="face">${ch.face}</span><b>${esc(displayName)}</b></div>`;
  return `<div class="standee" data-character="${esc(assetId)}" data-expression="${esc(expression)}">${entry?`<img src="${esc(entry)}" alt="${esc(displayName)}・${esc(expression)}" style="width:100%;height:100%;object-fit:contain" onerror="this.remove()">`:""}<span class="face">${ch.face}</span><b>${esc(displayName)}</b>${assetId==="yamaken_reindeer"||assetId==="nishida_santa"?"":`<small>${esc(expression)}</small>`}</div>`;
}
function dialogueHTML(s,node){
  return `<div class="dialogue-shell">${s.name?`<div class="nameplate">${esc(s.name)}</div>`:""}
    <div class="dialogue ${node.thought?"thought":""}">
      <span class="dialogue-text${node.letterText?" letter-excerpt":""}"></span>
      <div class="dialogue-controls">
        <button type="button" class="dialogue-review-btn" ${previousDialogue().length?"":"disabled"}>← 前のセリフ</button>
        <span class="advance-hint"><span class="keyboard-hint">クリック / Enter</span><span class="touch-hint">タップで進む</span></span>
      </div>
    </div></div>`;
}
function choicesHTML(node,context){return `<div class="choices" role="group" aria-label="選択肢">${context?`<p class="choice-context">${esc(context)}</p>`:""}${node.choices.map((x,i)=>`<button class="choice" data-id="${x.id}"><small>${i+1}</small>　${esc(x.label)}</button>`).join("")}</div>`}
function problemHTML(){
  const maximum=40;
  const rows=Object.entries(state.problem).map(([id,level])=>{
    const name=esc(CHARACTERS[id].name);
    const filled=Math.min(maximum,Math.max(0,level));
    const valueText=level>maximum?`${level}（ゲージ表示上限 ${maximum}）`:`${level} / ${maximum}`;
    return `<div class="problem-row"><span>${name}</span><div>
      <div class="meter" role="meter" aria-label="${name}の問題児レベル" aria-valuemin="0" aria-valuemax="${maximum}" aria-valuenow="${filled}" aria-valuetext="${valueText}">
        <i style="width:${filled/maximum*100}%"></i>
      </div><small>${esc(level)}</small></div></div>`;
  });
  return `<details class="problem-panel"><summary>問題児レベル</summary>${rows.join("")}</details>`;
}
function startTyping(text){clearInterval(typing.timer);typing={active:false,fullText:text,timer:null};const el=document.querySelector(".dialogue-text");if(!el)return;if(settings.textSpeed<=0){el.textContent=text;return}let index=0;typing.active=true;typing.timer=setInterval(()=>{index+=1;el.textContent=text.slice(0,index);if(index>=text.length)finishTyping()},Math.max(8,settings.textSpeed))}
function finishTyping(){clearInterval(typing.timer);typing.active=false;const el=document.querySelector(".dialogue-text");if(el)el.textContent=typing.fullText}
function advance(node,cursor=0,count=1){
  if(typing.active){finishTyping();return;}
  if(cursor+1<count){
    if(!silentDialogue(state.nodeId)&&!entryCue(node,state.nodeId,cursor+1))playSE("advance");
    state.pageCursor={id:state.nodeId,index:cursor+1};renderNode();return;
  }
  if(!node.next)return;
  const next=SCENARIO[node.next];
  if(!silentDialogue(state.nodeId)&&!silentDialogue(node.next)&&!entryCue(next??{},node.next,0))playSE("advance");
  delete state.pageCursor;
  state.nodeId=node.next;
  renderNode();
}
function choose(node,id){
  delete state.pageCursor;
  const choice=node.choices.find(x=>x.id===id);if(!choice)return;let result=null,next=choice.next;
  if(choice.check){result=resolveCheck({state,key:choice.check.key,baseRate:choice.check.baseRate,support:choice.check.support,specific:choice.check.specific});next=result.success?choice.check.success:choice.check.fail}
  if(choice.effects)applyEffects(state,choice.effects);
  if(choice.evaluate)addEvaluation(state,{eventId:state.eventId,target:choice.evaluate.target,choiceId:choice.id,action:choice.label,result,...choice.evaluate});
  state.history.push({eventId:state.eventId,choiceId:choice.id,label:choice.label,result});state.nodeId=next;
  if(result){observeProblem(true);playSE(result.success?"success":"failure");}
  else playSE("select");
  persist();renderNode();
}

function renderMisoStory(node){
  clearInterval(typing.timer);
  typing.active=false;
  prepareSpecial(node);
  updateHud();
  const stage=document.querySelector("#stage");
  stage.onclick=null;
  stage.onchange=null;
  stage.classList.remove("shake");
  const section=document.createElement("section");
  section.className="miso-game miso-story";
  stage.querySelector(".scene-content").replaceChildren(section);
  mountMiso(section,{
    story:true,seed:(state.seed??0)^0x4d49534f,saved:state.misoResult,assets,cue:playSE,
    onResult(result){applyMisoStoryResult(state,result);persist();},
    onExit(){state.nodeId=node.next;renderNode();}
  });
  persist();
}

function renderStarCut(node){
  clearInterval(typing.timer);
  typing.active=false;
  prepareSpecial(node);
  updateHud();
  const stage=document.querySelector("#stage");
  stage.onclick=null;
  stage.onchange=null;
  stage.classList.remove("shake");
  const section=document.createElement("section");
  section.className="star-game";
  stage.querySelector(".scene-content").replaceChildren(section);
  renderStarCutGame(section,{
    result:state.starCut,
    onFinish(result){
      if(!applyStarCutResult(state,result))return;
      if(result.closed&&result.score>=80)playOnce("star-cut:success","success");
      renderNode();
    },
    onContinue(){
      state.nodeId=node.results[state.starCut.grade]??node.next;
      renderNode();
    }
  });
  persist();
}

function renderManagement(node){
  clearInterval(typing.timer);
  typing.active=false;
  const round=beginManagement(state,node.round);
  const stage=document.querySelector("#stage");
  stage.classList.remove("shake");
  stage.onclick=null;
  stage.querySelector(".scene-content").innerHTML='<section class="management-panel" aria-labelledby="management-title"></section>';
  const panel=stage.querySelector(".management-panel");
  const refresh=({focus,keepScroll=false,anger=false}={})=>{
    const scroll=keepScroll?panel.scrollTop:0;
    panel.innerHTML=managementHTML(state,round,assets);
    panel.scrollTop=scroll;
    if(focus)panel.querySelector(focus)?.focus({preventScroll:true});
    if(anger){
      playSE("okuba_anger");
      if(!settings.reducedMotion){
        stage.classList.add("shake");
        setTimeout(()=>stage.classList.remove("shake"),600);
      }
    }
    updateHud({quiet:anger});
  };
  wireManagement(panel,state,round,{
    refresh,save:()=>persist(),
    continueStory:()=>{state.nodeId=node.next;renderNode()}
  });
  refresh();
  persist();
}

function renderWorkday(node){
  prepareSpecial(node);
  clearInterval(typing.timer);
  typing.active=false;
  const stage=document.querySelector("#stage");
  stage.onclick=null;
  stage.classList.remove("shake");
  const children=Object.keys(state.problem);
  const name=id=>CHARACTERS[id]?.name??id;
  const button=(label,action,disabled=false)=>`<button type="button" class="btn" data-act="${esc(action)}" ${disabled?"disabled":""}>${esc(label)}</button>`;
  const list=log=>{
    const cast=illustratedCharacters.flatMap(id=>{
      if(!assets.characters?.[id]?.normal)return [];
      const reactions=log.flatMap(line=>line.portrait?.id===id?[line.portrait]:line.speaker===id?[line]:[]);
      const reaction=reactions.findLast(line=>line.anger||line.expression)??reactions.at(-1);
      return reaction?[{id,expression:reaction.anger?"angry":reaction.expression}]:[];
    });
    const actors=retainPortraitPoses(state,{chars:cast,portraitScene:node.portraitScene},cast,`${state.day}:${state.currentBg}`);
    const focus=log.findLast(line=>cast.some(actor=>actor.id===(line.portrait?.id??line.speaker)));
    const portraits=portraitShot(actors,focus?.portrait?.id??focus?.speaker,null).portraits.map(characterHTML);
    const lines=log.map(line=>`<p class="workday-line">${line.speaker!=="narrator"?`<strong>${esc(name(line.speaker))}</strong>　`:""}${esc(line.text)}</p>`).join("");
    return portraits.length?`<div class="workday-reaction"><div class="workday-portraits">${portraits.join("")}</div><div>${lines}</div></div>`:lines;
  };
  const shift=node.type==="shift"?openShift(state,node.round):null;
  const match=node.type==="match"?openMatch(state):null;
  const finalRound=node.type==="finalResponse"?openFinalResponse(state):null;
  const selection=state.contactsDraft??=[];
  const skillHint={
    okuba:"料理と段取りが得意。星を折る作業では手が止まりやすい。",
    obenjo:"自由な工作は得意。数や形を指定すると違うものを作ることがある。",
    katana:"手を動かすのは早い。指示と違う場所で作業することがある。",
    teaver:"声がよく通る。合図係やパスが得意。",
    ham:"箱運びが得意。頼みが重なると自分の仕事が後回しになる。",
    volde:"色や置く場所にすぐ気づく。奥歯くんとは言い合いになることも。",
    hustler:"機械や照明は得意。同じ作業にはすぐ飽きる。",
    akane:"段取りを覚えるのが得意。自分の出番も欲しい。"
  };
  function render({quiet=false}={}){
    if(shift){
      state.musicTrack=shift.phase==="work"&&Object.keys(shift.issues??{}).length
        ?"trouble":shift.id==="decorate"?"seniors":"daily";
      audio.setTrack(state.musicTrack);
    }
    if(shift?.id==="decorate"){
      setStageBackdrop(stage,shift.result?"飾り付け後のクリスマス会場":"飾り付け前のクリスマス会場");
    }
    const scroll=stage.querySelector(".management-panel")?.scrollTop??0;
    let heading,body;
    if(node.type==="briefing"){
      heading="職場体験の進め方";
      body="<p>園児の得意なことを見て担当を決めます。作業が始まると、困りごとが起きることがあります。</p><p>一回対応すると時間が進み、ほかの作業も動きます。</p>"+button("担任メモ付き名簿を見る","roster")+button("教室へ向かう","next");
    }else if(node.type==="contacts"){
      heading="保護者へ連絡する二人を選ぶ";
      body=`<p>ケーキの材料を持ってくる七人から二人（${selection.length} / 2）</p>`+
        `<div class="workday-controls">${children.filter(id=>id!=="akane").map(id=>`<label><input type="checkbox" data-child="${id}" ${selection.includes(id)?"checked":""} ${selection.length===2&&!selection.includes(id)?"disabled":""}> ${name(id)}</label>`).join("")}</div>`+
        button("この二人の保護者へ連絡する","contact",selection.length!==2);
    }else if(node.type==="performance"){
      heading="クリスマス会の出し物";
      body="<p>前田くんが司会。どれをやることにする？</p>"+Object.entries(PERFORMANCES).map(([id,label])=>button(label,"show:"+id)).join("");
    }else if(finalRound){
      heading="ケーキのあと、会場で";
      body=`<p>ももさんが落ちた皿を下げ、通路を空けました。今声をかけられるのはあと <strong>${finalRound.left} 回</strong>。</p>
      <p>${finalRound.original?"飾り付けのときの言い合いが蒸し返されています。":""}
      ${finalRound.ham&&!finalRound.used.includes("ham")?"ハムくんに頼み事が集中。":""}${finalRound.akane&&!finalRound.used.includes("akane")?"あかねくんはまだ持ち場に戻れていません。":""}</p>
      <section aria-live="polite">${list(finalRound.log)}</section>`;
      if(node.santaPose)body=`<div class="workday-reaction"><div class="workday-portraits">${partyCostumes(node).slice(0,1).map(characterHTML).join("")}</div><div>${body}</div></div>`;
      body+=finalRound.left?`<div class="workday-controls">${finalOptions(finalRound).map(([id,label])=>button(label,"final:"+id)).join("")}</div>`:button("サンタさんに任せる","next");
    }else if(shift){
      const {title,minutes,stepMinutes}=SHIFT[shift.id];
      heading=title;
      const roster=(role,job)=>`<label>${role==="owner"?"担当":"補助"} <select data-job="${job.id}" data-role="${role}">
        <option value="">${role==="owner"?"園児を選ぶ":"なし"}</option>
        ${children.map(id=>`<option value="${id}" ${job[role]===id?"selected":""} ${job[role]!==id&&shift.jobs.some(j=>j.owner===id||j.helper===id)?"disabled":""}>${name(id)}</option>`).join("")}</select></label>`;
      body=`<p><strong>園内時間　残り ${shift.left*stepMinutes} 分</strong> / ${minutes} 分　${shift.jobs.filter(j=>j.count>=j.target).length} / ${shift.jobs.length} 作業完了</p>`;
      if(shift.id==="decorate")body+=`<p>使える星 ${shift.available} 個 ／ 輪飾り ${shift.rings} 本</p>`;
      body+=`<p>${shift.id==="craft"?"窓と舞台に使う飾りを用意。時間切れか全作業の完了で終了。":shift.id==="decorate"?"昨日の飾りを取り付け、LEDを確認。時間切れか全作業の完了で終了。":"残っている準備から進めよう。時間が余れば、開演前の仕上げまでできます。"}</p>`;
      if(shift.setback)body+=`<p>持ち越し　${esc(shift.setback)}</p>`;
      if(shift.id==="party"&&state.flags.starMount&&shift.jobs.find(j=>j.id==="lights").count<4)body+="<p>持ち越し　巨大な星の照明。配線を増やしたため、照明を優先して合図を合わせる必要があります。</p>";
      if(shift.phase==="assign"&&shift.id!=="party"){
        body+=stepMinutes>1
          ?`<p>担当を決めている間は時間が進みません。作業開始で最初の ${stepMinutes} 分が進みます。</p>`
          :"<p>担当を決めている間は時間が進みません。</p>";
        if(shift.id==="craft")body+="<p>星は形をそろえる作業。輪飾りは同じ手順の繰り返し。舞台の飾りは自由に作れます。</p>";
        if(shift.id==="decorate")body+="<p>LED担当はハスラーくんとたかお先生。最初に優先する作業を選べます。</p>";
        body+=`<details><summary>園児たちの得意なこと</summary><ul>${children.map(id=>`<li><strong>${name(id)}</strong>　${skillHint[id]}</li>`).join("")}</ul></details>`;
      }
      body+=`<div class="management-jobs">${shift.jobs.map(job=>`<fieldset class="management-task"><legend>${esc(job.title)}</legend>
        <p>${job.count} / ${job.target}　${job.released?"切り上げ":job.count>=job.target?"完了":""}</p><progress aria-label="${esc(job.title)}の進捗" value="${job.count}" max="${job.target}"></progress>
        <div class="management-roles">${shift.phase==="assign"&&shift.id!=="party"?(job.lead?`<p>担当は${name(job.lead)}で固定</p>`:roster("owner",job))+roster("helper",job):esc([job.owner,job.helper].filter(Boolean).map(name).join(" ＋ "))}</div>
        ${job.owner?button(name(job.owner)+"の名簿","roster:"+job.owner):""}
        ${Object.values(shift.issues).filter(i=>i.job===job.id).map(i=>`<p>${name(i.id)}が作業を止めています。</p>`).join("")}</fieldset>`).join("")}</div>`;
      if(shift.phase==="assign"&&shift.id==="party"){
        body+=button("残りの準備を見る","start");
      }else if(shift.phase==="assign"){
        body+=`<p><label>最初に優先する作業 <select data-priority>${shift.jobs.map(j=>`<option value="${j.id}" ${j.id===shift.priority?"selected":""}>${esc(j.title)}</option>`).join("")}</select></label></p>`+
          (shift.id==="decorate"?`<p><label>入口の飾り方 <select data-layout><option value="広げる" ${shift.layout==="広げる"?"selected":""}>星を左右に広げる</option><option value="集める" ${shift.layout==="集める"?"selected":""}>星を中央に集め、両側は輪飾りにする</option></select></label></p>`:"")+
          button(shift.id==="party"?"残りの準備を確認する":"作業を始める","start",shift.jobs.some(j=>!j.owner));
      }else{
        body+=`<section aria-label="今回の会話" aria-live="polite">${list(shift.log)}</section>`;
        const checks=partyCheckOptions(shift);
        const checkPanel=checks.length?`<fieldset class="management-task"><legend>開演前の仕上げ</legend>
          <p>あと ${Math.min(shift.left,2-(shift.finalChecks?.length??0),checks.length)} 回。1回につき園内時間が ${stepMinutes} 分進みます。</p>
          <div class="workday-controls">${checks.map(({id,label})=>button(label,"party-check:"+id)).join("")}</div></fieldset>`:"";
        if(shift.phase==="result"){
          body+=checkPanel;
          body+=`<p>先生への引き継ぎ　${esc(shift.result.handoff.join("、")||"なし")}</p>
            ${shift.result.cut?.length?`<p>切り上げ　${esc(shift.result.cut.join("、"))}</p>`:""}
            <p>残った困りごと　${esc(shift.result.pending.map(i=>name(i.id)).join("、")||"なし")}</p>
            <p>主な事件　${esc(shift.incidents.join(" ／ ")||"なし")}</p>`+button(shift.id==="party"?"開演へ進む":"物語を進める","next");
        }else{
          body+=`<p>あと ${shift.left} 回行動できます。1回につき園内時間が ${stepMinutes} 分進み、その間も全員が作業します。</p>`;
          if(shift.id==="decorate"&&!shift.senior)body+="<p>年長組へのお願いは一度だけ。助けてもらっても、指示の受け取り方までは変わりません。</p>";
          const options=shiftOptions(state,shift);
          const targets=[...new Set(options.map(o=>o.child).filter(Boolean))];
          const target=targets.includes(shift.focus)?shift.focus:"";
          body+=`<p><label>様子を見る園児 <select data-focus-child><option value="">全員</option>
            ${targets.map(id=>`<option value="${id}" ${id===target?"selected":""}>${name(id)}</option>`).join("")}</select></label></p>
            ${target?button(name(target)+"の名簿","roster:"+target):""}
            <div class="workday-controls">${options.filter(o=>!target||!o.child||o.child===target).map(o=>button(o.label,"work:"+o.key)).join("")}</div>`+checkPanel;
        }
      }
    }else{
      heading="年中組ミニサッカー";
      body=`<p>スコア ${match.score.join(" − ")} ／ 残り ${4-match.turn} プレー</p>`+list(match.log);
      if(match.phase==="team"){
        body+="<p>同じ子への指示が続くと、相手に次の動きを読まれます。</p><div class=workday-controls>"+
          children.map(id=>`<label><input type="checkbox" data-team="${id}" ${match.team.includes(id)?"checked":""} ${match.team.length===4&&!match.team.includes(id)?"disabled":""}> ${name(id)}</label>`).join("")+"</div>"+
          button("四人でキックオフ","kickoff",match.team.length!==4);
      }else if(match.phase==="play"){
        body+=`<p><strong>いまの状況</strong>　${esc(matchField(match).label)}</p>`;
        body+=match.team.filter(id=>id!=="ham"||match.pants!=="after").map(id=>button(matchPlayLabel(match,id),"play:"+id)).join("");
      }else if(match.phase==="pants"){
        body+=button("たかお先生と替えを探す","pants:teacher")+button("あかねくんに替えを探してもらう","pants:akane")+button("試合後に着替えてもらう","pants:after");
      }else{
        body+=`<p><strong>${match.score[0]===match.score[1]?"引き分け":match.score[0]>match.score[1]?"勝ち":"負け"}</strong></p>`+button("試合を終える","next");
      }
    }
    stage.querySelector(".scene-content").innerHTML=`<section class="management-panel workday-scene" data-mode="${node.type}" aria-label="${esc(heading)}"><div class="management-inner"><h2>${esc(heading)}</h2>${body}</div></section>`;
    stage.querySelector(".management-panel").scrollTop=scroll;
    updateHud({quiet});
    persist();
  }
  stage.onchange=e=>{
    const {job,role,child,team,priority,layout,focusChild}=e.target.dataset;
    if(job)setJob(shift,job,role,e.target.value);
    if(priority!==undefined)shift.priority=e.target.value;
    if(layout!==undefined)shift.layout=e.target.value;
    if(focusChild!==undefined)shift.focus=e.target.value;
    if(child){const index=selection.indexOf(child);if(index<0&&selection.length<2)selection.push(child);else if(index>=0)selection.splice(index,1);}
    if(team){const index=match.team.indexOf(team);if(index<0&&match.team.length<4)match.team.push(team);else if(index>=0)match.team.splice(index,1);}
    render();
  };
  stage.onclick=e=>{
    const action=e.target.closest("[data-act]")?.dataset.act;
    if(!action)return;
    const part=action.slice(action.indexOf(":")+1);
    if(action==="roster"||action.startsWith("roster:")){
      openRoster(action==="roster"?null:part);
      return;
    }
    if(action==="next"||(action==="contact"&&contactFamilies(state,selection))||action.startsWith("show:")){
      if(action.startsWith("show:")){
        state.flags.performance=part;
        state.flags.showPose=part==="pose";
        state.flags.showQuiz=part==="quiz";
        state.flags.showSong=part==="song";
      }
      playSE("select");
      stage.onchange=null;
      state.nodeId=node.next;
      renderNode();
      return;
    }
    let changed=false;
    if(action==="start")changed=startShift(state,shift);
    if(action.startsWith("work:"))changed=advanceShift(state,shift,part);
    if(action.startsWith("party-check:"))changed=completePartyCheck(state,shift,part);
    if(action==="kickoff"&&match.team.length===4){
      match.phase="play";
      match.log=[{speaker:"akane",text:"四回プレーしたら終了！ 点が多いほうの勝ちね。"}];
      changed=true;
    }
    if(action.startsWith("play:"))changed=playMatch(state,match,part);
    if(action.startsWith("pants:"))changed=handlePants(state,match,part);
    if(action.startsWith("final:"))changed=respondFinal(state,finalRound,part);
    const currentLog=changed?(shift?.log??match?.log??finalRound?.log??[]):[];
    for(const line of currentLog)state.backlog.push({speaker:name(line.speaker),text:line.text,nodeId:state.nodeId});
    if(state.backlog.length>500)state.backlog.splice(0,state.backlog.length-500);
    const hasCue=currentLog.some(cue=>cue.se||cue.anger);
    const matchResult=action.startsWith("play:")&&changed?match.rolls?.["kick:"+(match.turn-1)]:null;
    render({quiet:hasCue||Boolean(matchResult)});
    if(changed&&!hasCue)playSE(matchResult?(matchResult.success?"success":"failure"):"select");
    for(const cue of currentLog){
      if(cue.se)playSE(cue.se);
      if(cue.anger){
        playSE("okuba_anger");
        if(!settings.reducedMotion){stage.classList.add("shake");setTimeout(()=>stage.classList.remove("shake"),600);}
      }
    }
  };
  render();
}

function renderFeedback(node){
  const pages=staffConversation(state).flatMap(line=>dialoguePages(line.text).map(text=>({...line,text})));
  const index=Number.isInteger(state.feedbackPage)
    ? Math.max(0,Math.min(state.feedbackPage,pages.length-1))
    : 0;
  const stage=document.querySelector("#stage");
  const speaker=CHARACTERS[pages[index].speaker];
  const pageId=`${state.nodeId}:${index}`;
  if(!state.applied?.includes(pageId)){
    state.applied ??= [];
    state.applied.push(pageId);
    state.backlog.push({speaker:speaker.name,text:pages[index].text,nodeId:pageId});
    if(state.backlog.length>500)state.backlog.shift();
  }
  updateHud();
  const {speaker:id,expression}=pages[index];
  updateConversation(stage.querySelector(".scene-content"),{focus:id,portraits:[{id,expression}]},dialogueHTML(speaker,node));
  stage.querySelector(".dialogue-review-btn").onclick=openDialogueReview;
  stage.onclick=()=>{
    if(typing.active){finishTyping();return}
    playSE("advance");
    if(index+1<pages.length){
      state.feedbackPage=index+1;
    }else{
      delete state.feedbackPage;
      state.nodeId=node.next;
    }
    renderNode();
  };
  startTyping(pages[index].text);
  persist();
}
function renderReport(node){
  const {grades,overall}=normalizedGrades(state),stage=document.querySelector("#stage");
  const completion=Math.max(1,Math.round(state.progress));
  stage.querySelector(".scene-content").innerHTML=`<div class="modal-layer"><article class="modal report"><p class="eyebrow" style="color:#8b3040;text-align:center">NEXUS幼稚園</p><h2>職場体験評価表</h2><div class="report-grid">${Object.entries(grades).map(([k,v])=>`<span>${k}</span><b class="stars">${"★".repeat(v)}${"☆".repeat(5-v)}</b>`).join("")}<span>総合評価</span><b>${overall} / 5</b><span>クリスマス会の完成度</span><b>${completion}%</b></div><div class="report-footer"><button class="btn primary" id="report-next">手紙を読む</button><span class="report-stamp">やまけん承認</span></div></article></div>`;
  stage.querySelector(".report-grid").insertAdjacentHTML("afterend",managementSummaryHTML(state));
  const shifts=Object.values(state.shifts??{}).filter(shift=>shift.result);
  if(shifts.length)stage.querySelector(".report-grid").insertAdjacentHTML("afterend",
    `<section class="management-summary"><h3>作業の記録</h3><ul>${shifts.map(shift=>`<li>${esc(SHIFT[shift.id].title)}　${shift.result.done} / ${shift.jobs.length} 完了</li>`).join("")}</ul></section>`);
  document.querySelector("#report-next").onclick=()=>{state.nodeId=node.next;renderNode()};persist();
}
function renderEndingLetters(){
  if(state.completed){audio.setTrack(null,{hard:true});finishGame();return;}
  const index=state.letterIndex??0;
  const letter=ENDING_LETTERS[index];
  const parts=letter.text.split("\n\n");
  const page=letter.final?state.letterParagraph??0:parts.length-1;
  const lastPage=page>=parts.length-1;
  const punchline=letter.final&&lastPage;
  state.musicTrack=punchline?null:"ending";
  audio.setTrack(state.musicTrack,{hard:punchline});
  const letterCue=`letter:${index}:${page}`;
  if(punchline&&!state.heardAudio?.includes(letterCue))audio.clearEffects();
  playOnce(letterCue,punchline?"punchline":"paper",punchline?{delay:.47}:undefined);
  let screen=document.querySelector("#letter");
  if(!screen){
    app.insertAdjacentHTML("beforeend",`<section class="letter-screen" id="letter">
      <div class="scene-background" aria-hidden="true"></div><div class="letter-reader"></div><div class="letter" id="letter-page"></div>
      <div class="letter-controls"><button class="btn gold" id="letter-next"></button></div></section>`);
    screen=document.querySelector("#letter");
    showBackdrop(screen.querySelector(".scene-background"),sceneBackdrop("夕焼けの喫煙所",state),assets.backgrounds,true);
  }
  const expression=letter.final?(lastPage?"troubled":"surprised"):"happy";
  screen.querySelector(".letter-reader").innerHTML=["breaker","takao"].map(id=>characterHTML({id,expression})).join("");
  screen.querySelector("#letter-page").innerHTML=`<small>${esc(letter.signature)}より</small><br><br>${esc(parts.slice(0,page+1).join("\n\n"))}`;
  const next=screen.querySelector("#letter-next");
  next.textContent=letter.final?(lastPage?"手紙を閉じる":"続きを読む"):"次の手紙";
  next.onclick=()=>{
    if(letter.final&&lastPage){screen.remove();finishGame();return;}
    if(letter.final)state.letterParagraph=page+1;
    else state.letterIndex=index+1;
    renderEndingLetters();
  };
  persist();
}
function finishGame(){
  state.completed=true;state.progress=Math.min(100,state.progress);state.unlocked.album=true;state.unlocked.history=true;
  const result=normalizedGrades(state),m=meta();
  if(!replaying){
    m.unlocked={album:true,history:true};
    if(!m.clears.some(clear=>clear.id===state.playId))m.clears.push({id:state.playId,clearedAt:new Date().toISOString(),overall:result.overall,grades:result.grades,completion:state.progress,comments:staffConversation(state).map(line=>line.text.replace(/。$/,"")),playTime:state.playTime});
    saveMeta(m);
  }
  persist();
  app.insertAdjacentHTML("beforeend",`<section class="blackout">${screenArtwork("ending","chapter_end")}<div class="ending-card"><h2>NEXUS幼稚園のクリスマス会<br><small>おしまい</small></h2>${episodeProgressHTML(EPISODES.length)}
    ${replaying?'<button class="btn primary" id="ending-main">本編に戻る</button>':""}<button class="btn gold" id="back-title">タイトルへ</button> <button class="btn" id="ending-chapters">章を見返す</button> <button class="btn" id="credits">スタッフロール</button> <button class="btn" id="ending-album">元ネタ紹介</button></div></section>`);
  if(replaying)document.querySelector("#ending-main").onclick=loadAuto;
  document.querySelector("#back-title").onclick=title;
  document.querySelector("#ending-chapters").onclick=openChapterList;
  document.querySelector("#credits").onclick=()=>modal('<h2>スタッフロール</h2><p>原案・キャラクター設定・エピソード提供　ぼるで</p><p>ゲーム実装　Codex</p><button class="btn" data-close>閉じる</button>');
  document.querySelector("#ending-album").onclick=openAlbum;
}

function modal(content){app.insertAdjacentHTML("beforeend",`<div class="modal-layer" id="modal"><section class="modal">${content}</section></div>`);document.querySelector("#modal").addEventListener("click",e=>{if(e.target.id==="modal"||e.target.closest("[data-close]"))document.querySelector("#modal").remove()})}
function openGameMenu(){
  const time=state.lastSavedAt?new Date(state.lastSavedAt).toLocaleString("ja-JP"):"まだ保存されていません";
  const warning=saveStatus==="error"?'<p class="save-warning">自動保存に失敗しました。</p>':"";
  modal(`<h2>メニュー</h2><p class="last-save-time">最終保存　${esc(time)}</p>${warning}<div class="menu-grid">${replaying?"":'<button class="btn" id="manual-save">手動セーブ</button>'}<button class="btn" id="load-save">ロード</button><button class="btn" id="backlog">バックログ</button><button class="btn" id="settings-in">設定</button><button class="btn" id="controls-in">操作方法</button><button class="btn" id="export">バックアップ</button><button class="btn" id="import">復元</button><button class="btn ghost" id="to-title">タイトルへ</button><button class="btn" data-close>閉じる</button></div>`);
  if(!replaying)document.querySelector("#manual-save").onclick=()=>openSaves(false,"save");
  document.querySelector("#load-save").onclick=()=>openSaves(false,"load");document.querySelector("#backlog").onclick=openBacklog;document.querySelector("#settings-in").onclick=openSettings;
  document.querySelector("#controls-in").onclick=()=>{document.querySelector("#modal")?.remove();openControls()};
  document.querySelector("#export").onclick=exportData;document.querySelector("#import").onclick=()=>importer.click();document.querySelector("#to-title").onclick=title
}
function openSaves(fromTitle=false,mode="load"){
  document.querySelector("#modal")?.remove();const store=readStore(),slots=store.slots||[];
  modal(`<h2>セーブデータ</h2><p>オートセーブ：${store.auto?`${EVENTS[store.auto.eventId]}・${formatTime(store.auto.playTime)}`:"なし"}</p>${[0,1,2].map(i=>{const s=slots[i];return `<div class="slot"><div class="slot-head"><b>手動セーブ ${i+1}</b><span>${s?new Date(s.lastSavedAt).toLocaleString("ja-JP"):"空き"}</span></div><p>${s?`DAY ${s.day}・${EVENTS[s.eventId]}・${formatTime(s.playTime)}`:"セーブデータはありません"}</p>${!fromTitle&&mode==="save"?`<button class="btn" data-save="${i}">ここに保存</button>`:s?`<button class="btn" data-load="${i}">ロード</button>`:""}</div>`}).join("")}<div class="modal-actions"><button class="btn" data-close>閉じる</button></div>`);
  document.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{const i=+b.dataset.save;if(slots[i]&&!confirm("このセーブ枠を上書きしますか？"))return;slots[i]=structuredClone(state);localStorage.setItem(KEY,JSON.stringify({...store,auto:state,slots}));toast("手動セーブしました");document.querySelector("#modal").remove()});
  document.querySelectorAll("[data-load]").forEach(b=>b.onclick=()=>loadProgress(structuredClone(slots[+b.dataset.load])));
}
function openSettings(){document.querySelector("#modal")?.remove();modal(`<h2>設定</h2><div class="settings-grid"><label>BGM音量</label><input id="bgm" type="range" min="0" max="1" step=".05" value="${settings.bgm}"><label>効果音量</label><input id="se" type="range" min="0" max="1" step=".05" value="${settings.se}"><label>テキスト速度</label><input id="speed" type="range" min="0" max="80" value="${settings.textSpeed}"><label>ミュート</label><input id="mute" type="checkbox" ${settings.mute?"checked":""}><label>画面振動を減らす</label><input id="motion" type="checkbox" ${settings.reducedMotion?"checked":""}></div><div class="modal-actions"><button class="btn primary" id="save-settings">保存</button><button class="btn" data-close>閉じる</button></div>`);document.querySelector("#save-settings").onclick=()=>{settings={...settings,bgm:+document.querySelector("#bgm").value,se:+document.querySelector("#se").value,textSpeed:+document.querySelector("#speed").value,mute:document.querySelector("#mute").checked,reducedMotion:document.querySelector("#motion").checked};localStorage.setItem("nexus-settings",JSON.stringify(settings));audio.configure(settings);toast("設定を保存しました")}}
function openBacklog(){document.querySelector("#modal")?.remove();modal(`<h2>バックログ</h2>${state.backlog.slice().reverse().map(x=>`<div class="slot"><b>${esc(x.speaker)}</b><p>${esc(x.text)}</p></div>`).join("")}<button class="btn" data-close>閉じる</button>`)}
function openHistory(){const clears=meta().clears;modal(`<h2>評価履歴</h2>${clears.slice().reverse().map((x,i)=>`<div class="history-card"><b>${new Date(x.clearedAt).toLocaleString("ja-JP")}・総合 ${x.overall}/5</b><p>クリスマス会の完成度 ${x.completion}%　プレイ時間 ${formatTime(x.playTime)}</p><p>${x.comments.join("。")}。</p></div>`).join("")||"<p>履歴はありません。</p>"}<button class="btn" data-close>閉じる</button>`)}
function openAlbum(){modal(`<h2>元ネタアルバム</h2><p>実話とゲーム用の脚色を区別して記載しています。</p>${ALBUM.map(([t,d])=>`<article class="album-card"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join("")}<button class="btn" data-close>閉じる</button>`)}
function renderAssetDev(){
  const bgRows=Object.entries(assets.backgrounds||{}).map(([id,x])=>`<div class="album-card"><b>${esc(id)} — ${esc(x.label)}</b><p>${esc(x.path)}</p><img src="${esc(x.path)}" alt="" style="max-width:180px;max-height:100px" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'未登録'}))"></div>`).join("");
  const charRows=Object.entries(assets.characters||{}).map(([id,x])=>`<div class="album-card"><b>${esc(id)}</b><p>${esc(x.normal)}</p><img src="${esc(x.normal)}" alt="" style="max-width:100px;max-height:140px" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'未登録'}))"></div>`).join("");
  app.innerHTML=`<section class="screen" style="background:var(--cream);padding:24px;overflow:auto"><div class="modal" style="max-height:none;margin:auto"><p class="eyebrow" style="color:var(--berry)">DEVELOPMENT ONLY</p><h1>素材確認画面</h1><p>登録済み素材はプレビュー、欠落素材は「未登録」と表示します。</p><h2>背景</h2>${bgRows}<h2>キャラクター立ち絵</h2>${charRows}<button class="btn" id="dev-back">タイトルへ</button></div></section>`;document.querySelector("#dev-back").onclick=()=>{history.replaceState(null,"",location.pathname);title()};
}
function exportData(){const blob=new Blob([JSON.stringify({format:"nexus-christmas-save",version:1,store:readStore(),meta:meta()},null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`nexus-save-${Date.now()}.json`;a.click();URL.revokeObjectURL(a.href)}
importer.onchange=async()=>{try{const data=JSON.parse(await importer.files[0].text());if(data.format!=="nexus-christmas-save"||data.version!==1||!data.store)throw Error();localStorage.setItem(KEY,JSON.stringify(data.store));if(data.meta)saveMeta(data.meta);toast("バックアップを復元しました");title()}catch{alert("このファイルは有効なNEXUSセーブデータではありません。") }finally{importer.value=""}};
function playSE(type,options){
  if(type==="okuba_anger"||type==="explosion")audio.duck();
  audio.play(type,options);
}

function renderAudioPreview(){
  const tracks=Object.entries(TRACKS).map(([id,track])=>
    `<button class="btn" data-track="${id}">BGM${String(track.number).padStart(2,"0")} ${esc(track.label)} · ${Math.round(track.seconds)}秒</button>`).join("");
  const effects=Object.entries(EFFECTS).map(([id,label])=>
    `<button class="btn" data-effect="${id}">${esc(label)}</button>`).join("");
  app.innerHTML=`<section class="screen audio-preview"><div class="modal">
    <h1>音声試聴</h1><p id="audio-preview-status" aria-live="polite">曲を選んでください。</p>
    <button class="btn" id="audio-preview-stop">停止</button>
    <button class="btn" id="audio-preview-settings">音量設定</button>
    <button class="btn" id="audio-preview-title">タイトルへ</button>
    <h2>BGM</h2><div class="menu-grid">${tracks}</div>
    <h2>効果音</h2><div class="menu-grid">${effects}</div>
  </div></section>`;
  const status=document.querySelector("#audio-preview-status");
  app.querySelectorAll("[data-track]").forEach(button=>button.onclick=async()=>{
    const id=button.dataset.track;
    await audio.unlock();
    audio.setTrack(id);
    status.textContent=TRACKS[id].label;
    status.dataset.track=id;
  });
  app.querySelectorAll("[data-effect]").forEach(button=>button.onclick=async()=>{
    await audio.unlock();playSE(button.dataset.effect);
  });
  document.querySelector("#audio-preview-stop").onclick=()=>{
    audio.setTrack(null,{hard:true});audio.clearEffects();
    status.textContent="停止しました。";delete status.dataset.track;
  };
  document.querySelector("#audio-preview-settings").onclick=openSettings;
  document.querySelector("#audio-preview-title").onclick=()=>{
    history.replaceState(null,"",location.pathname);title();
  };
}
for(const event of ["pointerdown","touchend","keydown","click"]){
  document.addEventListener(event,()=>audio.unlock(),{capture:true,passive:true});
}
document.addEventListener("visibilitychange",()=>audio.visibility());
document.addEventListener("keydown",e=>{
  if(document.querySelector("#stage[data-transitioning]")&&(/^[1-4]$/.test(e.key)||e.key==="Enter"||e.key===" ")){
    e.preventDefault();
    return;
  }
  if(document.querySelector("#modal, #dialogue-review[open], #roster-dialog[open], #letter")||e.defaultPrevented||e.repeat)return;
  if(e.target.closest("button,input,select,textarea,[contenteditable]"))return;
  if(e.key==="Enter"&&state&&document.querySelector(".dialogue, .chapter-screen, .transition-card"))document.querySelector("#stage")?.click();
  if(/^[1-4]$/.test(e.key))document.querySelectorAll(".choice")[+e.key-1]?.click();
});

try{settings={...settings,...JSON.parse(localStorage.getItem("nexus-settings"))}}catch{}
audio.configure(settings);
await loadAssets();
preloadBackgrounds({...assets.backgrounds,...assets.events});
const preview=new URLSearchParams(location.search);
if(preview.has("audio"))renderAudioPreview();
else if(preview.has("assets"))renderAssetDev();
else title();
