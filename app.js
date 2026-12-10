import {CHARACTERS,EVENTS,SCENES,ENDING_LETTERS,ALBUM,ASSETS} from "./game-data.js";
import {createState,applyEffects,resolveCheck,addEvaluation,normalizedGrades,feedbackFor} from "./engine.js";
import {buildScenario} from "./expanded-scenes.js";
import {managementHTML,wireManagement,managementSummaryHTML} from "./management-ui.js";
import {beginManagement,managementStoryBeat} from "./management.js";

const KEY="nexus-christmas-v1"; const META="nexus-christmas-meta-v1";
const app=document.querySelector("#app"), toastEl=document.querySelector("#toast"), importer=document.querySelector("#import-file");
let state=null, settings={textSpeed:35,bgm:.45,se:.65,mute:false,reducedMotion:matchMedia("(prefers-reduced-motion: reduce)").matches};
const SCENARIO=buildScenario(SCENES);
const EPISODES=Object.entries(SCENARIO).filter(([,node])=>node.type==="chapter");
let assets={backgrounds:{},characters:{},audio:{}}; let audioCtx=null,bgmAudio=null,ambientAudio=null; let letterIndex=0;
let typing={active:false,fullText:"",timer:null};
const meta=()=>{try{return JSON.parse(localStorage.getItem(META))||{clears:[],unlocked:{}}}catch{return {clears:[],unlocked:{}}}};
const saveMeta=m=>localStorage.setItem(META,JSON.stringify(m));
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const formatTime=ms=>`${String(Math.floor(ms/3600000)).padStart(2,"0")}:${String(Math.floor(ms/60000)%60).padStart(2,"0")}`;
const stamp=()=>new Date().toLocaleString("ja-JP");
function toast(message){toastEl.textContent=message;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),1600)}

async function loadAssets(){try{assets=await fetch("./asset-manifest.json").then(r=>r.json())}catch{} }
function audioPath(id){const entry=assets.audio?.[id];return typeof entry==="string"?entry:entry?.path||null}
function switchLoop(kind,id){
  const current=kind==="bgm"?bgmAudio:ambientAudio,path=audioPath(id);
  if(current?.dataset.track===String(id||"")){current.volume=settings.mute?0:(kind==="bgm"?settings.bgm:settings.se*.45);return}
  current?.pause();if(!path){if(kind==="bgm")bgmAudio=null;else ambientAudio=null;return}
  const next=new Audio(path);next.loop=true;next.dataset.track=String(id);next.volume=settings.mute?0:(kind==="bgm"?settings.bgm:settings.se*.45);next.play().catch(()=>{});
  if(kind==="bgm")bgmAudio=next;else ambientAudio=next;
}
function setSceneAudio(node){if("bgm" in node)switchLoop("bgm",node.bgm);if("ambient" in node)switchLoop("ambient",node.ambient)}
function persist(label="保存済み"){
  if(!state)return; state.playTime=Date.now()-state.startedAt+(state.playTime||0);state.startedAt=Date.now();state.lastSavedAt=new Date().toISOString();
  localStorage.setItem(KEY,JSON.stringify({auto:state,slots:readStore().slots||[]})); toast(label);
}
function readStore(){try{return JSON.parse(localStorage.getItem(KEY))||{slots:[]}}catch{return {slots:[]}}}
function loadAuto(){const s=readStore().auto;if(!s)return false;state=s;state.startedAt=Date.now();showGame();return true}
function openNewGame(hasSave){
  modal(`<h2>主人公の名前</h2><form id="new-game-form"><label for="player-name">名前（任意）</label>
    <input id="player-name" name="playerName" type="text" maxlength="16" placeholder="入力しない場合は「わたし」">
    ${hasSave?"<p>開始すると、現在のオートセーブが上書きされます。</p>":""}
    <div class="modal-actions"><button class="btn primary" type="submit">ゲームを始める</button><button class="btn" type="button" data-close>戻る</button></div></form>`);
  const form=document.querySelector("#new-game-form"),input=form.elements.playerName;
  form.onsubmit=e=>{
    e.preventDefault();
    state=createState();
    state.playerName=input.value.trim();
    showGame();
    persist("ゲーム開始");
  };
  input.focus();
}

