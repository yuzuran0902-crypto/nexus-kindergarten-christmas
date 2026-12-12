import {CHILDREN, addEvaluation, applyEffects, resolveCheck} from "./engine.js";
import {CHARACTERS} from "./game-data.js";
import {STRENGTHS} from "./management-data.js";

const task=(id,title,target,skill,lead=null)=>({id,title,target,skill,lead});
const credit={craft:24,decorate:24,party:32};
export const SHIFT={
  craft:{title:"クリスマス工作",minutes:60,stepMinutes:10,jobs:[
    task("stars","窓の星",8,"make"),task("rings","輪飾り",2,"make"),
    task("stage","舞台の大飾り",1,"creative"),task("boxes","材料を机に届ける",2,"carry")
  ]},
  decorate:{title:"会場の飾り付け",minutes:60,stepMinutes:10,jobs:[
    task("wall","入口に星と輪飾りをつける",8,"make"),task("lights","LEDの試験点灯",3,"tech","hustler"),
    task("hang","舞台と客席に飾りを運ぶ",3,"carry")
  ]},
  party:{title:"開演までの最終準備",minutes:40,stepMinutes:10,jobs:[
    task("kitchen","ケーキを仕込む",3,"cook","okuba"),
    task("lights","たかお先生とLEDを最終確認",4,"tech","hustler"),
    task("gift","プレゼント台と客席を準備",3,"plan","akane"),
    task("show","出し物の立ち位置と道具を準備",3,"welcome")
  ]}
};
export const PERFORMANCES={pose:"変なポーズ大会",quiz:"クリスマスクイズ",song:"みんなで歌う"};
export const ROSTER={
  okuba:["短気で責任感が強い","料理・段取り","折り紙","頼りになるけどマジで短気。工作で失敗してるときは煽らないこと。料理は任せていいです。あと奥歯がないです。","折り直しや煽りが続くと激怒する。"],
  obenjo:["一生懸命で独自の工夫を足す。白味噌が好き","自由工作","数や形をそろえる作業","誰よりも頑張ってくれます。ただ、頼んだことをやってくれる確率は1/3です。残りの2/3で何をするかは俺にも分かりません。","指示の意味は分かる。指示どおり 1/3、別のことをする 2/3。"],
  katana:["分かったつもりで動く","手を動かす作業・走り込み","口頭指示・複数手順","話を理解している確率は半分。分かった？って聞くと分かったって言います。あんまり信用しないでください。人が何か食べてると「いいな〜」って言ってきます。","指示を理解する確率 1/2。失敗しても悪びれず作業を進める。"],
  teaver:["おしゃべりでしっかり者","サッカー・合図・段取り","周りを黙らせること","普通にしっかりしてます。ただめっちゃ喋ります。ドラマとサッカーと恋バナの話を振ると長いです。","本人は会話中も仕事を進める。聞き入った隣の係が遅れることがある。"],
  ham:["大柄で頼みを断りにくい","運搬・守備","頼まれ事を断る","基本何を頼んでもやってくれます。頼みすぎ注意。宮城から歩いて来てるので体力は心配しなくていいです。ズボンは心配です。","掛け持ちが続くと本人の工程が止まる。"],
  volde:["仕事が早い・冷笑系","配置・色合わせ・段取り","運動","メスガキです。仕事は早いです。奥歯くん、おべんじょちゃん、カタナちゃんあたりをよくいじってます。奥歯くんと組ませるときは注意。としさんが大好きです。","工作などの作業で手が早い。終わると他の係をのぞくことがある。"],
  hustler:["ボンボン・興味の差が激しい","プログラミング・照明","単純作業","できるけどやらないことがあります。プログラミングだと急に元気になります。買い物を任せるときは金額を確認してください。","単純作業に飽きる。凝った技術に時間を使うこともある。"],
  akane:["気が利く企画担当","企画・全体の段取り","頼まれ事を増やさずに済ませること","めちゃくちゃ気が利きます。俺が言う前にやってくれてることも多いです。あかねくんがいるからって他の子まで任せないように。","スポーツと贈り物を企画。仕事が集中すると自分の出番が遅れる。"]
};
export const ROSTER_FOOT="困ったら俺に聞いてください。俺も分かんないことありますけど。";
export const kidName=id=>CHARACTERS[id]?.name||id;
const record=(state,event,choice,action,points,appropriate=true,tags=[])=>addEvaluation(state,{
  eventId:event,choiceId:choice,action,points,appropriate,tags,gradedKeys:Object.keys(points)
});
const say=(speaker,text,expression)=>expression?{speaker,text,expression}:{speaker,text};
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
  const {minutes,stepMinutes,jobs}=SHIFT[id];
  const turnLimit=minutes/stepMinutes;
  if(shifts[id]){
    const shift=shifts[id];
    if(shift.phase!=="result"&&shift.turnLimit!==turnLimit){
      shift.left=Math.max(1,turnLimit-shift.turn);
      shift.turnLimit=turnLimit;
    }
    return shift;
  }
  const craft=shifts.craft;
  const previousStars=state.management?.rounds.craft?.outcome?.tasks[0]?.outcome;
  const available=craft?.result?byId(craft,"stars").count:({done:8,partial:4,unfinished:0})[previousStars]??0;
  const rings=craft?.result?byId(craft,"rings").count:2;
  const decor=shifts.decorate;
  const planReady=state.flags.performance?1:0;
  const carry=id==="party"?{
    kitchen:3,
    lights:decor?.result?byId(decor,"lights").count+(byId(decor,"lights").count===3&&!state.flags.starMount?1:0):0,
    show:planReady+(decor?.result&&byId(decor,"hang").count===3?1:0)
  }:id==="decorate"&&state.flags.starStencil?{wall:Math.min(1,available)}:{};
  const salt=Object.keys(SHIFT).indexOf(id)+1;
  return shifts[id]={id,phase:"assign",turn:0,left:turnLimit,turnLimit,jobs:jobs.map(j=>({
    ...j,owner:j.lead??(id==="party"?j.id==="show"?"teaver":j.id==="gift"?"akane":"":""),helper:"",count:carry[j.id]??0
  })),available,rings,layout:"広げる",priority:jobs[0].id,issues:{},incidents:[],used:{},
    setback:decor?.result?.pending.some(i=>i.kind==="tease")?"入口の飾りの言い合い":null,
    senior:null,log:[],rngState:((state.seed??state.rngState)^Math.imul(salt,0x9e3779b9))>>>0,rolls:{}};
}

export function applyMisoStoryResult(state,result){
  if(state.misoResult)return false;
  state.misoResult=result;
  if(result.won){
    applyEffects(state,{progress:4});
    record(state,"sports","miso_catch","味噌を全員に回した",{"協調性":2,"先回りする力":1});
  }else problem(state,"obenjo",result.last?.id==="obenjo"?8:6);
  return true;
}

