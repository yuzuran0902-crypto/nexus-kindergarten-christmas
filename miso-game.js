import {CHILDREN,mulberry32} from "./engine.js";

export const MISO_KIDS=CHILDREN;
const voldeCatchChance=.02;
export const MISO_SKILLS={
  okuba:{window:.30,rescue:.32,note:"速い球が得意"},obenjo:{window:.25,rescue:.28,note:"指示どおり 1/3"},
  katana:{window:.12,rescue:.16,note:"指示の理解 1/2"},teaver:{window:.42,rescue:.43,note:"速い球と変化球が得意"},
  ham:{window:.38,rescue:.47,note:"高い球と重い容器が得意"},volde:{window:.18,rescue:.20,note:"タイミングが合うと約2%で成功"},
  hustler:{window:.32,rescue:.32,note:"やる気で成功幅が変化"},akane:{window:.36,rescue:.50,note:"変化球と救援が得意"}
};
export const MISO_THROWS={
  ordinary:{name:"普通の味噌",note:"まっすぐ飛ぶ標準の球",time:2250,factor:1,center:.72},
  arc:{name:"山なり味噌",note:"ゆっくり山なりに飛ぶ",time:2700,factor:1.08,center:.69},
  high:{name:"高い味噌",note:"高い球はハムくんが得意",time:2390,factor:.76,center:.73},
  fast:{name:"剛速球味噌",note:"ティーバーちゃんや奥歯くん向き",time:1650,factor:.71,center:.74},
  curve:{name:"変化球味噌",note:"あかねくんやティーバーちゃん向き",time:2040,factor:.72,center:.79},
  heavy:{name:"大容量味噌",note:"重い容器はハムくん向き",time:2130,factor:.72,center:.76}
};
const firstLaps=[
  ["ordinary","high","arc","fast","curve","ordinary","heavy","arc"],
  ["high","fast","ordinary","curve","heavy","high","arc","fast"],
  ["curve","heavy","fast","high","curve","ordinary","heavy","fast"]
];
const qual={
  okuba:{fast:1.31},teaver:{fast:1.27,curve:1.16},ham:{high:1.41,heavy:1.43},akane:{curve:1.43}
};
const failureMoves={
  volde:[
    ["pass","手の間を味噌がすり抜けた。"],["bounce","触れた味噌を弾いてしまった。"],
    ["wrongSpot","落下地点を読み違えた。"],["frozen","構えたまま足が動かなかった。"],["over","味噌が頭の上を通過した。"]
  ],
  katana:[
    ["back","味噌と反対方向へ走った。"],["forward","投げた子のほうへ走った。"],
    ["late","落ちてからキャッチの構えを取った。"],["watch","飛んでくる味噌をじっと見ていた。"],["envy","味噌を見て「いいな〜」。"]
  ],
  obenjo:[
    ["lid","キャッチの代わりにふたを閉めようとした。"],["back","落とすまいと敷物を取りに走った。"],
    ["sniff","いい香りをかごうとして、手が間に合わなかった。"]
  ]
};
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));

export function createMisoGame({story=false,seed=Date.now(),random=mulberry32(seed)}={}){
  return {story,random,lap:1,cleared:0,used:[],helpers:[],rescues:3,guarded:0,catches:0,saves:0,
    phase:"pick",primary:null,helper:null,first:null,last:null,badges:[]};
}
export function misoPitch(game){
  const lap=Math.min(firstLaps.length,game.lap)-1;
  const offset=game.lap>firstLaps.length?(game.lap-firstLaps.length)%8:0;
  const id=firstLaps[lap][(game.used.length+offset)%8];
  return {id,...MISO_THROWS[id]};
}
export const misoMood=game=>(game.used.length+game.lap)%3===0?"低め":"乗り気";