function title(){
  const m=meta(),has=!!readStore().auto,clear=m.clears.length>0;
  app.innerHTML=`<section class="screen title-screen"><div class="title-card"><p class="eyebrow">NEXUS KINDERGARTEN</p><h1>NEXUS幼稚園の<br>クリスマス会</h1><p class="subtitle">結果には理不尽なゲームだけど、<br>努力に対する評価だけは理不尽じゃない。</p><div class="menu-grid">
    <button class="btn primary" data-a="new">はじめから</button><button class="btn gold" data-a="continue" ${has?"":"disabled"}>つづきから</button>
    <button class="btn" data-a="saves">セーブデータ</button><button class="btn" data-a="settings">設定</button>
    <button class="btn" data-a="history" ${clear?"":"disabled"}>評価履歴</button><button class="btn" data-a="album" ${clear?"":"disabled"}>元ネタアルバム</button>
  </div><p class="unlock">${clear?`クリア回数 ${m.clears.length}回・クリア後コンテンツ解放済み`:`クリア後に評価履歴と元ネタアルバムが解放されます`}</p></div></section>`;
  app.onclick=e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;if(a==="new")openNewGame(has);if(a==="continue")loadAuto();if(a==="saves")openSaves(true);if(a==="settings")openSettings();if(a==="history")openHistory();if(a==="album")openAlbum()};
}

