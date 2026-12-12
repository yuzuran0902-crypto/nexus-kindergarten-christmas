export const CHILDREN = ["okuba","obenjo","katana","teaver","ham","volde","hustler","akane"];
export const EVAL_KEYS = ["観察力","先回りする力","個別対応力","忍耐力","公平性","協調性","共感力"];

export function mulberry32(seed) {
  let value = seed >>> 0;
  const random = () => {
    value |= 0; value = value + 0x6D2B79F5 | 0;
    let t = Math.imul(value ^ value >>> 15, 1 | value);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  random.state = () => value >>> 0;
  return random;
}

export function resolveCheck({state, key, baseRate=1, support=null, specific=null}) {
  if (state.rolls[key]) return state.rolls[key];
  const rng = mulberry32(state.rngState);
  const supportBonus = support ? .4 : 0;
  const adjustedRate = Math.min(1, Math.round((baseRate + supportBonus) * 100) / 100);
  const basicRoll = rng();
  const basicSuccess = basicRoll < adjustedRate;
  let specificRoll = null;
  let specificSuccess = true;
  if (specific === "obenjo") { specificRoll = rng(); specificSuccess = specificRoll < 1/3; }
  if (specific === "katana") { specificRoll = rng(); specificSuccess = specificRoll < 1/2; }
  const result = {key,baseRate,adjustedRate,support,basicRoll,basicSuccess,specific,specificRoll,specificSuccess,success:basicSuccess&&specificSuccess};
  state.rngState = rng.state();
  state.rolls[key] = result;
  return result;
}

export function createState(seed=Math.floor(Math.random()*0xffffffff)) {
  return {
    version:2, playId:crypto.randomUUID?.() || `play-${Date.now()}`, seed, rngState:seed,
    nodeId:"chapter_1", day:1, period:"朝", eventId:"opening", progress:0,
    problem:{okuba:28,obenjo:30,katana:24,teaver:25,ham:8,volde:26,hustler:24,akane:8},
    burden:{ham:0,akane:0}, relationships:{}, evaluation:Object.fromEntries(EVAL_KEYS.map(k=>[k,0])),
    maxEvaluation:Object.fromEntries(EVAL_KEYS.map(k=>[k,0])), records:[], history:[], flags:{}, rolls:{}, read:[], backlog:[],
    unlocked:{support:false,album:false,history:false}, applied:[], startedAt:Date.now(), playTime:0, completed:false, lastSavedAt:null
  };
}

export function saveChapterStart(state){
  const {nodeId,checkpoints={},backlog,...snapshot}=state;
  if(!checkpoints[nodeId]){
    checkpoints[nodeId]=structuredClone({...snapshot,nodeId,backlog:[]});
    state.checkpoints=checkpoints;
  }
}

export function chapterStart(state,id){
  if(!state)return null;
  const saved=state.checkpoints?.[id];
  if(saved)return structuredClone(saved);
  // Earlier versions did not store chapters. The opening can use the original seed.
  if(id!=="chapter_1")return null;
  const opening=createState(state.seed);
  opening.playerName=state.playerName??"";
  return opening;
}

export function progressStore(store,state,replaying){
  return {...store,[replaying?"replay":"auto"]:state};
}

// A cast controls visibility. An omitted pose preserves the actor's last expression in this scene.
export function retainPortraitPoses(state,node,cast,location){
  const scene=node.portraitScene??location;
  if(!scene){
    delete state.portraitPoses;
    return cast;
  }
  if(state.portraitPoses?.scene!==scene)state.portraitPoses={scene,poses:{}};
  const {poses}=state.portraitPoses;
  return cast.map(character=>{
    const portrait=typeof character==="string"?{id:character}:character;
    const {id}=portrait;
    const expression=(node.speaker===id?node.expression:undefined)
      ??(node.chars||portrait.explicitExpression?portrait.expression:undefined)??poses[id]??portrait.expression??"normal";
    poses[id]=expression;
    return {...portrait,expression};
  });
}

export function applyEffects(state, effects={}) {
  if (effects.progress) state.progress = Math.max(0,Math.min(100,state.progress+effects.progress));
  if (effects.day) state.day=effects.day;
  if (effects.period) state.period=effects.period;
  if (effects.eventId) state.eventId=effects.eventId;
  if (effects.problem) for (const [k,v] of Object.entries(effects.problem)) state.problem[k]=Math.max(0,Math.min(100,state.problem[k]+v));
  if (effects.burden) for (const [k,v] of Object.entries(effects.burden)) state.burden[k]=Math.max(0,(state.burden[k]??0)+v);
  if (effects.flags) Object.assign(state.flags,effects.flags);
  if (effects.unlock) Object.assign(state.unlocked,effects.unlock);
}

export function addEvaluation(state,{eventId,target,choiceId,action,appropriate=true,points={},tags=[],result=null,gradedKeys=EVAL_KEYS}) {
  const uniqueKey=`${eventId}:${choiceId}`;
  if (state.records.some(r=>r.uniqueKey===uniqueKey)) return;
  const awarded={};
  for (const key of EVAL_KEYS) {
    if(!gradedKeys.includes(key))continue;
    const amount=appropriate?(points[key]||0):0;
    state.evaluation[key]+=amount; state.maxEvaluation[key]+=Math.max(amount,1); awarded[key]=amount;
  }
  state.records.push({uniqueKey,eventId,target,choiceId,action,appropriate,baseRate:result?.baseRate??null,specificCheck:result?.specific??null,finalSuccess:result?.success??null,awarded,tags,at:Date.now()});
}

export function normalizedGrades(state) {
  const grades={};
  for (const key of EVAL_KEYS) {
    const possible=Math.max(1,state.maxEvaluation[key]);
    const ratio=state.evaluation[key]/possible;
    grades[key]=Math.max(1,Math.min(5,Math.round(1+ratio*4)));
  }
  const overall=Math.round(Object.values(grades).reduce((a,b)=>a+b,0)/EVAL_KEYS.length);
  return {grades,overall};
}

export function feedbackFor(state) {
  const map=[
    ["parent_contact_correct","事前にお家の人に連絡してくれてたよね。よく気がついたね"],
    ["katana_patient","何度も伝えようとしてくれてたよね"],
    ["okuba_listened","奥歯くんがなんで怒ってるのか、ちゃんと考えてくれてたね"],
    ["ham_noticed","ハムくんが頑張りすぎてることにも気づいてたね"],
    ["volde_listened","ぼるでちゃんの言いたいことも聞いてくれてたね"],
    ["used_support","一人で抱え込まずに、周りを頼れたのも良かったよ"],
    ["akane_noticed","あかねくんの頑張りも、ちゃんと見てくれてたね"]
  ];
  const tags=new Set(state.records.flatMap(r=>r.tags));
  const lines=map.filter(([tag])=>tags.has(tag)).map(([,line])=>line);
  if (!lines.length) lines.push("迷いながらでも、最後までみんなのそばにいてくれたね");
  return lines.slice(0,4);
}