export function applyStarCutResult(state,result){
  if(state.starCut)return false;
  const shift=openShift(state,"craft");
  const success=result.closed&&result.score>=80;
  if(success&&shift.phase==="assign"){
    const stars=byId(shift,"stars");
    stars.count=Math.min(stars.target,stars.count+1);
  }
  const irritation={great:-6,good:-4,crooked:3,bad:8,terrible:10};
  problem(state,"okuba",irritation[result.grade]);
  state.starCut=result;
  return true;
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
  const expression=id==="obenjo"?"confident":id==="katana"?"confused":
    id==="volde"?"mocking":kind==="fold"?"frustrated":kind==="load"?"troubled":"normal";
  shift.log.push(say(id,text,expression));
  if(kind==="wrong"||kind==="giant")shift.log.push(say("narrator",kidName(id)+(id==="obenjo"?"は指示と違うものを作った。":"は指示を別の意味に受け取った。")));
}
const deviations={
  stars:{obenjo:["giant","できた！ 八個分の大きさの星、一個！"],katana:["wrong","星を描くんだよね。もう描けたよ。"]},
  rings:{obenjo:["wrong","一本ずつ結ぶより、全部つないで長くしたよ！"],katana:["wrong","輪、机の上に一列に並べたよ。できた。"]},
  wall:{obenjo:["wrong","入口にって言ってたから、ドアの取っ手に全部つけたよ！"],katana:["wrong","入口って、外から見たほう？ 外に貼ったよ。"]},
  hang:{katana:["wrong","客席の飾りを舞台に持ってきたよ。ここだよね？"]},
  gift:{obenjo:["wrong","全員で話せるように、椅子を輪に並べたよ！"],katana:["wrong","椅子はぜんぶ上に重ねておいたよ。"]}
};
export const TASK_GUIDES={
  stars:{obenjo:["窓に並べる数を伝え直す","窓に並べるから、一つずつ分けて八個ね。","窓に一個ずつ置くんだね！","並べやすいように二個ずつつないだよ！"],katana:["折る手順を見せる","描くんじゃなくて、この角を折るんだよ。","あ、紙の方を折るのか。","角だけ残して切ったよ。"]},
  rings:{obenjo:["二本で分けるよう頼む","入口の左右で使うから二本に分けてほしいな。","左右に一本ずつね！","じゃあ両側から一本ずつつないで真ん中でつなげたよ！"],katana:["輪を通す向きを見せる","机に置く前に、この輪に次の紙を通してね。","通してから留めるのか。","輪の中に紙を置いたよ。"]},
  wall:{obenjo:["入口の空いた場所を指定する","取っ手は空けて、この壁の二か所に分けてね。","分けておけば戸も開くね！","戸の裏なら取っ手が空くと思ったんだけど！"],katana:["室内側を指す","いったん中へ戻って、この壁を見て。","あ、外に出なくていいのか。","外からこの壁が見えるところに貼ったよ。"]},
  hang:{katana:["運ぶ先まで一緒に見る","箱は舞台じゃなくて、こっちの客席へ。","座るほうね。そこに置く。","箱を舞台に置いて自分だけ客席に座ったよ。"]},
  gift:{obenjo:["通路を空けて椅子を並べ直す","真ん中はサンタさんが通るから、二列に並べよう。","真ん中を空けるんだね！","通り道は輪の外側にしたよ！"],katana:["椅子を一脚ずつ置く見本を見せる","一脚ずつここから横へ並べてね。","上じゃなくて横か。","机の上で横に並べたよ。"]}
};
const PAIR_LINES={
  stars:["その星、どの角から見たら星に見えるの〜？","途中で横から見るな！ まだ折ってんだよ！","星に見えるかどうかは、折り終わってから言えよ！！"],
  rings:["その輪だけ小さっ。指輪も作ってたの〜？","輪飾りだよ！ 今つなぐから持ってて！","指輪じゃねえよ！ 笑ってないでそっちの輪を持ってくれよ！！"],
  stage:["でっかいね〜。大きさ以外は今日中に決まる？","切り終わるまで勝手に向き変えんな！","まだ切ってるんだよ！ 勝手に紙を回すなって！！"],
  boxes:["その箱、紙しか入ってないよ？ なんで二人で持ってるの〜？","落ちないように底を押さえてんだよ！","紙が落ちるから底を押さえてんだよ！ そっちも持ってくれよ！！"],
  wall:["赤、赤、赤！ 信号なら一生渡れませ〜ん！","入口から見えるように置いたんだよ！ 勝手に剥がすな！","信号じゃねえよ！ 貼ったそばから剥がすなって！！"],
  hang:["その箱ごと舞台に出すの？ 余興は引っ越しでーす！","置く場所を探してる途中だ！ 出すわけないだろ！","引っ越しじゃねえよ！ 舞台に置く場所を探してんだよ！！"],
  kitchen:["そのボウルの場所、奥歯シェフの指定席ですか〜？","その場所じゃないと手が届かないんだよ。そこ戻して！","ボウルを動かすなよ！ そこじゃ手が届かないんだよ！！"]
};
const WORK_PAIRS=[
  {kids:["okuba","obenjo"],jobs:["stars","rings","stage"],lines:[
    ["obenjo","切れ端も貼っていい？ こっち、まだ何もないよ。"],["okuba","表に貼る分は揃えたい。裏は好きにしていいよ。"]]},
  {kids:["okuba","katana"],jobs:["stars","rings"],lines:[
    ["katana","押さえててって、こっち？"],["okuba","そう。そこ押さえてくれたらきれいに切れる。"]],boost:1},
  {kids:["obenjo","volde"],jobs:["stars","rings","stage"],lines:[
    ["volde","その色いいじゃん。私が選んだって言ってもいい？"],["obenjo","いいよ〜！ ぼるでちゃんが貼るなら！"]]},
  {kids:["katana","volde"],jobs:["stars","rings","wall"],lines:[
    ["volde","カタナちゃん、どこまでできた？"],["katana","あと一個。今聞かれたから何個目だったか忘れた。"],["volde","じゃあ数えるのは私ね。手は止めないで。"]],boost:1},
  {kids:["teaver","volde"],jobs:["stars","rings","stage","wall"],lines:[
    ["teaver","ドラマでさ、寝たふりしたままお腹が鳴ったの！","laugh"],["volde","続き教えて！ ……いま私、何枚切った？"]],boost:-1},
  {kids:["hustler","obenjo"],jobs:["rings","stage"],lines:[
    ["obenjo","紙がもうないよ〜！"],["hustler","使い切るのだけ早いね。","mocking"],["hustler","半分に折ってから切ろう。一回で二枚できる。","normal"],["obenjo","じゃあ色違いで二枚にしよ！"]],boost:1},
  {kids:["ham","akane"],jobs:["boxes","hang","gift"],lines:[
    ["akane","箱の名前はぼくが見る。ハムくんは一つずつ持ってきて。"],["ham","じゃあ戻るたびに聞くね。二人なら間違えなさそう。"]],boost:1}
];

