import {CHILDREN,addEvaluation,applyEffects,resolveCheck} from "./engine.js";
import {ACTIONS,ROUNDS,SENIORS,STRENGTHS} from "./management-data.js";
import {CHARACTERS} from "./game-data.js";

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const byChild=fn=>Object.fromEntries(CHILDREN.map(id=>[id,fn(id)]));
const eventId=id=>`management-${id}`;

export function beginManagement(state,id){
  const config=ROUNDS[id];
  if(!config)throw new Error(`Unknown management round: ${id}`);
  const management=state.management??={rounds:{},motivation:byChild(()=>2)};
  if(management.rounds[id])return management.rounds[id];
  // Save this stream separately so that existing scenario rolls keep their sequence.
  const salt=Object.keys(ROUNDS).indexOf(id)+1;
  const round={
    id,phase:"observe",remaining:config.limit,ready:byChild(()=>0),guidance:{},
    support:null,used:[],notes:{},assignments:config.tasks.map(()=>({lead:"",help:""})),
    rngState:((state.seed??state.rngState)^Math.imul(0x9e3779b9,salt))>>>0,
    rolls:{},log:[],incidents:[],outcome:null
  };
  management.rounds[id]=round;
  applyEffects(state,{burden:{ham:8,akane:8}});
  if(id==="craft"){
    applyEffects(state,{problem:{okuba:22}});
    management.motivation.hustler=1;
  }
  return round;
}

export function advanceManagement(round){
  if(round.phase==="observe")round.phase="act";
  else if(round.phase==="act")round.phase="assign";
  else return false;
  return true;
}

export function managementActions(round,id){
  if(round.phase!=="act"||round.remaining===0||!CHILDREN.includes(id))return [];
  const config=ROUNDS[round.id];
  const ordinary=config.people[id].actions.flatMap(key=>{
    const choice=ACTIONS[id][key];
    if(choice.changes.repair&&(round.guidance[id]?.specificSuccess!==false||round.guidance[id].repaired))return [];
    return [{...choice,key}];
  });
  const support=config.seniors&&!round.support
    ? Object.entries(SENIORS).filter(([,senior])=>senior.targets.includes(id))
      .map(([key,senior])=>({...senior,key,senior:key,points:{"協調性":1,"先回りする力":1},tags:["used_support"]}))
    : [];
  return [...ordinary,...support,{
    key:"wait",label:"少し様子を見る",
    note:"頼み事を増やさず見守った。急ぐ作業は割り振りで補おう。",
    changes:{burden:-9,mood:1},points:{"観察力":1}
  }].filter(choice=>!round.used.includes(`${id}:${choice.key}`));
}

function changeChild(state,round,id,changes){
  const {problem,burden,ready,mood,trust,repair,cross}=changes;
  applyEffects(state,{problem:problem?{[id]:problem}:undefined,burden:burden?{[id]:burden}:undefined});
  round.ready[id]=clamp(round.ready[id]+(ready??0),0,6);
  state.management.motivation[id]=clamp(state.management.motivation[id]+(mood??0),0,4);
  if(trust)state.relationships[id]=clamp((state.relationships[id]??0)+trust,-4,6);
  if(repair&&round.guidance[id])round.guidance[id].repaired=true;
  for(const [other,delta] of Object.entries(cross??{}))changeChild(state,round,other,delta);
}

function angerIncident(state,round){
  if(state.problem.okuba<72||round.incidents.includes("okuba"))return false;
  round.incidents.push("okuba");
  round.ready.okuba=Math.max(0,round.ready.okuba-2);
  round.notes.okuba="声を荒らげ、作業を一度止めた。";
  round.log.push({text:"奥歯くん「ちゃんとやってるって言ってるだろ！！」 作業が一度止まった。",anger:true});
  return true;
}

export function takeManagementAction(state,round,id,key){
  const action=managementActions(round,id).find(item=>item.key===key);
  if(!action)return null;
  const actionId=`${id}:${key}`;
  round.used.push(actionId);
  round.remaining--;
  let result=null,text=action.note,changes=action.changes;
  if(action.senior)round.support={senior:action.senior,child:id};
  if(action.specific){
    result=resolveCheck({state:round,key:`instruction:${id}`,baseRate:1,specific:action.specific});
    round.guidance[id]={specificSuccess:result.specificSuccess,repaired:false};
    if(!result.specificSuccess){
      text=action.miss;
      changes={trust:1};
    }
  }
  changeChild(state,round,id,changes);
  round.notes[id]=text;
  round.log.push({text});
  if(round.id==="craft"&&state.problem.volde>=25&&state.problem.okuba>=45&&id!=="okuba"){
    changeChild(state,round,"okuba",{problem:6});
    round.log.push({text:"隣でまた笑い声が上がった。奥歯くんは折り目をつけ直し、口をぎゅっと結んだ。"});
  }
  const anger=angerIncident(state,round);
  addEvaluation(state,{
    eventId:eventId(round.id),target:id,choiceId:actionId,action:action.label,
    appropriate:action.appropriate??true,points:action.points,tags:action.tags,result,
    gradedKeys:Object.keys(action.points).length?Object.keys(action.points):["個別対応力"]
  });
  return {anger};
}