export function misoTiming(game,id,rescue=false){
  const pitch=misoPitch(game);
  const character=MISO_SKILLS[id];
  const bonus=qual[id]?.[pitch.id]??1;
  const tired=id==="hustler"&&misoMood(game)==="低め"?.64:1;
  const precision=game.story?1:Math.max(rescue?.62:.48,(rescue?.98:.93)-(game.lap-1)*(rescue?.08:.11));
  const width=Math.min(.58,character[rescue?"rescue":"window"]*(rescue?.89+(.11*(pitch.factor-1)):pitch.factor)*bonus*tired*precision);
  const center=rescue?.71:pitch.center;
  const duration=rescue?Math.max(620,1500-(game.lap-1)*128+(pitch.id==="arc"?110:pitch.id==="fast"?-100:0))
    :Math.max(820,pitch.time-(game.lap-1)*145);
  return {center,width,low:center-width/2,high:center+width/2,duration};
}
export const canRescue=(game,id,primary)=>MISO_KIDS.includes(id)&&id!==primary&&game.rescues>0&&!game.helpers.includes(id);

export function startMisoCatch(game,primary,helper=null){
  if(game.phase!=="pick"||!MISO_KIDS.includes(primary)||game.used.includes(primary)||
    (helper&&!canRescue(game,helper,primary)))return false;
  game.primary=primary;game.helper=helper;game.first=null;game.last=null;
  game.pitch=misoPitch(game).id;
  game.phase="catch";
  return true;
}
function resolveCatch(game,id,elapsed,rescue){
  const timing=misoTiming(game,id,rescue);
  const position=elapsed/timing.duration;
  const accurate=position>=timing.low&&position<=timing.high;
  const refuses=id==="volde"?(!accurate||game.random()>=voldeCatchChance)
    :accurate&&(id==="katana"&&game.random()>=.5||id==="obenjo"&&game.random()>=1/3);
  if(refuses){
    const moves=failureMoves[id];
    const [move,reason]=moves[Math.floor(game.random()*moves.length)];
    return {id,position,ok:false,move,reason,accurate};
  }
  if(accurate)return {id,position,ok:true,move:"hold"};
  return {id,position,ok:false,move:"miss",
    reason:position>=1?"キャッチが間に合わなかった。":position<timing.low?"押すのが早かった。":"押すのが遅かった。",accurate:false};
}
function addBadge(game,badge){if(!game.badges.includes(badge))game.badges.push(badge);}
export function pressMiso(game,elapsed){
  const rescue=game.phase==="rescue";
  if(game.phase!=="catch"&&!rescue)return null;
  const result=resolveCatch(game,rescue?game.helper:game.primary,elapsed,rescue);
  if(!rescue)game.first=result;
  game.last=result;
  if(result.ok){
    game.used.push(game.primary);
    game.guarded++;
    if(rescue){
      game.saves++;
      if(game.primary==="volde")addBadge(game,"運動音痴介護班");
    }else game.catches++;
    if(game.used.length===8){
      game.cleared++;
      if(game.story){game.phase="done";return result;}
    }
    game.phase="review";
  }else if(!rescue&&game.helper){
    game.rescues--;
    game.helpers.push(game.helper);
    game.phase="rescue";
  }else{
    if(game.primary==="volde"&&!rescue&&game.guarded===0)addBadge(game,"確信犯");
    if(result.id==="obenjo")addBadge(game,"自業自得");
    if(rescue&&game.primary==="volde"&&result.id==="katana")addBadge(game,"人選ミス");
    game.phase="dropped";
  }
  return result;
}

export function nextMisoPitch(game){
  if(game.phase!=="review")return false;
  if(game.used.length===8){
    game.lap++;
    game.used=[];
    game.helpers=[];
    game.rescues=3;
  }
  game.phase="pick";
  return true;
}
export const misoTitle=game=>game.cleared>=5?"味噌神":game.cleared>=3?"味噌職人":
  game.cleared===2?"味噌の守護者":game.cleared===1?"味噌運搬係":game.guarded?"味噌初心者":"味噌への冒涜";
export function misoSummary(game){
  return {won:game.phase==="done",cleared:game.cleared,guarded:game.guarded,catches:game.catches,saves:game.saves,
    last:game.last,first:game.first,primary:game.primary,helper:game.helper,title:misoTitle(game),badges:[...game.badges]};
}
export function mergeMisoRecord(previous,result){
  const improved=!previous?.best||result.guarded>previous.best.guarded;
  const best=improved?{guarded:result.guarded,cleared:result.cleared,title:result.title}:previous.best;
  return {best,badges:[...new Set([...(previous?.badges??[]),result.title,...result.badges])],improved};
}