function stepJob(state,shift,job){
  if(job.released||job.count>=job.target)return;
  if(shift.id==="party"&&job.id==="lights"&&state.flags.starMount&&shift.priority!=="lights")return;
  if(job.owner===shift.resting&&!job.helper)return;
  for(const id of team(job)){
    if(id===shift.resting)continue;
    if(id==="ham"){burden(state,id,shift.turn===1?3:5);if(state.burden.ham>=14)state.flags.hamWork=job.title;}
    if(id==="akane"){burden(state,id,shift.turn===1?2:4);if(state.burden.akane>=12)state.flags.akaneWork=job.title;}
    const deviation=deviations[job.id]?.[id];
    if(deviation&&!shift.used[code(id,job)]&&!rand(shift,code(id,job),{specific:id}).specificSuccess){
      issue(shift,job,id,...deviation);
      if(deviation[0]==="giant"){
        shift.log.push({...say("yamaken","おべんじょちゃん、その星もうちょっと持ってて。カシャッ。","happy"),se:"shutter"});
      }
    }
  }
  if(shift.turn===1&&shift.id==="craft"){
    if(job.id==="rings"&&team(job).includes("hustler"))issue(shift,job,"hustler","bored","一個作った。あと何個も同じの？ のり、閉めていい？");
    if(job.id==="stars"&&team(job).includes("okuba")){
      issue(shift,job,"okuba","fold","ここの角が合わない。もう一回だけ折る。");
      problem(state,"okuba",16);
    }
    if(job.id==="boxes"&&team(job).includes("ham"))issue(shift,job,"ham","load","これも運ぶの？ うん。ぼくの箱はそのあとで。");
    if(team(job).includes("teaver")&&job.id!=="stage"){
      const activity={stars:"星の角は折ったよ！",rings:"輪飾りの端は押さえてるよ！",boxes:"こっちの箱は運んだよ！"};
      const chat={stars:"帰り道で白い猫見たよ。",rings:"今日の靴下、左右で柄が違った！",boxes:"お昼、何出るかな。"};
      if(!team(job).includes("volde"))shift.log.push(say("teaver",chat[job.id]+" "+activity[job.id],"excited"));
      shift.used.teaverChat=true;
    }
  }
  if(shift.id==="craft"&&shift.turn===2&&job.id==="stage"&&team(job).includes("hustler")){
    job.boost=1;
    shift.log.push(say("hustler","飾りの型は一枚だけ切る。折った紙を開けば左右同じになるよ。"));
  }
  if(PAIR_LINES[job.id]&&team(job).includes("volde")&&team(job).includes("okuba")&&!shift.used[code("volde",job)]){
    const [joke,reply]=PAIR_LINES[job.id];
    issue(shift,job,"volde",job.id==="wall"?"tease":"pair",joke);
    shift.log.push(say("okuba",reply,"frustrated"));
    problem(state,"okuba",19);
    state.flags.workJoke=true;
  }
  if(Object.values(shift.issues).some(i=>i.job===job.id))return;
  const pair=WORK_PAIRS.find(entry=>entry.jobs.includes(job.id)&&entry.kids.every(id=>team(job).includes(id)));
  if(pair&&!shift.used["team:"+job.id]){
    shift.used["team:"+job.id]=true;
    shift.log.push(...pair.lines.map(([speaker,text,expression])=>say(speaker,text,expression)));
    job.boost=(job.boost??0)+(pair.boost??0);
    if(pair.kids.includes("teaver"))state.flags.dramaDuo=true;
  }
  if(job.id==="stage"&&shift.turn===1&&shift.priority!=="stage")return;
  const fit=team(job).filter(id=>id!==shift.resting).reduce((rating,id)=>
    rating+STRENGTHS[id][job.skill]*(job.owner===id?1:.5),0);
  const boost=job.boost??0;
  const cap=job.id==="wall"?Math.min(job.target,shift.available+(shift.layout==="集める"?shift.rings*2:0)):job.target;
  const fatigue=(state.burden[job.owner]??0)>=25||state.problem[job.owner]>=72;
  const bored=job.owner==="hustler"&&!["tech","plan"].includes(job.skill);
  const speed=(job.id==="stars"?2:1)+(shift.priority===job.id?1:0)+(fit>=4?1:0)+boost-Number(fatigue||bored)+
    Number(team(job).includes("volde")&&shift.resting!=="volde")+Number(team(job).includes("ham")&&job.skill==="carry"&&shift.resting!=="ham");
  job.count=Math.min(cap,job.count+Math.max(0,speed));
  job.boost=0;
  if(job.count>=job.target){
    if(job.id==="lights"&&job.owner==="hustler"){
      shift.log.push({...say("takao","うん、ちゃんと切り替わった。ぼくらの照明、できたね。","happy"),se:"led"});
    }
    shift.log.push(say(job.owner,"「"+job.title+"」、できたよ！",job.owner==="teaver"?"confident":"happy"));
  }
}

function tick(state,shift){
  shift.turn++;shift.left--;
  if(shift.id==="craft"&&shift.turn===2&&shift.used.teaverChat){
    const neighbor=shift.jobs.find(job=>job.count<job.target&&!team(job).includes("teaver")&&!Object.values(shift.issues).some(i=>i.job===job.id));
    if(neighbor&&team(neighbor).includes("volde")){
      neighbor.boost=(neighbor.boost??0)-1;
      shift.log.push(say("narrator","隣の係までティーバーちゃんの話を聞き始めて、手が遅くなった。"));
      if(team(neighbor).includes("volde")){
        shift.log.push(say("volde","さっき話してたの、何のドラマ？"),say("teaver","帰りに教える！ 今はそこ押さえてて。","confident"));
        state.flags.dramaDuo=true;
      }
    }
  }
  if(shift.turn===2&&shift.id!=="party"){
    const ham=shift.jobs.find(j=>team(j).includes("ham")&&j.count<j.target);
    const akane=shift.jobs.find(j=>team(j).includes("akane")&&j.count<j.target);
    if(ham&&akane&&ham!==akane&&!shift.resting){
      ham.boost=(ham.boost??0)-1;
      akane.boost=(akane.boost??0)-1;
      burden(state,"ham",7);burden(state,"akane",7);
      shift.incidents.push("ハムくんとあかねくんが隣の係を掛け持ち。");
      shift.log.push(say("akane","ぼく、向こうに道具届けてくる。箱だけお願い！"),say("ham","うん。あれ、ぼくの箱はどこに置いたっけ。"));
    }
  }
  for(const job of shift.jobs)stepJob(state,shift,job);
  const voldeDone=shift.jobs.some(j=>team(j).includes("volde")&&j.count>=j.target);
  for(const [key,i] of Object.entries(shift.issues)){
    if(shift.used["reaction:"+key])continue;
    const group=team(byId(shift,i.job));
    if(i.id==="obenjo"&&group.includes("okuba")){
      shift.log.push(say("okuba","頼んだ数と違うだろ！ ぼくの方もやり直しになるじゃん！","frustrated"));
      problem(state,"okuba",12);
    }else if(voldeDone&&i.id==="obenjo"){
      shift.log.push(say("volde","何を頼まれたか言ってみて？"),say("obenjo","ちゃんと聞いたよ！ こっちの方がいいと思ったの！","confident"),say("volde","あ、分かってやったんだ。"));
    }else if(voldeDone&&i.id==="katana"){
      shift.log.push(say("volde","わかったって言ってたの、あれ誰の話だったの〜？"),say("katana","私の。できたよ。","awkward"));
    }else continue;
    shift.used["reaction:"+key]=true;
  }
  delete shift.resting;
  const argument=Object.values(shift.issues).find(i=>i.kind==="tease"||i.kind==="pair");
  const stuck=argument||Object.values(shift.issues).some(i=>i.kind==="fold"||
    i.id==="obenjo"&&team(byId(shift,i.job)).includes("okuba"));
  if(stuck&&shift.turn>1){
    const counted=shift.id==="craft"&&voldeDone&&!shift.used.joke&&!argument;
    if(counted){
      shift.used.joke=true;
      shift.log.push(say("volde","それ何個目の失敗〜？","mocking"),say("okuba","まだ失敗って決まってねえよ！","frustrated"));
      problem(state,"okuba",18);
      state.flags.workJoke=true;
    }
    problem(state,"okuba",12);
    if(state.problem.okuba>=70&&!shift.used.anger){
      shift.used.anger=true;
      shift.incidents.push("奥歯くんが激怒。");
      const line=argument?PAIR_LINES[argument.job][2]:counted?"何個目かなんてどうでもいいだろ！ ぼくはちゃんと作ってんだよ！！":"ぼくはちゃんとやってんだよ！ ちょっと待ってくれよ！！";
      shift.log.push({...say("okuba",line,"angry"),anger:true});
    }
  }
  for(const id of ["ham","akane"]){
    if(!shift.jobs.some(job=>team(job).includes(id)))burden(state,id,-3);
  }
  if(!shift.left||shift.jobs.every(j=>j.released||j.count>=j.target)){
    shift.phase="result";
    shift.result={done:shift.jobs.filter(j=>j.count>=j.target).length,
      handoff:shift.jobs.filter(j=>j.count<j.target&&j.released!=="cut").map(j=>j.title),
      cut:shift.jobs.filter(j=>j.released==="cut").map(j=>j.title),pending:Object.values(shift.issues)};
    const fraction=shift.jobs.reduce((total,job)=>total+job.count/job.target,0)/shift.jobs.length;
    applyEffects(state,{progress:Math.round(credit[shift.id]*fraction)});
    if(shift.id==="party"&&state.flags.starMount)state.flags.starFinished=byId(shift,"lights").count===4;
  }
}