function showGame(){
  app.innerHTML=`<section class="screen game"><header class="hud">
    <strong>DAY <span id="day"></span>・<span id="period"></span></strong><span id="event"></span><div class="spacer"></div>
    <div class="progress-wrap"><span>準備</span><div class="bar"><i id="progress-bar"></i></div><b id="progress"></b></div>
    <div class="game-controls">
      <button class="icon-btn" id="review-dialogue" disabled>前のセリフ</button>
      <button class="icon-btn" id="menu">メニュー</button>
    </div>
  </header><div class="stage" id="stage"></div><footer></footer></section>`;
  document.querySelector("#review-dialogue").onclick=openDialogueReview;
  document.querySelector("#menu").onclick=openGameMenu;
  renderNode();
}
function activeNode(){
  while(SCENARIO[state.nodeId]){
    const node=SCENARIO[state.nodeId];
    if(!node.condition||state.flags[node.condition]){
      if(!node.managementBeat)return node;
      const beat=managementStoryBeat(state,node.managementBeat);
      if(beat)return {...node,...beat};
    }
    state.nodeId=node.next;
  }
}
function resolveNodeText(node){
  if(!node.variants)return node.text||"";
  const selected=new Set(state.history.map(x=>x.choiceId));
  const variant=node.variants.find(v=>(!v.choice||selected.has(v.choice))&&(!v.flag||state.flags[v.flag])&&(!v.minBurden||state.burden[v.minBurden.id]>=v.minBurden.value));
  return variant?.text??node.text??"";
}
function prepareSpecial(node){state.applied||=[];const first=!state.applied.includes(state.nodeId);if(first&&node.meta)applyEffects(state,node.meta);if(first&&node.effects)applyEffects(state,node.effects);if(first)state.applied.push(state.nodeId);setSceneAudio(node);return first}
function previousDialogue(){
  const currentId=state.nodeId==="ending_feedback"
    ? `${state.nodeId}:${state.feedbackPage??0}`
    : state.nodeId;
  const lines=(state.backlog??[]).filter(entry=>entry.text?.trim()&&!SCENARIO[entry.nodeId]?.choices);
  if(lines.at(-1)?.nodeId===currentId)lines.pop();
  return lines;
}
function updateHud(){
  document.querySelector("#day").textContent=state.day;
  document.querySelector("#period").textContent=state.period;
  document.querySelector("#event").textContent=EVENTS[state.eventId]||"";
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
  const days=[...new Set(EPISODES.map(([,episode])=>episode.day))];
  const tracks=days.map(day=>{
    const cells=EPISODES.map(([,episode],index)=>{
      if(episode.day!==day)return "";
      const status=index<completed?"done":index===completed?"next":"pending";
      return `<span class="episode-cell is-${status}" title="${esc(episode.title)}">${status==="done"?"✓":status==="next"?"●":""}</span>`;
    }).join("");
    return `<div class="episode-track"><span>DAY ${day}</span><div class="episode-cells">${cells}</div></div>`;
  }).join("");
  return `<div class="episode-progress" role="meter" aria-label="エピソードの進み具合"
    aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${completed}" aria-valuetext="全${total}話中${completed}話完了">
    <p class="episode-count">エピソード <strong>${completed}<span> / ${total}</span></strong> 完了</p>
    <div class="episode-tracks" aria-hidden="true">${tracks}</div>
  </div>`;
}
function renderChapter(node){
  prepareSpecial(node);
  if(node.day)state.day=node.day;
  updateHud();
  const completed=EPISODES.findIndex(([id])=>id===state.nodeId);
  const stage=document.querySelector("#stage");
  stage.innerHTML=`<section class="chapter-screen"><p>DAY ${esc(node.day)}</p><div class="chapter-rule"></div>
    <h2>${esc(node.number)}</h2><h1>${esc(node.title)}</h1><p class="chapter-subtitle">${esc(node.subtitle)}</p>
    ${episodeProgressHTML(completed)}<small>クリックして進む</small></section>`;
  stage.onclick=()=>{state.nodeId=node.next;renderNode()};
  persist();
}
function renderTransition(node){prepareSpecial(node);updateHud();const stage=document.querySelector("#stage");stage.innerHTML=`${backgroundHTML(node.bg||state.currentBg||"年中組教室")}<section class="transition-card"><p>${esc(node.title)}</p><strong>${esc(node.subtitle)}</strong><small>クリックして進む</small></section>`;stage.onclick=()=>{state.nodeId=node.next;renderNode()};persist()}
function renderNode(){
  const node=activeNode(); if(!node){toast("シナリオ読み込みエラー");title();return}
  if(node.type==="chapter")return renderChapter(node);if(node.type==="transition")return renderTransition(node);
  if(node.type==="management")return renderManagement(node);
  if(node.type==="feedback")return renderFeedback(node);if(node.type==="report")return renderReport(node);if(node.type==="endingLetters")return renderEndingLetters();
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
  if(firstVisit)state.backlog.push({speaker:speaker.name,text:nodeText,nodeId:state.nodeId});if(state.backlog.length>500)state.backlog.shift();
  updateHud();setSceneAudio(node);
  const stage=document.querySelector("#stage");stage.classList.toggle("shake",!!node.shake&&!settings.reducedMotion);if(node.shake)setTimeout(()=>stage.classList.remove("shake"),600);if(node.se)playSE(node.se);
  const bg=node.bg||state.currentBg||"年中組教室";state.currentBg=bg;const chars=node.chars||state.currentChars||[];state.currentChars=chars;
  stage.innerHTML=`${backgroundHTML(bg)}<div class="character-layer">${chars.map(characterHTML).join("")}</div>${node.hideProblemPanel?"":problemHTML()}${node.choices?choicesHTML(node):dialogueHTML(speaker,node)}`;
  stage.onclick=e=>{if(e.target.closest(".problem-panel"))return;const choice=e.target.closest(".choice");if(choice)return choose(node,choice.dataset.id);if(!node.choices)advance(node)};
  if(!node.choices){
    stage.querySelector(".dialogue-review-btn").onclick=openDialogueReview;
    startTyping(nodeText);
  }
  persist();
}
function backgroundHTML(name){const entry=Object.values(assets.backgrounds||{}).find(x=>x.label===name);return `<div class="bg-placeholder"><div><div class="bg-label">${esc(name)}</div><div class="bg-id">BACKGROUND PLACEHOLDER</div></div>${entry?.path?`<img src="${esc(entry.path)}" alt="${esc(name)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" onerror="this.remove()">`:""}</div>`}
function characterHTML(character){
  const descriptor=typeof character==="string"?{id:character}:character;
  const {id,expression="normal",anonymous=false}=descriptor;
  const ch=CHARACTERS[id]||{name:id,face:"◇"};
  const displayName=anonymous?"？":ch.name;
  const registered=assets.characters?.[id]||{};
  const entry=registered[expression]||registered.normal;
  return `<div class="standee" data-character="${esc(id)}" data-expression="${esc(expression)}">${entry?`<img src="${esc(entry)}" alt="${esc(displayName)}・${esc(expression)}" style="width:100%;height:100%;object-fit:contain" onerror="this.remove()">`:""}<span class="face">${ch.face}</span><b>${esc(displayName)}</b><small>${esc(expression)}</small></div>`;
}
function dialogueHTML(s,node){
  return `<div class="dialogue-shell">${s.name?`<div class="nameplate">${esc(s.name)}</div>`:""}
    <div class="dialogue ${node.thought?"thought":""}">
      <span class="dialogue-text${node.letterText?" letter-excerpt":""}"></span>
      <button type="button" class="dialogue-review-btn" ${previousDialogue().length?"":"disabled"}>← 前のセリフ</button>
      <span class="advance-hint">クリック / Enter</span>
    </div></div>`;
}
function choicesHTML(node){return `<div class="choices" role="group" aria-label="選択肢">${node.choices.map((x,i)=>`<button class="choice" data-id="${x.id}"><small>${i+1}</small>　${esc(x.label)}</button>`).join("")}</div>`}
function problemHTML(){return `<details class="problem-panel"><summary>問題児レベル</summary>${Object.entries(state.problem).map(([id,v])=>`<div class="problem-row"><span>${esc(CHARACTERS[id].name)}</span><div><div class="meter"><i style="width:${v}%"></i></div><small>${v}</small></div></div>`).join("")}</details>`}
function startTyping(text){clearInterval(typing.timer);typing={active:false,fullText:text,timer:null};const el=document.querySelector(".dialogue-text");if(!el)return;if(settings.textSpeed<=0){el.textContent=text;return}let index=0;typing.active=true;typing.timer=setInterval(()=>{index+=1;el.textContent=text.slice(0,index);if(index>=text.length)finishTyping()},Math.max(8,settings.textSpeed))}
function finishTyping(){clearInterval(typing.timer);typing.active=false;const el=document.querySelector(".dialogue-text");if(el)el.textContent=typing.fullText}
function advance(node){if(typing.active){finishTyping();return}if(!node.next)return;state.nodeId=node.next;renderNode()}
function choose(node,id){
  const choice=node.choices.find(x=>x.id===id);if(!choice)return;let result=null,next=choice.next;
  if(choice.check){result=resolveCheck({state,key:choice.check.key,baseRate:choice.check.baseRate,support:choice.check.support,specific:choice.check.specific});next=result.success?choice.check.success:choice.check.fail}
  if(choice.effects)applyEffects(state,choice.effects);
  if(choice.evaluate)addEvaluation(state,{eventId:state.eventId,target:choice.evaluate.target,choiceId:choice.id,action:choice.label,result,...choice.evaluate});
  state.history.push({eventId:state.eventId,choiceId:choice.id,label:choice.label,result});state.nodeId=next;playSE("select");persist();renderNode();
}

