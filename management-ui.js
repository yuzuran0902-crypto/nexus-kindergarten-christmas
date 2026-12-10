import {CHARACTERS} from "./game-data.js";
import {CHILDREN} from "./engine.js";
import {ROUNDS,SKILLS} from "./management-data.js";
import {
  advanceManagement,assignedChildren,assignManagementChild,finishManagement,
  managementActions,managementObservation,managementPreview,takeManagementAction
} from "./management.js";

const escape=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const personName=id=>CHARACTERS[id]?.name??"なし";
const PHASE={observe:"観察",act:"自由行動",assign:"割り振り",result:"結果"};
const STATUS={done:"完了",partial:"要点検",unfinished:"引き継ぎ"};

function personCard(state,round,id,assets,interactive=false){
  const person=managementObservation(state,round,id),{name,face}=CHARACTERS[id];
  const registration=assets.characters?.[id];
  const sprite=registration?.[person.expression.id]??registration?.normal;
  const active=(round.focusChild??CHILDREN[0])===id;
  const attributes=interactive?` data-person="${id}" aria-pressed="${active}"`:"";
  const tag=interactive?"button":"article";
  return `<${tag} class="management-child"${attributes}>
    <span class="management-face" aria-hidden="true"><span>${face}</span>${sprite?`<img alt="" src="${escape(sprite)}" onerror="this.remove()">`:""}</span>
    <span class="management-child-copy">
      <strong>${escape(name)}</strong>
      <span class="management-status">${escape(person.note??person.status)}</span>
      <span class="management-work">${escape(person.work)} · ${escape(person.expression.label)}</span>
      <span class="management-problem" aria-label="問題児レベル ${person.problem}">問題児 ${person.problem}</span>
      <span class="management-clue">${escape(person.hint||person.clue)}</span>
    </span>
  </${tag}>`;
}

function observationHTML(state,round,assets,interactive){
  const children=`<div class="management-children">${CHILDREN.map(id=>personCard(state,round,id,assets,interactive)).join("")}</div>`;
  if(!interactive)return children+`<div class="management-footer"><button class="btn primary" data-management="start">自由行動へ</button></div>`;
  const target=round.focusChild??CHILDREN[0];
  const person=managementObservation(state,round,target);
  const actions=managementActions(round,target).map(action=>
    `<button class="btn" data-management="action" data-action="${action.key}" data-target="${target}">${escape(action.label)}</button>`
  ).join("");
  const log=round.log.slice(-3).map(item=>`<li class="${item.anger?"management-anger":""}">${escape(item.text)}</li>`).join("");
  return `${log?`<details class="management-log" open><summary>直近の反応</summary><ul aria-live="polite">${log}</ul></details>`:""}
    ${children}
    <section class="management-detail" aria-labelledby="management-detail-title">
      <h3 id="management-detail-title">${escape(personName(target))}への対応</h3>
      <p>${escape(person.clue)}</p>
      ${person.hint?`<p>${escape(person.hint)}</p>`:""}
      <div class="management-actions">${actions||`<p>${round.remaining?"この子にできる対応は終わりました。別の子を選べます。":"使える行動を使い切りました。"}</p>`}</div>
    </section>
    <div class="management-footer">
      <button class="btn primary" data-management="assign">担当を決める${round.remaining?"（残りの行動を終了）":""}</button>
    </div>`;
}

function assignmentHTML(state,round,assets){
  const config=ROUNDS[round.id],busy=assignedChildren(round);
  const jobs=config.tasks.map((task,index)=>{
    const pair=round.assignments[index];
    const select=(role,title,skill)=>{
      const selected=pair[role];
      const options=CHILDREN.map(id=>`<option value="${id}" ${selected===id?"selected":""} ${id!==selected&&busy.includes(id)?"disabled":""}>${escape(personName(id))}</option>`).join("");
      return `<label>${title} · ${SKILLS[skill]}<select data-task="${index}" data-role="${role}">
        <option value="">${role==="lead"?"担当を選ぶ":"補助なし"}</option>${options}
      </select></label>`;
    };
    return `<fieldset class="management-task">
      <legend>${escape(task.title)}</legend>
      <p>${escape(task.description)}</p>
      <div class="management-roles">${select("lead","担当",task.lead)}${select("help","補助",task.help)}</div>
      <p class="management-preview" role="status">${escape(managementPreview(state,round,index))}</p>
    </fieldset>`;
  }).join("");
  const rest=CHILDREN.filter(id=>!busy.includes(id)).map(personName).join("、");
  return `<p>園児一人につき一つの担当です。割り振らない子は負担を減らせます。</p>
    <div class="management-jobs">${jobs}</div>
    <p class="management-rest"><strong>担当なし</strong> ${escape(rest)}</p>
    <details class="management-roster"><summary>園児の様子を見直す</summary>
      <div class="management-children">${CHILDREN.map(id=>personCard(state,round,id,assets)).join("")}</div>
    </details>
    <div class="management-footer"><button class="btn primary" data-management="finish"
      ${round.assignments.every(pair=>pair.lead)?"":"disabled"}>この担当で進める</button></div>`;
}