export function startShift(state,shift){
  if(shift.phase!=="assign"||!shift.jobs.every(job=>job.owner))return false;
  shift.phase="work";
  shift.log=shift.jobs.map(job=>say("narrator",kidName(job.owner)+(job.helper?"と"+kidName(job.helper):"")+"が「"+job.title+"」を始めた。"));
  if(shift.id==="craft"){
    shift.log.push(say("yamaken","みんな、そのまま手を動かしててね。","normal"),
      {...say("narrator","やまけん先生が工作中の手元にカメラを向けた。カシャッ。"),se:"shutter"},
      say("yamaken","いい写真撮れたなあ。","happy"));
  }
  if(shift.id==="decorate"){
    shift.log.push(say("volde","カタナちゃん、背が低いね〜〜。","mocking"),say("volde","あれ、カタナちゃんどこいった〜？ 見えな〜い。","mocking"),say("katana","ここにいるよ。下のリボンはこっちから届くし。","angry"));
    shift.log.push(say("narrator",shift.layout==="集める"?"担当の子が入口の真ん中に飾りを集め始めた。":"担当の子が入口の左右に飾りを分け始めた。"));
    if(state.flags.starReuse)shift.log.push(say("narrator","昨日の巨大な星が舞台袖につかえた。横にしても先っぽが出る。"));
    if(shift.rings>0&&!state.flags.starReuse)shift.log.push(say("akane","昨日の輪飾り、残ってたんだ。入口から見えるといいね。","thinking"));
    if(state.flags.starStencil)shift.log.push(say("obenjo","型で切った分、もう一枚貼っていい？ 窓に入る大きさだよ！"));
    if(state.flags.yamakenStars)shift.log.push(say("yamaken","昨日預かったのは折りかけの箱にあるよ。入口には、先にできている星を持っていこう。","happy"));
  }
  if(shift.id==="party"&&shift.setback)shift.log.push(say("narrator",shift.setback+"で止まった場所は、まだ飾りが片側に寄っている。"));
  if(shift.id==="party"&&state.flags.starMount){
    shift.log.push(say("takao","大きい星だけ、まだ合図が合ってないんだよねえ。やるなら照明を先に見てもらえるかい？","troubled"));
  }
  if(shift.id!=="party")tick(state,shift);
  else shift.log.push(say("momo","前に済んだ準備はそのままで大丈夫。残ってるところから頼むね。"));
  const mismatches=shift.jobs.filter(j=>j.skill==="make"&&j.owner==="okuba"||j.skill==="make"&&j.owner==="hustler").length;
  if(shift.id!=="party")record(state,"shift-"+shift.id,"assignment","担当を割り振る",{"観察力":mismatches?1:2,"協調性":2});
  return true;
}

const responses={
  giant:["小さい星を作り直す","窓は一枚ずつ違う場所に貼るんだ。小さいのを八枚にして！","そっか、大きさじゃなくて貼る場所が八個なのね！"],
  wrong:["置き場所を見せる","こっちに一つだけ置いてみて。","あ、ここね。"],
  fold:["奥歯くんの紙を押さえる","角は押さえるから、切るところは任せた！","そこ、ずらさないでね。切るのはぼくがやる。"],
  bored:["作り方の仕組みを任せる","一気に貼れる方法、考えられる？","それなら、紙を先に端まで並べよう。"],
  load:["荷物を分けて休ませる","いったん箱置こう。残りは一箱ずつ運ぼうよ。","じゃあ、その前に水飲んでくる。"],
  chat:["次の合図を頼む","その話の続き、あとで聞くから合図お願い！","はーい！ 次の机、のり空いたよー！"],
  tease:["色の並びを決めてもらう","どこなら赤が見えやすい？ 指さしてくれる？","入口から右。ほら、そこに白が空いてる。"]
};
const PAIR_REPLIES={
  stars:["切る係と型紙係に分ける","奥歯くんははさみ。ぼるでちゃんは次の型紙を渡すところまで。","了解。星の講評は後でね。"],
  rings:["二人の作業を分ける","奥歯くんがつなぐ。ぼるでちゃんは次の紙を切って。","じゃあ同じ幅に切っとく。小さい輪はあとで見せてね〜。"],
  stage:["ぼるでちゃんを客席へ回す","奥歯くんは今の位置で切って。ぼるでちゃんは客席から見て。","こっちなら全部見える。そこはもう動かさなくていいよ。"],
  boxes:["ぼるでちゃんを案内役にする","箱は奥歯くん。次に空いた机を先に探してくれる？","窓側が空いてる！ 下は私も押さえようか？"],
  hang:["二人の作業を分ける","箱は奥歯くん。ぼるでちゃんは先に通れる場所を見て。","椅子の横、空いてる。こっちから行って。"],
  kitchen:["奥歯くんの調理台から、ぼるでちゃんに案内札だけ回収してもらう","ボウルの場所は奥歯くんに任せよう。案内札だけ向こうへ。","札だけ持ってく。ボウルの指定席はそのままね。"]
};