function renderManagement(node){
  clearInterval(typing.timer);
  typing.active=false;
  const round=beginManagement(state,node.round);
  const stage=document.querySelector("#stage");
  stage.classList.remove("shake");
  stage.onclick=null;
  stage.innerHTML='<section class="management-panel" aria-labelledby="management-title"></section>';
  const panel=stage.querySelector(".management-panel");
  const refresh=({focus,keepScroll=false,anger=false}={})=>{
    const scroll=keepScroll?panel.scrollTop:0;
    panel.innerHTML=managementHTML(state,round,assets);
    panel.scrollTop=scroll;
    if(focus)panel.querySelector(focus)?.focus({preventScroll:true});
    if(anger){
      playSE("explosion");
      if(!settings.reducedMotion){
        stage.classList.add("shake");
        setTimeout(()=>stage.classList.remove("shake"),600);
      }
    }
    updateHud();
  };
  wireManagement(panel,state,round,{
    refresh,save:()=>persist(),
    continueStory:()=>{state.nodeId=node.next;renderNode()}
  });
  refresh();
  persist();
}

function renderFeedback(node){
  const pages=feedbackFor(state).flatMap(line=>line.split("。").filter(Boolean).map(sentence=>sentence+"。"));
  const index=Number.isInteger(state.feedbackPage)
    ? Math.max(0,Math.min(state.feedbackPage,pages.length-1))
    : 0;
  const stage=document.querySelector("#stage");
  const speaker=CHARACTERS.breaker;
  const pageId=`${state.nodeId}:${index}`;
  if(!state.applied?.includes(pageId)){
    state.applied ??= [];
    state.applied.push(pageId);
    state.backlog.push({speaker:speaker.name,text:pages[index],nodeId:pageId});
    if(state.backlog.length>500)state.backlog.shift();
  }
  updateHud();
  stage.innerHTML=`${backgroundHTML("夕焼けの喫煙所")}
    <div class="character-layer">${characterHTML("breaker")}${characterHTML("takao")}</div>
    ${dialogueHTML(speaker,node)}`;
  stage.querySelector(".dialogue-review-btn").onclick=openDialogueReview;
  stage.onclick=()=>{
    if(typing.active){finishTyping();return}
    if(index+1<pages.length){
      state.feedbackPage=index+1;
    }else{
      delete state.feedbackPage;
      state.nodeId=node.next;
    }
    renderNode();
  };
  startTyping(pages[index]);
  persist();
}
function renderReport(node){
  const {grades,overall}=normalizedGrades(state),lines=feedbackFor(state),stage=document.querySelector("#stage");
  const completion=Math.max(1,Math.round(state.progress));
  stage.innerHTML=`<div class="modal-layer"><article class="modal report"><p class="eyebrow" style="color:#8b3040;text-align:center">NEXUS幼稚園</p><h2>職場体験評価表</h2><div class="report-grid">${Object.entries(grades).map(([k,v])=>`<span>${k}</span><b class="stars">${"★".repeat(v)}${"☆".repeat(5-v)}</b>`).join("")}<span>総合評価</span><b>${overall} / 5</b><span>クリスマス会の完成度</span><b>${completion}%</b></div><div class="comment">${lines.join("。")}。</div><button class="btn primary" id="report-next">手紙を読む</button></article></div>`;
  stage.querySelector(".report-grid").insertAdjacentHTML("afterend",managementSummaryHTML(state));
  document.querySelector("#report-next").onclick=()=>{state.nodeId=node.next;renderNode()};persist();
}
function renderEndingLetters(){letterIndex=0;showLetter()}
function showLetter(){
  const l=ENDING_LETTERS[letterIndex];app.insertAdjacentHTML("beforeend",`<section class="letter-screen" id="letter"><div class="letter"><small>${esc(l.signature)}より</small><br><br>${esc(l.text)}</div><div class="letter-controls"><button class="btn gold" id="letter-next">${l.final?"手紙を閉じる":"次の手紙"}</button></div></section>`);
  document.querySelector("#letter-next").onclick=()=>{document.querySelector("#letter").remove();if(++letterIndex<ENDING_LETTERS.length){showLetter()}else finishGame()};
}
function finishGame(){
  state.completed=true;state.progress=Math.min(100,state.progress);state.unlocked.album=true;state.unlocked.history=true;
  const result=normalizedGrades(state),m=meta();m.unlocked={album:true,history:true};m.clears.push({id:state.playId,clearedAt:new Date().toISOString(),overall:result.overall,grades:result.grades,completion:state.progress,comments:feedbackFor(state),playTime:state.playTime});saveMeta(m);persist("クリアデータ保存済み");
  app.insertAdjacentHTML("beforeend",`<section class="blackout"><div><h2>NEXUS幼稚園のクリスマス会<br><small>おしまい</small></h2>${episodeProgressHTML(EPISODES.length)}<button class="btn gold" id="back-title">タイトルへ</button></div></section>`);document.querySelector("#back-title").onclick=title;
}

