// Measurements are in source pixels: canvas width/height, crown, and shoe baseline.
// The crown ignores stars, speech marks, hats and antlers when measuring the body.
const proportions={
  okuba:[1.08,320,512,9,499],obenjo:[1,448,512,45,499],
  katana:[.90,480,520,48,509],teaver:[1,480,520,21,508],
  ham:[1.12,360,416,32,404],volde:[1,480,520,34,508],
  hustler:[1,480,520,41,508],akane:[1,480,520,33,508],
  chigero:[1.12,480,520,35,508],toshi:[1.13,480,520,33,508],
  maeda:[1.12,480,520,36,508],
  momo:[1.45,480,520,29,506],breaker:[1.55,480,520,28,506],
  breaker_santa:[1.55,480,520,93,507],takao:[1.55,480,520,30,506],
  yamaken:[1.50,480,520,24,506],yamaken_reindeer:[1.50,480,520,84,507],
  nishida:[1.70,480,520,35,506],nishida_santa:[1.70,480,520,64,506]
};

export function portraitSize(id){
  const [height,width,canvas,head,feet]=proportions[id]??[1,480,520,30,506];
  const scale=height/(feet-head);
  return {width:width*scale,height:canvas*scale,foot:(canvas-feet)*scale};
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