const waiting={
  craft:["そのまま続ける","のりのふたが閉まる音の隣で、はさみの音だけが続いている。"],
  decorate:["飾り付けを続ける","時計の針が進むあいだ、脚立のそばで子どもたちの声がした。"],
  party:["全体をそのまま進める","時計が一目盛り進んだ。会場の扉の向こうで人の声がする。"]
};
const priorities={
  stars:["窓の星を優先","窓の数が先！ 角がそろったものから置こう。","じゃあ、八枚そろったら呼ぶね。"],
  rings:["輪飾りを優先","左と右に一本ずつ。長さはそこまででいいよ。","残った紙は次の一本に回すね。"],
  stage:["舞台の飾りを優先","一度、客席から見てみよう。後ろから見える大きさが先ね。","この大きさなら、前の子の頭で隠れない！"],
  boxes:["材料配りを優先","そっちの机まだのりがない！ 材料箱を先に回そう。","じゃあ紙より先に、のり持ってくね。"],
  wall:["入口の飾りを優先","戸が開くところを避けて、入口から見える方を先に。","取っ手は空けた。次、この壁ね。"],
  lights:["照明を優先","一回、拍手と同時に点けてみよう。今は照明を先に。","じゃあ合図出して。こっちで色を変える。"],
  hang:["舞台の飾りを優先","後ろを通れるように、箱を袖にまとめよう。","箱の反対側、持って！"],
  kitchen:["開演より先に、ボウル一個分の調理台を空ける","奥歯くんのボウルが置ける場所から空けよう。","真ん中だけ空けてくれれば、ぼくが使うよ。"],
  gift:["贈り物の準備を優先","箱を持った人が通れるように、台を椅子一脚分ずらそう。","じゃあ案内札は端に置くね。"],
  show:["出し物の練習を優先","前田くんが出たとき後ろから見えるか、先に見ておこう。","ぼくの立つところに目印を置くね。"]
};
const seniorWork={
  wall:{
    toshi:["としくんに助言を頼む","この星を目印にして、隣も同じ高さにしよう。","次の星をそろえられそう。","高さは合ったけど、まだ貼る場所で揉めてる。"],
    chigero:["血反吐ちゃんに仲裁を頼む","取った星は台へ。並べる人と貼る人を分けよう。","並べる方なら、ぼくができる。","貼りたい場所がまだ決まってないよ。"],
    maeda:["前田くんに客席を任せる","お客さん第一号でーす。戸を開けたら見えるかな？","後ろでも見えた！ その場所にしよう。","そこ、前田くんの頭で見えない！"]
  },
  hang:{
    chigero:["血反吐ちゃんと運ぶ","大きい箱だけ二人で。持ち手、こっちね。","これなら椅子にぶつからない。","この角、まだ引っかかってる！"],
    maeda:["前田くんに客席の案内を頼む","お通りでーす。椅子はそのまま、足だけ引いてね。","通れた！ 残りも同じ道で。","みんな前田くんの方に寄ってきた！"]
  }
};
const readyJob=job=>!job.released&&job.count<job.target;
const spareChildren=shift=>CHILDREN.filter(id=>!shift.jobs.some(j=>team(j).includes(id)));
export function shiftOptions(state,shift){
  if(shift.phase!=="work")return [];
  const options=[{key:"wait",label:waiting[shift.id][0]}];
  for(const [key,i] of Object.entries(shift.issues)){
    const job=byId(shift,i.job);
    const response=i.kind==="wrong"?TASK_GUIDES[i.job]?.[i.id]??responses.wrong:
      i.kind==="pair"?PAIR_REPLIES[i.job]:responses[i.kind];
    options.push({key:"fix:"+key,child:i.id,label:response[0]});
    if(i.kind==="giant"){
      if(readyJob(byId(shift,"stage")))options.push({key:"reuse:"+key,child:i.id,label:"巨大な星を舞台に使う"});
      options.push({key:"stencil:"+key,child:i.id,label:"巨大な星を型紙にする"});
    }
    const volde=shift.jobs.find(j=>team(j).includes("volde"));
    if(i.kind==="fold"){
      if(!shift.used.praise&&volde)options.push({key:"praise:"+key,child:i.id,label:"ぼるでちゃんに褒めてもらう"});
      if(spareChildren(shift).includes("volde"))options.push({key:"replace:"+key+":volde",child:i.id,label:"奥歯くんを監督役にする"});
      if(shift.left<=2)options.push({key:"handoff:"+key,child:i.id,label:"折り直しを園長に任せる"});
    }else if(!job.lead||job.helper===i.id){
      const candidates=spareChildren(shift).filter(id=>id!=="obenjo"&&id!=="katana");
      const replacement=candidates.sort((a,b)=>STRENGTHS[b][job.skill]-STRENGTHS[a][job.skill])[0];
      if(replacement&&i.kind!=="tease"&&i.kind!=="pair")options.push({key:"replace:"+key+":"+replacement,child:i.id,
        label:kidName(replacement)+"に交代"});
    }
  }
  if(shift.id==="decorate"&&byId(shift,"wall").count<byId(shift,"wall").target&&shift.available<8){
    options.push({key:"make",label:"星を作り足す"});
    if(shift.layout!=="集める")options.push({key:"layout",label:"星を集めて輪飾りで補う"});
  }
  if(shift.id==="party"&&byId(shift,"gift").count<3&&!byId(shift,"gift").released){
    options.push({key:"delegate:gift",label:"贈り物の準備をももさんに頼む"});
  }
  if(shift.id==="decorate"&&!shift.senior)for(const job of shift.jobs.filter(readyJob)){
    for(const [id,[label]] of Object.entries(seniorWork[job.id]??{})){
      options.push({key:"senior:"+id+":"+job.id,child:job.owner,label});
    }
  }
  if(shift.id==="decorate"&&state.flags.starReuse&&!state.flags.starMount&&!shift.used.starFloor){
    options.push({key:"star:led",label:"巨大な星を光らせる"});
    options.push({key:"star:floor",label:"巨大な星を舞台脇に置く"});
  }
  for(const job of shift.jobs.filter(job=>readyJob(job)&&!Object.values(shift.issues).some(i=>i.job===job.id))){
    options.push({key:"assist:"+job.id,child:job.owner,label:priorities[job.id][0]});
    if(shift.id==="party"&&shift.left<=2&&["lights","show"].includes(job.id))options.push({key:"cut:"+job.id,child:job.owner,
      label:job.id==="lights"?"照明を白一色にする":"出し物の練習を切り上げる"});
  }
  for(const id of ["ham","akane"].filter(id=>(state.burden[id]??0)>=10&&shift.jobs.some(j=>team(j).includes(id)))){
    options.push({key:"rest:"+id,child:id,label:id==="ham"?"ハムくんを休ませる":"あかねくんの仕事を引き取る"});
  }
  return options;
}

