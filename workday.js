import {CHILDREN, addEvaluation, applyEffects, resolveCheck} from "./engine.js";
import {CHARACTERS} from "./game-data.js";
import {STRENGTHS, SENIORS} from "./management-data.js";

const task=(id,title,target,skill,lead=null)=>({id,title,target,skill,lead});
const credit={craft:24,decorate:24,party:32};
export const SHIFT={
  craft:{title:"クリスマス工作",minutes:5,jobs:[
    task("stars","窓の星",8,"make"),task("rings","輪飾り",2,"make"),
    task("stage","舞台の大飾り",1,"creative"),task("boxes","材料を机に届ける",2,"carry")
  ]},
  decorate:{title:"会場の飾り付け",minutes:4,jobs:[
    task("wall","入口に星と輪飾りをつける",8,"make"),task("lights","LEDの試験点灯",3,"tech","hustler"),
    task("hang","舞台と客席に飾りを運ぶ",3,"carry")
  ]},
  party:{title:"開演までの最終準備",minutes:3,jobs:[
    task("kitchen","調理台とボウルを用意",3,"cook","okuba"),
    task("lights","たかお先生とLEDを最終確認",4,"tech","hustler"),
    task("gift","プレゼント台と客席を準備",3,"plan","akane"),
    task("show","出し物の立ち位置と道具を準備",3,"welcome")
  ]}
};
export const PERFORMANCES={pose:"変なポーズ大会",quiz:"クリスマスクイズ",song:"みんなで歌う"};
export const kidName=id=>CHARACTERS[id]?.name||id;
const record=(state,event,choice,action,points,appropriate=true,tags=[])=>addEvaluation(state,{
  eventId:event,choiceId:choice,action,points,appropriate,tags,gradedKeys:Object.keys(points)
});
const say=(speaker,text,expression="normal")=>({speaker,text,expression});
const byId=(shift,id)=>shift.jobs.find(job=>job.id===id);
const team=job=>[job.owner,job.helper].filter(Boolean);
const code=(id,job)=>id+":"+job.id;
const rand=(shift,key,options={})=>resolveCheck({state:shift,key,...options});
const problem=(state,id,delta)=>applyEffects(state,{problem:{[id]:delta}});
const burden=(state,id,delta)=>applyEffects(state,{burden:{[id]:delta}});

export function contactFamilies(state,children){
  if(children.length!==2||new Set(children).size!==2||children.some(id=>!CHILDREN.includes(id)||id==="akane"))return false;
  const correct=children.includes("obenjo")&&children.includes("volde");
  state.flags.contacted=[...children];
  state.flags.contactCorrect=correct;
  state.history.push({eventId:"cake_plan",choiceId:"contact_families",label:children.map(kidName).join("、")});
  record(state,"cake_plan","contact_families","保護者二人に連絡",{"先回りする力":correct?3:children.some(id=>["obenjo","volde"].includes(id))?1:0});
  return true;
}

export function openShift(state,id){
  const shifts=state.shifts??={};
  if(shifts[id])return shifts[id];
  const {minutes,jobs}=SHIFT[id];
  const craft=shifts.craft;
  const previousStars=state.management?.rounds.craft?.outcome?.tasks[0]?.outcome;
  const available=craft?.result?byId(craft,"stars").count:({done:8,partial:4,unfinished:0})[previousStars]??0;
  const rings=craft?.result?byId(craft,"rings").count:2;
  const decor=shifts.decorate;
  const planReady=state.flags.performance?1:0;
  const carry=id==="party"?{
    lights:decor?.result?byId(decor,"lights").count:0,
    show:planReady+(decor?.result&&byId(decor,"hang").count===3?1:0)
  }:{};
  const salt=Object.keys(SHIFT).indexOf(id)+1;
  return shifts[id]={id,phase:"assign",turn:0,left:minutes,jobs:jobs.map(j=>({
    ...j,owner:j.lead??"",helper:"",count:carry[j.id]??0
  })),available,rings,layout:"広げる",priority:jobs[0].id,issues:{},incidents:[],used:{},
    setback:decor?.result?.pending.some(i=>i.kind==="tease")?"入口の飾りの言い合い":null,
    senior:null,log:[],rngState:((state.seed??state.rngState)^Math.imul(salt,0x9e3779b9))>>>0,rolls:{}};
}