export function managementObservation(state,round,id){
  const {status,clue}=ROUNDS[round.id].people[id];
  const burden=state.burden[id]??0;
  const motivation=state.management.motivation[id];
  const problem=state.problem[id];
  let expression={id:"normal",label:"ふだんどおり"},hint="";
  if(problem>=58){
    if(id==="okuba"){
      expression=round.incidents.includes("okuba")?{id:"angry",label:"激怒"}:{id:"frustrated",label:"いらいら"};
    }else expression={id:"troubled",label:"険しい顔"};
    hint=id==="okuba"?"目の前の作業に戻れず、声が大きくなっている。":"手が止まり、周りの声が気になっている。";
  }else if(burden>=26){
    expression={id:"troubled",label:"笑顔のまま一息"};
    hint=id==="ham"?"返事はいつもどおり。でも、運ぶ前に何度も手を握り直す。"
      :id==="akane"?"頼み事にはうなずくが、自分の席に戻れていない。"
      :"さっきより返事が遅い。休める持ち場を考えたい。";
  }else if(motivation<=1){
    expression={id:"troubled",label:"上の空"};
    hint="自分から材料に手を伸ばさない。別の仕事なら動けるかもしれない。";
  }else if(round.guidance[id]?.specificSuccess===false&&!round.guidance[id]?.repaired){
    expression={id:"surprised",label:"気づいていない"};
    hint="本人は続けられそうだが、手順を合わせる仕事なら確認が必要。";
  }else if(round.ready[id]>=2)expression={id:"happy",label:"取り組み始めた"};
  if(!hint&&(state.relationships[id]??0)>=2)hint="困ったときはこちらを見て、声をかけるようになった。";
  const work=round.ready[id]>=3?"準備ができた":round.ready[id]>0?"手を動かし始めた":"着手前・要確認";
  return {status,clue,hint,expression,work,problem,note:round.notes[id]};
}

export function assignedChildren(round){
  return round.assignments.flatMap(pair=>[pair.lead,pair.help]).filter(Boolean);
}

export function assignManagementChild(round,index,role,id){
  if(round.phase!=="assign"||!round.assignments[index]||!["lead","help"].includes(role))return false;
  if(id&&!CHILDREN.includes(id))return false;
  const pair=round.assignments[index];
  if(id&&id!==pair[role]&&assignedChildren(round).includes(id))return false;
  pair[role]=id;
  return true;
}

const WORK_CHARGE={carry:17,plan:14,cook:11,precision:11,tech:8,creative:7,sport:9,welcome:8,make:9};
function contribution(state,round,id,skill,lead){
  if(!id)return 0;
  const talent=STRENGTHS[id][skill]??0;
  const fatigue=Math.max(0,(state.burden[id]??0)-23);
  const tension=Math.max(0,state.problem[id]-38);
  const motivation=state.management.motivation[id]-2;
  const trust=state.relationships[id]??0;
  const repetition=id==="hustler"&&!["tech","plan"].includes(skill)?8:0;
  return talent*(lead?11:7)+round.ready[id]*3+motivation*5+trust
    -Math.round(fatigue*.55+tension*.42)-repetition;
}

function repeatsDispute(round,pair){
  const {pair:arguing,settle}=ROUNDS[round.id].dispute;
  const team=[pair.lead,pair.help];
  return arguing.every(id=>team.includes(id))&&!settle.some(id=>round.used.includes(id));
}

function taskFit(state,round,task,pair){
  let score=22+contribution(state,round,pair.lead,task.lead,true)
    +contribution(state,round,pair.help,task.help,false);
  const team=[pair.lead,pair.help];
  if(repeatsDispute(round,pair)||
    (!["decorate","party"].includes(round.id)&&team.includes("okuba")&&team.includes("volde")&&state.problem.okuba>=45))score-=16;
  if(pair.lead==="obenjo"&&task.lead==="creative")score+=10;
  if(!pair.help&&task.lead==="carry")score-=6;
  return score;
}

export function managementPreview(state,round,index){
  const task=ROUNDS[round.id].tasks[index],pair=round.assignments[index];
  if(!pair.lead)return "担当を選んでください。";
  if(repeatsDispute(round,pair))return "さっき言い合った二人です。同じ係にすると、また手が止まりそうです。";
  const score=taskFit(state,round,task,pair);
  const preciseChild=pair[task.precise];
  if(["obenjo","katana"].includes(preciseChild)&&!round.guidance[preciseChild]?.repaired){
    if(round.guidance[preciseChild]?.specificSuccess===false)return "手順の違いが残っています。配置を変えれば負担を抑えられます。";
    if(!round.guidance[preciseChild])return "正確な手順が必要。本人なりの解釈で進める可能性があります。";
  }
  if([pair.lead,pair.help].some(id=>id&&(state.burden[id]??0)>=32))return "準備を急ぐと、すでに仕事の多い子に負担が重なりそうです。";
  if(!["decorate","party"].includes(round.id)&&[pair.lead,pair.help].includes("okuba")&&[pair.lead,pair.help].includes("volde")&&state.problem.okuba>=45)return "二人とも力はありますが、今は言い合いになりそうです。";
  if(score>=task.target+6)return "この組み合わせなら円滑に進みそうです。";
  if(score>=task.target-10)return "進められそうですが、時間内に揃うとは限りません。";
  return "このままでは時間が足りなそうです。担当や補助を見直せます。";
}