export function advanceShift(state,shift,key){
  const option=shiftOptions(state,shift).find(o=>o.key===key);
  if(!option)return false;
  const [action,a,b,c]=key.split(":");
  shift.log=[];
  let tags=[],effective=true;
  if(["fix","replace","reuse","stencil","praise","handoff"].includes(action)){
    const issueKey=a+":"+b;
    const i=shift.issues[issueKey],job=byId(shift,b);
    if(action==="replace"){
      job[job.owner===a?"owner":"helper"]=c;
      if(i.kind==="fold"){
        shift.log.push(say("player","奥歯くんが決めた大きさで、切るのはぼるでちゃんに頼もう。"),
          say("volde","監督、次の紙ください！ ……ちゃんと寸法は守ります。"),say("okuba","監督って呼ばなくていい。紙は右。"));
        problem(state,"okuba",-12);
        tags=["okuba_listened"];
      }else{
        shift.log.push(say("player","残りの「"+job.title+"」は"+kidName(c)+"に頼むね。"),say(c,priorities[job.id][2]));
      }
    }else if(action==="reuse"){
      byId(shift,"stage").count=1;
      state.flags.starReuse=true;
      tags=["reuse_star"];
      shift.log.push(say("player","その大きさなら舞台に置けそう！"),say("obenjo","ほらね〜！ 客席からでも見えるよ！"));
    }else if(action==="stencil"){
      state.flags.starStencil=true;
      job.count=Math.min(job.target,job.count+2);
      tags=["reuse_star"];
      shift.log.push(say("player","先っぽ二つで型を取ろう。窓に貼れる大きさになる。"),
        say("obenjo","えっ、一個から小さいのが増えた！ 残りの先っぽも使っていいよ！"));
    }else if(action==="praise"){
      shift.used.praise=true;
      problem(state,"okuba",17);
      effective=false;
      shift.incidents.push("ぼるでちゃんの褒め方が追い打ちになった。");
      shift.log.push(say("player","ぼるでちゃん、一個だけ普通に褒められる？"),
        say("volde","その星、昨日より全然きれい！ 昨日のは星って言われるまで分かんなかったし！","mocking"),
        say("okuba","今、昨日の話いらなかっただろ！","frustrated"));
    }else if(action==="handoff"){
      job.released=true;
      for(const [key,incident] of Object.entries(shift.issues))if(incident.job===job.id)delete shift.issues[key];
      state.flags.yamakenStars=true;
      problem(state,"okuba",-14);
      shift.log.push(say("yamaken","折りかけの分は箱に入れといて。明日、何枚足りないか数えよう。","thinking"),
        say("okuba","じゃあ切れた分はこっち。折りかけとは混ぜないで。"));
    }else{
      const [,request,reply,miss]=i.kind==="wrong"?TASK_GUIDES[i.job]?.[a]??responses.wrong:
        i.kind==="pair"?PAIR_REPLIES[i.job]:responses[i.kind];
      effective=!["obenjo","katana"].includes(a)||!["wrong","giant"].includes(i.kind)||
        rand(shift,"retry:"+shift.turn+":"+issueKey,{specific:a}).specificSuccess;
      const expression=a==="katana"?(effective?"happy":"confused"):a==="obenjo"&&!effective?"confident":"normal";
      shift.log.push(say("player",request),say(a,effective?reply:miss??"もう一個、大きいの作った！",expression));
      if(i.kind==="bored")job.boost=1;
      if(i.kind==="load"){burden(state,a,-12);tags=["ham_noticed"];}
      if(i.kind==="fold"){problem(state,a,-29);tags=["okuba_listened"];}
      if(i.kind==="tease"||i.kind==="pair"){problem(state,"okuba",-19);tags=["volde_listened"];}
      if(a==="katana")tags=["katana_patient"];
    }
    if(effective)delete shift.issues[issueKey];
  }else if(action==="make"){
    shift.available=Math.min(8,shift.available+2);
    shift.log.push(say("player","端の折り紙を使って、あと二つだけ作ろう。"),say("narrator","並べられる星が増えた。"));
  }else if(action==="layout"){
    shift.layout="集める";
    shift.log.push(say("player","星を真ん中に寄せよう。両側には輪飾りでどう？"));
  }else if(action==="star"){
    if(a==="led"){
      state.flags.starMount=true;
      const lights=byId(shift,"lights");
      lights.count=Math.max(0,lights.count-2);
      lights.boost=-1;
      shift.log.push(say("hustler","裏にLED仕込んだら光るよ。配線から足そう。","thinking"),say("takao","お〜、いいねえ。色の切り替えも一から合わせてみるかい？","thinking"));
    }else{
      shift.used.starFloor=true;
      state.flags.starFloor=true;
      shift.log.push(say("player","舞台の端なら置ける。通路だけ空けよう。"),say("obenjo","横でも八個分なのは変わらないね〜！"));
    }
  }else if(action==="senior"){
    shift.senior=a;
    state.flags[{chigero:"seniorChigero",toshi:"seniorToshi",maeda:"seniorMaeda"}[a]]=true;
    const job=byId(shift,b);
    const relevant=Object.entries(shift.issues).filter(([,i])=>i.job===b);
    const specific=relevant.map(([,i])=>i.id).find(id=>id==="obenjo"||id==="katana");
    effective=rand(shift,"senior:"+b,{baseRate:.45,support:a,specific}).success;
    const [,request,success,fail]=seniorWork[b][a];
    let expression={toshi:"confident",maeda:"thinking"}[a]??"normal";
    if(a==="chigero"){
      const arguing=relevant.some(([,incident])=>incident.kind==="tease"||incident.kind==="pair");
      expression=b==="hang"?"confident":arguing?"scolding":"thinking";
    }
    shift.log.push(say(a,request,expression));
    if(a==="toshi"&&team(job).includes("volde")){
      shift.log.push(say("volde","としさ〜〜ん！！ こっちの色、どう？","happy"));
      if(effective)shift.log.push(
        say("toshi","いいね。明るい色が間に入ってて、入口からよく見える。"),
        say("volde","えっ、としさん今のもう一回言って！","embarrassed")
      );
    }
    const outcome=say(job.owner,effective?success:fail);
    if(a==="toshi"||a==="maeda")outcome.portrait={id:a,expression:effective?"happy":"surprised"};
    shift.log.push(outcome);
    if(effective){
      for(const [key] of relevant)delete shift.issues[key];
      job.boost=1;
    }
    tags=["used_support"];
  }else if(action==="assist"){
    const job=byId(shift,a);
    shift.priority=a;job.boost=1;
    const [,request,reply]=priorities[a];
    const expression=job.owner==="hustler"&&job.id==="lights"||job.owner==="volde"&&shift.id==="decorate"?"thinking":"normal";
    shift.log.push(say("player",request),say(job.owner,reply,
      job.owner==="akane"&&job.id==="gift"?"confident":expression));
  }else if(action==="delegate"){
    const job=byId(shift,a);
    job.released="staff";
    burden(state,"akane",-8);
    shift.log.push(say("momo","こっちは私が引き受けるよ。あかねくんは出し物の方に行っておいで。"),say("akane","じゃあサンタさんが来たら呼んでね！"));
  }else if(action==="cut"){
    const job=byId(shift,a);
    job.released="cut";
    const nextJob=byId(shift,a==="lights"?"show":"gift");
    if(readyJob(nextJob)){
      shift.priority=nextJob.id;
      nextJob.boost=1;
    }
    state.flags[a==="lights"?"lightsWhite":"showUnrehearsed"]=true;
    if(a==="lights"){
      shift.log.push(say("hustler","白だけなら今すぐ点けられる。色替えは……家でやる。"),
        say("takao","うん。今日はボタン一個でいこうか。","thinking"));
    }else{
      shift.log.push(say("maeda","立つ位置は出てから考える。ぼくが右って言ったら、客席から見て右ね！"),
        say("katana","そっちの右？ ……始まったら見て決める。","awkward"));
    }
  }else if(action==="rest"){
    shift.resting=a;
    burden(state,a,-15);
    if(a==="ham"&&state.burden.ham<14)delete state.flags.hamWork;
    if(a==="akane"&&state.burden.akane<12)delete state.flags.akaneWork;
    tags=[a+"_noticed"];
    if(a==="ham")shift.log.push(say("player","箱は台車で一回にしよう。ハムくんは次の往復なしで。"),say("ham","台車あったんだ。じゃあ持ち手だけ空けとくね。"));
    else shift.log.push(say("player","次に呼ばれたら私がメモするよ。あかねくんは今の係に戻って。"),say("akane","じゃあ自分の札から書くね。メモは上の紙。"));
  }else shift.log.push(say("narrator",waiting[shift.id][1]));
  if(action!=="wait")record(state,"shift-"+shift.id,key,option.label,{"観察力":1,"個別対応力":1},effective,tags);
  tick(state,shift);
  return true;
}

const partyChecks={
  aisle:{
    label:"ももさんと入口から客席まで歩く",
    lines:[say("momo","ここ、椅子の脚が通路に出てるね。一脚だけ中に入れよう。"),
      say("narrator","椅子を引くと、入口から後ろの席までまっすぐ通れるようになった。")],
    ready:"ももさんが空けた通路から、最初のお客さんが入ってきた。"
  },
  cue:{
    label:"ティーバーちゃんと舞台袖で開演の合図を合わせる",
    job:"show",
    lines:[say("teaver","前田くんの名前を呼んだら、手はこう？"),
      say("maeda","そうそう。さっきの両手だと、ぼくも拍手しちゃうからね！","happy")],
    ready:"舞台袖でティーバーちゃんが片手を上げ、前田くんがうなずいた。"
  },
  gifts:{
    label:"あかねくんとプレゼントの受け渡しを試す",
    job:"gift",
    lines:[say("akane","こっちから受け取って向こうへ戻れば、次の子とぶつからないね。","thinking"),
      say("narrator","二人で一度歩いてから、受け取る場所に目印を置いた。")],
    ready:"あかねくんがプレゼント台のそばに置いた目印を、最後にもう一度確かめた。"
  }
};

