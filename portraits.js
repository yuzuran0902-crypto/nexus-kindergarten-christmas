// The height ratio is followed by canvas width/height, crown and shoe baseline in source pixels.
// The crown excludes hats, antlers and marks. The final value reserves the widest pose in a narrow shot.
const proportions={
  okuba:[1.08,320,512,9,499,0.64],obenjo:[1,448,512,45,499,0.92],
  katana:[.90,480,520,48,509,0.79],teaver:[1,480,520,21,508,0.88],
  ham:[1.12,360,416,32,404,1.03],volde:[1,480,520,34,508,0.88],
  hustler:[1,480,520,41,508,0.91],akane:[1,480,520,33,508,0.88],
  chigero:[1.12,480,520,35,508,0.96],toshi:[1.13,480,520,33,508,1.02],
  maeda:[1.12,480,520,36,508,1.02],
  momo:[1.45,480,520,29,506,1.19],breaker:[1.55,480,520,28,506,1.52],
  breaker_santa:[1.55,480,520,93,507,1.52],takao:[1.55,480,520,30,506,1.24],
  yamaken:[1.50,480,520,24,506,1.42],yamaken_reindeer:[1.50,480,520,84,507,1.42],
  nishida:[1.70,480,520,35,506,0.67],nishida_santa:[1.70,480,520,64,506,0.67]
};

export function portraitSize(id){
  const [height,width,canvas,head,feet,fit]=proportions[id]??[1,480,520,30,506,1];
  const scale=height/(feet-head);
  return {width:width*scale,height:canvas*scale,foot:(canvas-feet)*scale,fit};
}

const costumeSpeakers={santa:"breaker",yamaken_reindeer:"yamaken",nishida_santa:"nishida"};
export const portraitSpeaker=speaker=>costumeSpeakers[speaker]??speaker;

// Selected reaction shots. These describe framing only; the cast and its poses are resolved independently.
const compositions={
  start_class_03:["breaker"],work_craft_intro_04:["yamaken"],
  older_recess_07:["toshi"],older_recess_09:["toshi"],
  party_02:["yamaken"],party_reindeer_entry:["yamaken","breaker"],
  nishida_santa_entrance:["nishida","breaker","yamaken"],
  nishida_02:["nishida"],nishida_03_chorus:["nishida"],nishida_04:["nishida"]
};

export function portraitShot(cast,speaker,previous,sceneId){
  const actors=new Map(cast.map(actor=>[actor.id,actor]));
  const speaking=portraitSpeaker(speaker);
  const composition=compositions[sceneId]??[];
  const focus=[speaking,...composition,previous].find(id=>actors.has(id));
  if(!focus)return {focus:null,portraits:[]};
  const ids=[focus,...new Set(composition.filter(id=>id!==focus&&actors.has(id)))];
  return {focus,portraits:ids.map(id=>actors.get(id))};
}

const playerListeners={
  ending_01:"breaker",work_decor_morning_02:"momo",c6_morning_07:"momo",
  work_craft_intro_05:"obenjo",letters_akane_load_05:"akane"
};

export function addressedPortrait(node,next,cast,prior,sceneId){
  if(node.speaker!=="player"||node.thought||node.choices)return null;
  return portraitSpeaker(node.addressedTo)??playerListeners[sceneId]??portraitSpeaker(next?.speaker&&next.speaker!=="player"&&next.speaker!=="narrator"?next.speaker:null)
    ??(cast.includes(prior)?prior:cast[0])??null;
}