function modal(content){app.insertAdjacentHTML("beforeend",`<div class="modal-layer" id="modal"><section class="modal">${content}</section></div>`);document.querySelector("#modal").addEventListener("click",e=>{if(e.target.id==="modal"||e.target.closest("[data-close]"))document.querySelector("#modal").remove()})}
function openGameMenu(){modal(`<h2>メニュー</h2><div class="menu-grid"><button class="btn" id="manual-save">手動セーブ</button><button class="btn" id="load-save">ロード</button><button class="btn" id="backlog">バックログ</button><button class="btn" id="settings-in">設定</button><button class="btn" id="export">バックアップ</button><button class="btn" id="import">復元</button><button class="btn ghost" id="to-title">タイトルへ</button><button class="btn" data-close>閉じる</button></div>`);document.querySelector("#manual-save").onclick=()=>openSaves(false,"save");document.querySelector("#load-save").onclick=()=>openSaves(false,"load");document.querySelector("#backlog").onclick=openBacklog;document.querySelector("#settings-in").onclick=openSettings;document.querySelector("#export").onclick=exportData;document.querySelector("#import").onclick=()=>importer.click();document.querySelector("#to-title").onclick=title}
function openSaves(fromTitle=false,mode="load"){
  document.querySelector("#modal")?.remove();const store=readStore(),slots=store.slots||[];
  modal(`<h2>セーブデータ</h2><p>オートセーブ：${store.auto?`${EVENTS[store.auto.eventId]}・${formatTime(store.auto.playTime)}`:"なし"}</p>${[0,1,2].map(i=>{const s=slots[i];return `<div class="slot"><div class="slot-head"><b>手動セーブ ${i+1}</b><span>${s?new Date(s.lastSavedAt).toLocaleString("ja-JP"):"空き"}</span></div><p>${s?`DAY ${s.day}・${EVENTS[s.eventId]}・${formatTime(s.playTime)}`:"セーブデータはありません"}</p>${!fromTitle&&mode==="save"?`<button class="btn" data-save="${i}">ここに保存</button>`:s?`<button class="btn" data-load="${i}">ロード</button>`:""}</div>`}).join("")}<div class="modal-actions"><button class="btn" data-close>閉じる</button></div>`);
  document.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{const i=+b.dataset.save;if(slots[i]&&!confirm("このセーブ枠を上書きしますか？"))return;slots[i]=structuredClone(state);localStorage.setItem(KEY,JSON.stringify({...store,auto:state,slots}));toast("手動セーブしました");document.querySelector("#modal").remove()});
  document.querySelectorAll("[data-load]").forEach(b=>b.onclick=()=>{state=structuredClone(slots[+b.dataset.load]);state.startedAt=Date.now();document.querySelector("#modal").remove();showGame()});
}
function openSettings(){document.querySelector("#modal")?.remove();modal(`<h2>設定</h2><div class="settings-grid"><label>BGM音量</label><input id="bgm" type="range" min="0" max="1" step=".05" value="${settings.bgm}"><label>効果音量</label><input id="se" type="range" min="0" max="1" step=".05" value="${settings.se}"><label>テキスト速度</label><input id="speed" type="range" min="0" max="80" value="${settings.textSpeed}"><label>ミュート</label><input id="mute" type="checkbox" ${settings.mute?"checked":""}><label>画面振動を減らす</label><input id="motion" type="checkbox" ${settings.reducedMotion?"checked":""}></div><div class="modal-actions"><button class="btn primary" id="save-settings">保存</button><button class="btn" data-close>閉じる</button></div>`);document.querySelector("#save-settings").onclick=()=>{settings={...settings,bgm:+document.querySelector("#bgm").value,se:+document.querySelector("#se").value,textSpeed:+document.querySelector("#speed").value,mute:document.querySelector("#mute").checked,reducedMotion:document.querySelector("#motion").checked};localStorage.setItem("nexus-settings",JSON.stringify(settings));toast("設定を保存しました")}}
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
function playSE(type){if(settings.mute||!settings.se)return;try{audioCtx??=new AudioContext();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.connect(g);g.connect(audioCtx.destination);const heavy=type==="explosion";o.type=heavy?"sawtooth":"sine";o.frequency.setValueAtTime(heavy?85:type==="burst"?170:420,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(heavy?28:220,audioCtx.currentTime+(heavy ? .7 : .18));g.gain.setValueAtTime(settings.se*(heavy ? .45 : .14),audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+(heavy ? .75 : .2));o.start();o.stop(audioCtx.currentTime+(heavy ? .8 : .22))}catch{}}
document.addEventListener("keydown",e=>{
  if(document.querySelector("#modal, #dialogue-review[open]")||e.defaultPrevented)return;
  if(e.target.closest("button,input,select,textarea,[contenteditable]"))return;
  if(e.key==="Enter"&&state&&document.querySelector(".dialogue"))document.querySelector("#stage")?.click();
  if(/^[1-4]$/.test(e.key))document.querySelectorAll(".choice")[+e.key-1]?.click();
});

try{settings={...settings,...JSON.parse(localStorage.getItem("nexus-settings"))}}catch{}
await loadAssets(); if(new URLSearchParams(location.search).has("assets"))renderAssetDev();else title();