export function partyCheckOptions(shift){
  const completed=shift?.finalChecks??[];
  if(shift?.id!=="party"||!["work","result"].includes(shift.phase)||shift.left<1||completed.length>=2)return [];
  if(shift.phase==="work"&&shift.jobs.filter(job=>job.count>=job.target).length<2)return [];
  return Object.entries(partyChecks).filter(([id,{job}])=>!completed.includes(id)&&
    (!job||byId(shift,job).count>=byId(shift,job).target)).map(([id,{label}])=>({id,label}));
}

export function completePartyCheck(state,shift,id){
  if(!partyCheckOptions(shift).some(option=>option.id===id))return false;
  (shift.finalChecks??=[]).push(id);
  shift.log=partyChecks[id].lines.map(line=>({...line}));
  if(shift.phase==="work")tick(state,shift);
  else shift.left--;
  return true;
}

export function partyReadyText(shift,text){
  return (shift?.finalChecks??[]).map(id=>partyChecks[id]?.ready??"").join("")+text;
}

export function openMatch(state){
  return state.match??={phase:"team",team:["teaver","katana","ham","okuba"],score:[0,0],turn:0,log:[],pants:false,
    rngState:((state.seed??state.rngState)^0xf02caa79)>>>0,rolls:{}};
}
const FIELD=[
  {label:"中央で味方がボールを持った。相手は前へ詰めてくる。",best:["ham","volde","hustler"]},
  {label:"右の通路が空いた。守備の背後へ走り込めそう。",best:["teaver","katana","okuba"]},
  {label:"相手がゴール前でこぼれ球を拾った。まず守らないと危ない。",best:["ham","okuba","hustler"]},
  {label:"相手は中央を固めた。横へ動かすとゴールが見える。",best:["teaver","volde","akane"]}
];
export function matchField(match){return FIELD[Math.min(match.turn,FIELD.length-1)];}
export function matchPlayLabel(match,child){
  const calls={
    teaver:["横パスでかわす","右へスルーパス","奪い返して運ぶ","逆サイドへパス"],
    katana:["前へ抜け出す","右の裏へ走る","全速力で戻る","外へ飛び出す"],
    ham:["背中でキープ","こぼれ球を拾う","ゴール前をふさぐ","中央で受ける"],
    volde:["空いている側を読む","右から自分で攻める","戻る方向を指示","味方を外へ動かす"],
    akane:["中央でつなぐ","右の空きへ走る","赤線まで戻す","走り出しをそろえる"],
    okuba:["こぼれ球を待つ","右でシュート","先に回り込む","ゴール前に残る"],
    obenjo:["横につなぐ","右でシュート","前へ蹴り出す","横からシュート"],
    hustler:["位置を読んで受ける","右で待つ","一歩出て止める","中央から外へ出す"]
  };
  return kidName(child)+"： "+calls[child][match.turn];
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
  const defending=match.turn===2;
  const fit=matchField(match).best.includes(call);
  const rate=ability[call]+(fit ? .12 : -.19)-(match.last===call ? .17 : 0)-(match.turn===2&&match.pants==="akane"&&match.team.includes("akane")?.12:0);
  const result=rand(match,"kick:"+match.turn,{baseRate:rate,specific:["katana","obenjo"].includes(call)?call:null});
  const success=result.success;
  if(call==="katana"&&!result.specificSuccess)match.log.push(say("katana","前ってこっちだよね！","confused"),say("narrator","猛スピードで駆けた先は、相手のゴールの裏だった。"));
  else if(call==="obenjo"&&!result.specificSuccess)match.log.push(say("obenjo","みんなに回したほうが楽しいよね！","confident"),say("narrator","シュートを打たずに横へ回した。"));
  else if(call==="teaver"&&match.turn===1)match.log.push(say("narrator","ティーバーちゃんが右へ走り出した味方の一歩先にパスを通した。相手が追いつく前に、味方の足元へ届く。"));
  else if(call==="ham"&&!defending)match.log.push(say("narrator","ハムくんが肩を入れた。相手が回り込む前に、ボールを味方へ転がした。"));
  else match.log.push(say("narrator",lines[call]));
  if(call==="teaver"||call==="ham")match.log[0].portrait={id:call,expression:success?"confident":"normal"};
  if(call==="volde")match.log[0].portrait={id:"volde",expression:success?"thinking":"angry"};
  if(call==="akane")match.log[0].portrait={id:"akane",expression:success?"happy":"normal"};
  if(call==="katana"&&result.specificSuccess)match.log[0].portrait={id:"katana",expression:success?"happy":"normal"};
  record(state,"match","call-"+match.turn,"試合中の指示",{"観察力":fit?2:1});
  if(success&&defending)match.log.push(say("narrator","ゴール前で止めた。相手に得点は入らない。"));
  else if(success){match.score[0]++;match.log.push(say("children","入ったー！"));}
  else if(rand(match,"counter:"+match.turn,{baseRate:.68}).success){
    match.score[1]++;match.log.push(say("narrator","相手がこぼれ球を拾い、逆のゴールに入れた。"));
  }else match.log.push(say("narrator","ボールがラインを割った。得点は動かない。"));
  match.last=call;
  match.turn++;
  if(match.turn===2&&!match.pants){
    match.phase="pants";
    const side=match.team.includes("ham")?"":"相手チームの";
    match.log.push({...say("narrator",side+"ハムくんがゴール前のボールに足を伸ばした。太ももの縫い目がパァンと鳴った。"),se:"burst",portrait:{id:"teaver",expression:"surprised"}},
      say("ham","……座ってるほうが、目立たないかな。","surprised"));
  }else if(match.turn===4){
    match.phase="result";
    if(match.score[0]>match.score[1]){
      match.log.push(say("akane","やった！ 四回とも最後までできたね！","happy"));
    }
    if(!match.changed)match.log.push(say("narrator","試合後、ハムくんはたかお先生に替えのズボンをもらって着替えた。"));
    applyEffects(state,{progress:match.score[0]});
  }
  return true;
}