export function setJob(shift,id,role,child){
  const job=byId(shift,id);
  if(!job||shift.phase!=="assign"||!["owner","helper"].includes(role)||
    (job.lead&&role==="owner")||(child&&!CHILDREN.includes(child)))return false;
  if(child&&shift.jobs.some(entry=>(entry!==job||role!=="owner")&&entry.owner===child||
    (entry!==job||role!=="helper")&&entry.helper===child))return false;
  job[role]=child;
  return true;
}

function issue(shift,job,id,kind,text){
  const key=code(id,job);
  if(shift.used[key])return;
  shift.used[key]=true;
  shift.issues[key]={job:job.id,id,kind};
  shift.incidents.push(text);
  shift.log.push(say(id,text,kind==="fold"||kind==="load"?"troubled":"normal"));
}
const deviations={
  stars:{obenjo:["giant","できた！ 八個分の大きさの星、一個！"],katana:["wrong","星を描くんだよね。もう描けたよ。"]},
  rings:{obenjo:["wrong","一本ずつ結ぶより、全部つないで長くしたよ！"],katana:["wrong","輪、机の上に一列に並べたよ。できた。"]},
  wall:{obenjo:["wrong","入口にって言ってたから、ドアの取っ手に全部つけたよ！"],katana:["wrong","入口って、外から見たほう？ 外に貼ったよ。"]},
  hang:{katana:["wrong","客席の飾りを舞台に持ってきたよ。ここだよね？"]},
  gift:{obenjo:["wrong","札、全部キラキラの裏返しにしたよ！"],katana:["wrong","プレゼント台の札は、椅子に置くんだよね。"]}
};
function stepJob(state,shift,job){
  if(job.count>=job.target)return;
  if(job.owner===shift.resting&&!job.helper)return;
  for(const id of team(job)){
    if(id===shift.resting)continue;
    if(id==="ham"){burden(state,id,shift.turn===1?3:5);if(state.burden.ham>=14)state.flags.hamWork=job.title;}
    if(id==="akane"){burden(state,id,shift.turn===1?2:4);if(state.burden.akane>=12)state.flags.akaneWork=job.title;}
    const deviation=deviations[job.id]?.[id];
    if(deviation&&!shift.used[code(id,job)]&&!rand(shift,code(id,job),{specific:id}).specificSuccess){
      issue(shift,job,id,...deviation);
    }
  }
  if(shift.turn===1&&shift.id==="craft"){
    if(job.id==="rings"&&team(job).includes("hustler"))issue(shift,job,"hustler","bored","一個作った。あと何個も同じの？ のり、閉めていい？");
    if(job.id==="stars"&&team(job).includes("okuba")){
      issue(shift,job,"okuba","fold","ここの角が合わない。もう一回だけ折る。");
      problem(state,"okuba",16);
    }
    if(job.id==="boxes"&&team(job).includes("ham"))issue(shift,job,"ham","load","これも運ぶの？ うん。ぼくの箱はそのあとで。");
    if(team(job).includes("teaver")&&job.id!=="stage")issue(shift,job,"teaver","chat","テープで思い出した！ 昨日、うちの玄関に鳥がね……あっ、続き聞く？");
  }
  if(shift.id==="craft"&&shift.turn===2&&job.id==="stage"&&team(job).includes("hustler")){
    job.boost=1;
    shift.log.push(say("hustler","飾りの型は一枚だけ切る。折った紙を開けば左右同じになるよ。"));
  }
  if(shift.id==="decorate"&&shift.turn===1&&job.id==="wall"&&team(job).includes("volde")&&team(job).includes("okuba")){
    issue(shift,job,"volde","tease","赤、赤、赤！ 信号なら一生渡れませ〜ん！");
    problem(state,"okuba",19);
  }
  if(Object.values(shift.issues).some(i=>i.job===job.id))return;
  if(job.id==="stage"&&shift.turn===1&&shift.priority!=="stage")return;
  const fit=team(job).filter(id=>id!==shift.resting).reduce((rating,id)=>
    rating+STRENGTHS[id][job.skill]*(job.owner===id?1:.5),0);
  const boost=job.boost??0;
  const cap=job.id==="wall"?Math.min(job.target,shift.available+(shift.layout==="集める"?shift.rings*2:0)):job.target;
  const fatigue=(state.burden[job.owner]??0)>=25||state.problem[job.owner]>=72;
  const bored=job.owner==="hustler"&&!["tech","plan"].includes(job.skill);
  const speed=(job.id==="stars"?2:1)+(shift.priority===job.id?1:0)+(fit>=4?1:0)+boost-Number(fatigue||bored);
  job.count=Math.min(cap,job.count+Math.max(0,speed));
  job.boost=0;
  if(job.count>=job.target)shift.log.push(say(job.owner,"「"+job.title+"」、できたよ！","happy"));
}