export function finishManagement(state,round){
  if(round.outcome)return round.outcome;
  if(round.phase!=="assign"||round.assignments.some(pair=>!pair.lead))return null;
  const config=ROUNDS[round.id];
  // Resolve the whole plan before applying fatigue from the assignments.
  const tasks=config.tasks.map((task,index)=>{
    const pair=round.assignments[index];
    const margin=taskFit(state,round,task,pair)-task.target;
    const baseRate=margin>=6?1:margin<=-20?0:clamp(.62+margin*.035,.18,.96);
    const support=round.support&&[pair.lead,pair.help].includes(round.support.child)?round.support.senior:null;
    const preciseChild=pair[task.precise];
    const specific=["obenjo","katana"].includes(preciseChild)?preciseChild:null;
    const guidance=specific?round.guidance[specific]:null;
    const result=resolveCheck({state:round,key:`task:${index}`,baseRate,support,specific:guidance?null:specific});
    const specificSuccess=guidance?.specificSuccess??result.specificSuccess;
    let outcome="unfinished",text="時間内にはそろわなかった。残った分はスタッフに引き継いだ。";
    if(result.basicSuccess&&specificSuccess){
      outcome="done";text="時間内に整った。次の作業へ進める。";
    }else if(guidance?.repaired&&result.basicSuccess){
      outcome="partial";text="違った部分を手直ししたおかげで、使える形まで進められた。";
    }else if(!specificSuccess){
      if(margin>=-12)outcome="partial";
      text="手順の受け取り方が違った。残った手直しはスタッフに引き継いだ。";
    }else if(margin>=-8){
      outcome="partial";text="形にはなったが、点検が残った。";
    }
    addEvaluation(state,{
      eventId:eventId(round.id),target:[pair.lead,pair.help].filter(Boolean).join(","),choiceId:`task:${index}`,
      action:`${task.title}の担当を決める`,appropriate:margin>=-8,points:{"観察力":1,"協調性":1},
      gradedKeys:["観察力","協調性"],
      result:{...result,specific,specificSuccess,success:outcome==="done"}
    });
    return {title:task.title,outcome,text:support?`年長組の手助けあり。 ${text}`:text,
      conflict:repeatsDispute(round,pair),result:{...result,specific,specificSuccess},pair:{...pair}};
  });
  const active=assignedChildren(round);
  for(const id of CHILDREN){
    const index=round.assignments.findIndex(pair=>pair.lead===id||pair.help===id);
    const isLead=index>=0&&round.assignments[index].lead===id;
    const skill=index>=0?config.tasks[index][isLead?"lead":"help"]:null;
    const charge=index<0?-14:Math.max(2,WORK_CHARGE[skill]-(isLead?0:5));
    changeChild(state,round,id,{burden:charge,mood:index<0?1:0});
    if(index<0&&state.problem[id]>30)changeChild(state,round,id,{problem:-5});
  }
  const done=tasks.filter(task=>task.outcome==="done").length;
  const partial=tasks.filter(task=>task.outcome==="partial").length;
  applyEffects(state,{progress:done*2+partial});
  round.outcome={tasks,done,partial,total:tasks.length,resting:CHILDREN.filter(id=>!active.includes(id))};
  round.phase="result";
  return round.outcome;
}

export function managementStoryBeat(state,{round,index,kind}){
  const task=state.management?.rounds[round]?.outcome?.tasks[index];
  if(!task)return null;
  const {story,staff,dispute}=ROUNDS[round];
  const {lead,help}=task.pair;
  const chars=[lead,help].filter(Boolean);
  const [start,assist,complete,partial,takeOver]=story[index];
  const name=id=>CHARACTERS[id].name;
  if(kind==="work"){
    const assistance=help?`${name(help)}は${assist}。`:"";
    return {speaker:"narrator",chars,text:`${name(lead)}が${start}。${assistance}`};
  }
  if(kind==="conflict"){
    return task.conflict?{speaker:dispute.pair[1],chars,text:dispute.reply}:null;
  }
  if(kind==="retort"){
    return task.conflict?{speaker:dispute.pair[0],chars,text:dispute.retort}:null;
  }
  if(task.outcome==="done"){
    const senior=task.result?.support;
    const recovery=task.conflict?"二人はしばらくして作業の手を動かした。":"";
    return {speaker:"narrator",chars:senior?[...chars,senior]:chars,
      text:`${recovery}${senior?`${name(senior)}にも手伝ってもらい、`:""}${complete}。`};
  }
  const progress=task.outcome==="partial"?`${name(lead)}は${partial}。`:"";
  return {speaker:"narrator",chars:[...chars,staff],text:`${progress}${name(staff)}が${takeOver}。`};
}