export function openFinalResponse(state){
  if(state.finalResponse)return state.finalResponse;
  const original=state.shifts?.decorate?.result?.pending.some(i=>i.kind==="tease")||state.flags.workJoke&&state.problem.okuba>=60;
  return state.finalResponse={left:3,used:[],log:[],heat:original?4:3,
    original:Boolean(original),ham:(state.burden.ham??0)>=14,akane:(state.burden.akane??0)>=12};
}
export const FINAL_CHOICES={
  okuba:"奥歯くんの話を聞く",
  volde:"ぼるでちゃんの案を聞く",
  ham:"ハムくんを休ませる",
  akane:"前田くんに進行を引き継ぐ",
  senior:"血反吐ちゃんに仲裁を頼む",
  quiet:"全員を一度座らせる"
};
export function finalOptions(round){
  const labels={...FINAL_CHOICES};
  if(round.used.includes("okuba"))labels.volde="ぼるでちゃんにも話を聞く";
  if(round.used.includes("volde"))labels.okuba="バラを見て奥歯くんの話を聞く";
  if(round.used.includes("quiet"))labels.senior="座った二人の話を聞いてもらう";
  return Object.entries(labels).filter(([id])=>!round.used.includes(id)&&
    (id!=="ham"||round.ham||round.heat>=3)&&(id!=="akane"||round.akane||round.heat>=3));
}
export function respondFinal(state,round,choice){
  if(!round.left||round.used.includes(choice)||!finalOptions(round).some(([id])=>id===choice))return false;
  const heardOkuba=round.used.includes("okuba");
  const sawRose=round.used.includes("volde");
  round.used.push(choice);
  round.left--;
  const dialogue={
    okuba:[say("player","奥歯くんは、どんなケーキにしたかった？"),say("okuba","一口ずつ、みんなの持ってきたもんが入るようにしたんだよ。","frustrated")],
    volde:[say("player","どう飾るつもりだった？ 紙で見せてくれる？"),say("volde","折れるよ。ここくるってして、いちごの隣！ あっ、中には入れませーん。")],
    ham:[say("player","ハムくん、ここは私が見るから座ってて。"),say("ham","うん。じゃあ水、ぼくも一杯もらっていい？")],
    akane:[say("player","前田くん、マイクある？ 席はまとめて案内して。"),say("maeda","お席はこちらです。ケーキ台の後ろは立ち見席じゃありませーん。","laughing"),say("akane","じゃあぼくの席、まだ空いてる？")],
    senior:[say("player","血反吐ちゃん、二人の話を聞いてくれる？"),say("chigero","おべんじょちゃんはこっちで聞こう。ケーキは一回お休み！","scolding")],
    quiet:[say("player","いったん全員、席に戻って！"),say("teaver","それ最初の席？ あっ、そこ私の席！","surprised")]
  };
  round.log=dialogue[choice];
  if(choice==="okuba"&&sawRose)round.log.push(say("okuba","……その形なら、上に置けばよかったか。","normal"));
  if(choice==="okuba"&&!sawRose)round.log.push(say("volde","私が載せようとした形も、先に見てよ！"));
  if(choice==="volde"&&heardOkuba)round.log.push(say("okuba","上に一枚だけね。それなら分かった。","normal"));
  if(choice==="volde")state.flags.finalRose=true;
  if(choice==="ham")burden(state,"ham",-15);
  if(choice==="akane")burden(state,"akane",-15);
  if(choice==="okuba")problem(state,"okuba",-12);
  const effective=choice==="quiet"?round.heat<4:choice==="ham"?round.ham:choice==="akane"?round.akane:
    choice==="volde"?round.used.includes("okuba")||round.heat<3:true;
  if(effective)round.heat=Math.max(1,round.heat-1);
  else if(choice==="volde"){
    round.log.push(say("okuba","最後の一言いらない！ バラだけ見せればいいだろ！","angry"));
    round.heat=Math.min(5,round.heat+1);
  }else round.log.push(say("narrator","こちらの声は届いたが、ケーキを囲んだ子たちはまだ言い合っていた。"));
  if(!round.left)round.log.push(say("narrator",round.heat>2?"まだ声が重なっている。サンタさんが椅子から立ち上がった。":"少し静かになったところで、サンタさんが椅子から立ち上がった。"));
  const tags={okuba:["okuba_listened"],volde:["volde_listened"],ham:["ham_noticed"],akane:["akane_noticed"],senior:["used_support"]};
  record(state,"final-fight",choice,FINAL_CHOICES[choice],{"共感力":effective?2:1,"個別対応力":1},true,tags[choice]??[]);
  return true;
}

export function dialoguePages(text){
  if(!text)return [""];
  const pages=[];
  const openers="「『（【〈《〔([{";
  const closers="」』）】〉》〕)]}";
  const stack=[];
  const isEnd=character=>/[。！？!?]/u.test(character??"");
  let page="";
  const push=()=>{if(page.trim())pages.push(page.trim());page="";};
  for(const [index,character] of Array.from(text).entries()){
    const last=page.at(-1);
    if(!stack.length&&isEnd(last)&&!isEnd(character)&&!closers.includes(character))push();
    page+=character;
    if(openers.includes(character))stack.push(closers[openers.indexOf(character)]);
    if(stack.at(-1)===character)stack.pop();
    if(!stack.length&&character==="\n"&&text[index-1]==="\n")push();
  }
  push();
  return pages.length?pages:[""];
}

export function staffConversation(state){
  const picked=id=>state.history.some(item=>item.choiceId===id);
  const used=state.finalResponse?.used??[];
  const topics=[];
  if(picked("calpis_together"))topics.push(say("breaker","カルピス、一緒に拭いてくれたね。俺も雑巾どこだっけって探してた。"));
  else if(picked("calpis_ham")||picked("belong_ham"))topics.push(say("breaker","俺もついハムくんに頼んじゃうんだよな。明日は自分で持つか。"));
  if(used.includes("okuba"))topics.push(say("breaker","ケーキのとき、奥歯くんが何を作りたかったか聞いてたね。食べる前に俺も聞けばよかったな。"));
  else if(used.includes("volde"))topics.push(say("breaker","ナプキンのバラ、あれなら口に入れる前に気づいたんだけどな。"));
  else if(used.includes("ham"))topics.push(say("breaker","ハムくん、水もらってやっと座れたね。俺もコップ持ってきてもらったけど。"));
  if(state.flags.starFinished)topics.push(say("takao","大きい星、ちゃんと光ったね。ちょうどブレーカーくんがむせた時だったけど。","happy"));
  else if(state.flags.lightsWhite)topics.push(say("takao","照明を白にしてくれて助かったよ。ワイとハスラーくんだけだったら、まだ青と紫で迷ってたね。","happy"));
  else if(state.match?.pants==="teacher")topics.push(say("takao","ハムくんのズボン、呼ばれたときに替えが見つかってよかったよ。次は大きいのも用意しとくね。"));
  else if(state.flags.seniorChigero||state.flags.seniorToshi||state.flags.seniorMaeda)topics.push(say("takao","飾り付けのときうちの年長さんに声をかけてくれたんだね。帰りにもその話してたよ。","happy"));
  if(topics.length<2)topics.push(say("takao","ワイ、照明の色で迷ってたら開演の拍手が聞こえてさ。あれは時間見てなかったね。"));
  if(topics.length<2)topics.push(say("breaker","何色にするか聞いてから、三回くらい答え変わってましたよ。","happy"));
  return [...topics.slice(0,3),say("breaker","あれだけ騒がしい中で、最後までいてくれて助かったよ。","happy")];
}
export function handlePants(state,match,action){
  if(match.phase!=="pants"||!["teacher","akane","after"].includes(action))return false;
  match.pants=action;match.changed=action!=="after";match.phase="play";
  const id=action==="akane"?"akane":"takao";
  match.log=[action==="after"?say("ham","じゃあ終わるまでここ座ってるね。"):
    say(id,action==="teacher"?"替えがあったよ〜。教室で着替えておいで。":"替えがあったよ！ 教室で着替えておいで。",action==="akane"?"awkward":"normal")];
  if(match.changed)match.log.push(say("narrator","ハムくんはズボンをはき替えて戻ってきた。"));
  if(action==="akane"){
    match.log.push(say("narrator",match.team.includes("akane")?"探していたあかねくんが戻るまで、味方の守備に一人分の穴ができた。":"あかねくんは笛を前田くんに預けた。前田くんが笛を吹くと、まだ休憩なのに全員が走り出した。"));
    burden(state,"akane",10);state.flags.akaneWork="ハムくんの替えのズボン探し";}
  record(state,"match","pants",action==="after"?"試合後に着替える":"替えのズボンを探す",{"個別対応力":1},match.changed);
  return true;
}