function tick(state,shift){
  shift.turn++;shift.left--;
  if(shift.id==="craft"&&shift.turn===2&&Object.values(shift.issues).some(i=>i.kind==="chat")){
    const neighbor=shift.jobs.find(job=>job.count<job.target&&!Object.values(shift.issues).some(i=>i.job===job.id));
    if(neighbor){
      neighbor.boost=(neighbor.boost??0)-1;
      shift.log.push(say("narrator","隣の係までティーバーちゃんの話を聞き始めて、手が遅くなった。"));
    }
  }
  for(const job of shift.jobs)stepJob(state,shift,job);
  delete shift.resting;
  const stuck=Object.values(shift.issues).some(i=>i.kind==="fold"||i.kind==="tease");
  if(stuck&&shift.turn>1){
    if(shift.id==="craft"&&shift.jobs.some(j=>team(j).includes("volde"))&&!shift.used.joke){
      shift.used.joke=true;
      shift.log.push(say("volde","それ何個目の失敗〜？"),say("okuba","まだ失敗って決まってねえよ！"));
      problem(state,"okuba",18);
    }
    problem(state,"okuba",12);
    if(state.problem.okuba>=70&&!shift.used.anger){
      shift.used.anger=true;
      shift.incidents.push("奥歯くんが激怒。");
      shift.log.push({...say("okuba","数えてないで手伝えよ！ ぼくはちゃんと作ってんだよ！！"),anger:true});
    }
  }
  for(const id of ["ham","akane"]){
    if(!shift.jobs.some(job=>team(job).includes(id)))burden(state,id,-3);
  }
  if(!shift.left||shift.jobs.every(j=>j.count>=j.target)){
    shift.phase="result";
    shift.result={done:shift.jobs.filter(j=>j.count>=j.target).length,
      handoff:shift.jobs.filter(j=>j.count<j.target).map(j=>j.title),pending:Object.values(shift.issues)};
    const fraction=shift.jobs.reduce((total,job)=>total+job.count/job.target,0)/shift.jobs.length;
    applyEffects(state,{progress:Math.round(credit[shift.id]*fraction)});
  }
}