function resultHTML(round){
  const result=round.outcome;
  return `<p class="management-tally"><strong>${result.done} / ${result.total}</strong> 件完了${result.partial?` · 要点検 ${result.partial}件`:""}</p>
    <ul class="management-results">${result.tasks.map(task=>`<li>
      <span class="management-result-status is-${task.outcome}">${STATUS[task.outcome]}</span>
      <div><strong>${escape(task.title)}</strong>
        <p>${[task.pair.lead,task.pair.help].filter(Boolean).map(id=>escape(personName(id))).join(" ＋ ")}</p>
        <p>${escape(task.text)}</p>
      </div></li>`).join("")}</ul>
    <p class="management-rest"><strong>持ち場を休めた子</strong> ${result.resting.map(id=>escape(personName(id))).join("、")}</p>
    ${round.incidents.length?`<p class="management-anger">${escape(round.log.find(item=>item.anger)?.text)}</p>`:""}
    <div class="management-footer"><button class="btn primary" data-management="continue">みんなの作業を見る</button></div>`;
}

export function managementHTML(state,round,assets){
  const config=ROUNDS[round.id];
  const content=round.phase==="result"?resultHTML(round)
    :round.phase==="assign"?assignmentHTML(state,round,assets)
    :observationHTML(state,round,assets,round.phase==="act");
  return `<div class="management-inner">
    <header class="management-header">
      <div><p>幼稚園運営 · ${PHASE[round.phase]}</p><h2 id="management-title" tabindex="-1">${escape(config.title)}</h2></div>
      ${round.phase==="act"?`<p class="management-turns" aria-live="polite">残り <strong>${round.remaining}</strong> / ${config.limit} 回</p>`:""}
    </header>
    ${round.phase==="observe"?`<p class="management-intro">${escape(config.intro)}</p>`:""}
    ${round.phase==="act"?`<p class="management-intro">園児を選んで対応します。${config.seniors?(round.support?"年長組へは依頼済みです。":"年長組に頼めるのは1回です。"):""}</p>`:""}
    ${content}
  </div>`;
}

export function wireManagement(panel,state,round,{refresh,save,continueStory}){
  panel.onclick=event=>{
    const person=event.target.closest("[data-person]");
    if(person&&round.phase==="act"){
      round.focusChild=person.dataset.person;
      refresh({focus:`[data-person="${round.focusChild}"]`,keepScroll:true});
      panel.querySelector(".management-detail")?.scrollIntoView({block:"nearest"});
      return;
    }
    const button=event.target.closest("[data-management]");
    if(!button||button.disabled)return;
    const step=button.dataset.management;
    if(step==="continue"&&round.phase==="result"){
      event.stopPropagation();
      continueStory();
      return;
    }
    if(step==="action"){
      const result=takeManagementAction(state,round,button.dataset.target,button.dataset.action);
      if(!result)return;
      save();
      refresh({focus:'[data-management="action"], [data-management="assign"]',keepScroll:true,anger:result.anger});
    }else if((step==="finish"&&finishManagement(state,round))||(["start","assign"].includes(step)&&advanceManagement(round))){
      save();
      refresh({focus:"#management-title"});
    }
  };
  panel.onchange=event=>{
    const select=event.target.closest("select[data-task]");
    if(!select)return;
    const {task,role}=select.dataset;
    if(assignManagementChild(round,Number(task),role,select.value))save();
    refresh({focus:`select[data-task="${task}"][data-role="${role}"]`,keepScroll:true});
  };
}

export function managementSummaryHTML(state){
  const completed=Object.values(state.management?.rounds??{}).filter(round=>round.outcome);
  if(!completed.length)return "";
  return `<section class="management-summary"><h3>作業の記録</h3><ul>${completed.map(round=>
    `<li><span>${escape(ROUNDS[round.id].title)}</span><b>${round.outcome.done} / ${round.outcome.total} 件完了</b></li>`
  ).join("")}</ul></section>`;
}