export function startShift(state,shift){
  if(shift.phase!=="assign"||!shift.jobs.every(job=>job.owner))return false;
  shift.phase="work";
  shift.log=shift.jobs.map(job=>say("narrator",kidName(job.owner)+(job.helper?"と"+kidName(job.helper):"")+"が「"+job.title+"」を始めた。"));
  if(shift.id==="decorate"){
    shift.log.push(say("volde","カタナちゃん、背が低いね〜〜。"),say("volde","あれ、カタナちゃんどこいった〜？ 見えな〜い。"),say("katana","ここにいるよ。下のリボンはこっちから届くし。"));
    shift.log.push(say("narrator",shift.layout==="集める"?"担当の子が入口の真ん中に飾りを集め始めた。":"担当の子が入口の左右に飾りを分け始めた。"));
  }
  if(shift.id==="party"&&shift.setback)shift.log.push(say("narrator",shift.setback+"で止まった場所は、まだ飾りが片側に寄っている。"));
  tick(state,shift);
  return true;
}

const responses={
  giant:["星を頼み直す","窓に並べたいから、今度は小さいのをお願い。","小さいのをいっぱいね！"],
  wrong:["置き場所を見せる","こっちに一つだけ置いてみて。","あ、ここね。"],
  fold:["折り目を一緒に押さえる","ここだけ押さえるね。はさみはお願いしていい？","切るのはオレがやる。"],
  bored:["作り方の仕組みを任せる","一気に貼れる方法、考えられる？","それなら、紙を先に端まで並べよう。"],
  load:["荷物を分けて休ませる","いったん箱置こう。残りは一箱ずつ運ぼうよ。","じゃあ、その前に水飲んでくる。"],
  chat:["次の合図を頼む","その話の続き、あとで聞くから合図お願い！","はーい！ 次の机、のり空いたよー！"],
  tease:["色の並びを決めてもらう","どこなら赤が見えやすい？ 指さしてくれる？","入口から右。ほら、そこに白が空いてる。"]
};

export function shiftOptions(state,shift){
  if(shift.phase!=="work")return [];
  const options=[{key:"wait",label:"次の時間まで見守る"}];
  for(const [key,i] of Object.entries(shift.issues)){
    const job=byId(shift,i.job);
    options.push({key:"fix:"+key,child:i.id,label:kidName(i.id)+"に「"+responses[i.kind][0]+"」"});
    if(i.kind==="giant"&&byId(shift,"stage").count<1)options.push({key:"reuse:"+key,child:i.id,label:"巨大な星を舞台飾りに回す"});
    for(const child of CHILDREN.filter(id=>!shift.jobs.some(j=>team(j).includes(id)))){
      options.push({key:"replace:"+key+":"+child,child:i.id,label:job.title+"を"+kidName(child)+"に交代"});
    }
  }
  if(shift.id==="decorate"&&byId(shift,"wall").count<byId(shift,"wall").target&&shift.available<8){
    options.push({key:"make",label:"残り時間で星を二つ作り足す"});
    if(shift.layout!=="集める")options.push({key:"layout",label:"星を入口に集めて空白は輪飾りで埋める"});
  }
  if(shift.id==="decorate"&&!shift.senior)for(const [id,s] of Object.entries(SENIORS)){
    for(const job of shift.jobs.filter(j=>j.count<j.target)){
      options.push({key:"senior:"+id+":"+job.id,child:job.owner,label:kidName(id)+"に「"+job.title+"」を手伝ってもらう"});
    }
  }
  for(const job of shift.jobs.filter(job=>job.count<job.target&&!Object.values(shift.issues).some(i=>i.job===job.id))){
    options.push({key:"assist:"+job.id,child:job.owner,label:"「"+job.title+"」を優先して手伝う"});
  }
  for(const id of ["ham","akane"].filter(id=>(state.burden[id]??0)>=10&&shift.jobs.some(j=>team(j).includes(id)))){
    options.push({key:"rest:"+id,child:id,label:kidName(id)+"に一息ついてもらう"});
  }
  return options;
}

export function advanceShift(state,shift,key){
  const option=shiftOptions(state,shift).find(o=>o.key===key);
  if(!option)return false;
  const [action,a,b,c]=key.split(":");
  shift.log=[];
  let tags=[],effective=true;
  if(["fix","replace","reuse"].includes(action)){
    const issueKey=a+":"+b;
    const i=shift.issues[issueKey],job=byId(shift,b);
    if(action==="replace"){
      job[job.owner===a?"owner":"helper"]=c;
      shift.log.push(say("player",kidName(c)+"、こっちお願い！"),say(c,"わかった。こっち持ってくね。"));
    }else if(action==="reuse"){
      byId(shift,"stage").count=1;
      shift.log.push(say("player","その大きさなら舞台に置けそう！"),say("obenjo","ほらね〜！ 客席からでも見えるよ！"));
    }else{
      const [,request,reply]=responses[i.kind];
      effective=!["obenjo","katana"].includes(a)||!["wrong","giant"].includes(i.kind)||
        rand(shift,"retry:"+shift.turn+":"+issueKey,{specific:a}).specificSuccess;
      shift.log.push(say("player",request),say(a,effective?reply:a==="obenjo"?"もう一個、大きいの作った！":"あれ。反対のほうだった？"));
      if(i.kind==="bored")job.boost=1;
      if(i.kind==="load"){burden(state,a,-12);tags=["ham_noticed"];}
      if(i.kind==="fold"){problem(state,a,-29);tags=["okuba_listened"];}
      if(i.kind==="tease"){problem(state,"okuba",-19);tags=["volde_listened"];}
      if(a==="katana")tags=["katana_patient"];
    }
    if(effective)delete shift.issues[issueKey];
  }else if(action==="make"){
    shift.available=Math.min(8,shift.available+2);
    shift.log.push(say("player","端の折り紙を使って、あと二つだけ作ろう。"),say("narrator","並べられる星が増えた。"));
  }else if(action==="layout"){
    shift.layout="集める";
    shift.log.push(say("player","星を真ん中に寄せよう。両側には輪飾りでどう？"));
  }else if(action==="senior"){
    shift.senior=a;
    state.flags[{chigero:"seniorChigero",toshi:"seniorToshi",maeda:"seniorMaeda"}[a]]=true;
    const job=byId(shift,b);
    const relevant=Object.entries(shift.issues).filter(([,i])=>i.job===b);
    const specific=relevant.map(([,i])=>i.id).find(id=>id==="obenjo"||id==="katana");
    effective=rand(shift,"senior:"+b,{baseRate:.45,support:a,specific}).success;
    shift.log.push(say(a,a==="toshi"?"一個やってみるから、ここだけ見てて。":a==="maeda"?"はい、止まった人から一回手を上げて！":"その箱どけるよ。手、空いた？"));
    shift.log.push(say(job.owner,effective?"あ、そこなら手が届く。できそう！":"待って、まだこっちが引っかかってる！"));
    if(effective){
      for(const [key] of relevant)delete shift.issues[key];
      job.boost=1;
    }
    tags=["used_support"];
  }else if(action==="assist"){
    const job=byId(shift,a);
    shift.priority=a;job.boost=1;
    const reply={lights:"じゃあ合図出して。こっちで色を変える。",gift:"案内札を持っててくれる？",
      kitchen:"ボウル置くから、そこの道具どけて！",show:"そこに立ってみて。客席から見えるか確認する！",
      hang:"箱の反対側、持って！",boxes:"こっちの机にものりお願い！"};
    shift.log.push(say("player","今はこっちを先にやろう。"),say(job.owner,reply[a]??"じゃあ、こっち押さえてて！"));
  }else if(action==="rest"){
    shift.resting=a;
    burden(state,a,-15);
    if(a==="ham"&&state.burden.ham<14)delete state.flags.hamWork;
    if(a==="akane"&&state.burden.akane<12)delete state.flags.akaneWork;
    tags=[a+"_noticed"];
    shift.log.push(say("player","今なら少し休めそうだよ。"),say(a,"うん。じゃあ、ちょっと座ろうかな。"));
  }else shift.log.push(say("narrator","時計の針が進んだ。その間も、作業は続いた。"));
  if(action!=="wait")record(state,"shift-"+shift.id,"turn-"+shift.turn,option.label,{"観察力":1,"個別対応力":1},effective,tags);
  tick(state,shift);
  return true;
}

export function openMatch(state){
  return state.match??={phase:"team",team:["teaver","katana","ham","okuba"],score:[0,0],turn:0,log:[],pants:false,
    rngState:((state.seed??state.rngState)^0xf02caa79)>>>0,rolls:{}};
}
export function playMatch(state,match,call){
  if(match.phase!=="play"||!match.team.includes(call)||(call==="ham"&&match.pants==="after"))return false;
  match.log=[];
  const ability={teaver:.80,katana:.62,ham:.65,okuba:.66,volde:.47,obenjo:.47,hustler:.45,akane:.65};
  const lines={
    teaver:"相手の足と足の間に、ティーバーちゃんが速いパスを通した。味方のつま先にぴたりと届く。",
    katana:"カタナちゃんが猛烈なスピードでボールへ突進した。追いかけた相手が二人とも置いていかれた。",
    ham:"ハムくんが肩を入れてゴール前をふさぐ。はね返ったボールが味方のところへ転がった。",
    okuba:"奥歯くんが先に回り込み、こぼれたボールをゴール前へ蹴り返した。",
    volde:"ぼるでちゃんは空いた場所を見抜いた。蹴ったボールだけが、思った方へ行かない。",
    obenjo:"おべんじょちゃんがかかとで蹴った。本人がいちばん驚いて振り向いた。",
    hustler:"ハスラーくんが一歩だけ横へずれ、真正面から来たボールを止めた。",
    akane:"笛を預けたあかねくんは、笑いながらゴール前へ駆け込んだ。"
  };
  const rate=ability[call]-(match.last===call ? .17 : 0);
  const success=rand(match,"kick:"+match.turn,{baseRate:rate,specific:call==="katana"?"katana":null}).success;
  match.log.push(say("narrator",lines[call]));
  if(success){match.score[0]++;match.log.push(say("children","入ったー！"));}
  else if(rand(match,"counter:"+match.turn,{baseRate:.68}).success){
    match.score[1]++;match.log.push(say("narrator","相手がこぼれ球を拾い、逆のゴールに入れた。"));
  }else match.log.push(say("narrator","ボールがラインを割った。得点は動かない。"));
  match.last=call;
  match.turn++;
  if(match.turn===2&&!match.pants){
    match.phase="pants";
    const side=match.team.includes("ham")?"":"相手チームの";
    match.log.push({...say("narrator",side+"ハムくんがゴール前のボールに足を伸ばした。太ももの縫い目がパァンと鳴った。"),se:"burst"},
      say("ham","……座ってるほうが、目立たないかな。"));
  }else if(match.turn===4){
    match.phase="result";
    if(!match.changed)match.log.push(say("narrator","試合後、ハムくんはたかお先生に替えのズボンをもらって着替えた。"));
    applyEffects(state,{progress:match.score[0]});
    record(state,"match","final","チームと試合の指示",{"協調性":match.score[0]});
  }
  return true;
}
export function handlePants(state,match,action){
  if(match.phase!=="pants"||!["teacher","akane","after"].includes(action))return false;
  match.pants=action;match.changed=action!=="after";match.phase="play";
  const id=action==="akane"?"akane":"takao";
  match.log=[action==="after"?say("ham","じゃあ終わるまでここ座ってるね。"):say(id,"替えがあったよ！ 教室で着替えておいで。")];
  if(match.changed)match.log.push(say("narrator","ハムくんはズボンをはき替えて戻ってきた。"));
  if(action==="akane"){burden(state,"akane",10);state.flags.akaneWork="ハムくんの替えのズボン探し";}
  record(state,"match","pants",action==="after"?"試合後に着替える":"替えのズボンを探す",{"個別対応力":1},match.changed);
  return true;
}
