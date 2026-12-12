const locationAssets={
  "幼稚園外観":"kindergarten_exterior",
  "玄関":"kindergarten_exterior",
  "園庭":"kindergarten_exterior",
  "職員室":"staff_room",
  "幼稚園の廊下":"hallway",
  "年中組教室":"classroom_normal",
  "年長組教室":"classroom_normal",
  "ケーキ作りの調理スペース":"classroom_normal",
  "工作中の教室":"classroom_normal",
  "水分休憩":"classroom_normal",
  "手紙を書く教室":"classroom_normal",
  "飾り付け前のクリスマス会場":"classroom_normal",
  "レストラン":"restaurant_luxury",
  "園庭または体育館":"gymnasium",
  "体育館":"gymnasium",
  "夕焼けの喫煙所":"smoking_area_sunset",
  "手紙の背景":"smoking_area_sunset"
};

export function sceneBackdrop(location, state){
  if(!["飾り付け後のクリスマス会場","LEDで装飾されたクリスマス会場"].includes(location)){
    return {asset:locationAssets[location]??null,location};
  }
  const decorate=state.shifts?.decorate;
  const wall=decorate?.jobs?.find(job=>job.id==="wall");
  const finished=!!decorate?.result;
  const hang=decorate?.jobs?.find(job=>job.id==="hang");
  const decorated=finished&&wall?.count>=wall?.target&&hang?.count>=hang?.target;
  const party=state.shifts?.party;
  const lights=(party?.result?party:finished?decorate:null)?.jobs?.find(job=>job.id==="lights");
  const flags=state.flags??{};
  return {
    asset:decorated?"classroom_christmas":"classroom_normal",location,
    stars:finished&&!decorated?Math.min(5,Math.ceil((wall?.count??0)/2)):0,
    garland:finished&&!decorated&&(hang?.count??0)>0,
    lights:party?.result&&flags.lightsWhite?"white":lights?.count>0?(lights.count>=lights.target?"full":"partial"):null,
    giant:flags.starFloor?"floor":flags.starMount?(flags.starFinished?"lit":"mounted"):null
  };
}

const loads=new Map();
function imageReady(path){
  if(!path)return Promise.resolve(null);
  if(!loads.has(path)){
    const image=new Image();
    image.src=path;
    loads.set(path,image.decode().then(()=>image,()=>null));
  }
  return loads.get(path);
}

export function preloadBackgrounds(backgrounds){
  const first=imageReady(backgrounds?.kindergarten_exterior?.path);
  const queue=Object.values(backgrounds??{}).filter(entry=>entry!==backgrounds?.kindergarten_exterior);
  const idle=callback=>window.requestIdleCallback?window.requestIdleCallback(callback):setTimeout(callback,0);
  async function preloadNext(){
    const entry=queue.shift();
    if(!entry)return;
    await imageReady(entry.path);
    idle(preloadNext);
  }
  first.then(()=>idle(preloadNext));
}

export function prepareBackdrop(view, backgrounds){
  return imageReady(backgrounds?.[view.asset]?.path);
}

const dayPeriods={
  朝:1,午前:1,休み時間:1,
  水分休憩:2,昼:2,昼食:2,自由時間:2,
  午後:3,クリスマス会:4,夕方:4,放課後:4,夕暮れ:4
};

export function sceneTransition(previous, next, kind){
  if(!previous)return null;
  if(kind==="dayEnd")return {out:540,in:300,hold:180};
  if(previous.day!==next.day)return {out:400,in:460,hold:120};
  const from=dayPeriods[previous.period],to=dayPeriods[next.period];
  if(kind==="time"||(from&&to&&to>from))return {out:330,in:360,hold:100};
  if(previous.place===next.place)return null;
  const distant=kind==="interlude"||[previous.place,next.place].some(place=>
    place==="restaurant_luxury"||place==="smoking_area_sunset");
  return distant?{out:330,in:350,hold:110}:{out:240,in:240,hold:0};
}

export function scenePlace(location){
  if(location==="ケーキ作りの調理スペース")return "kitchen";
  if(location==="年長組教室")return "senior-classroom";
  return locationAssets[location]??(
    ["飾り付け後のクリスマス会場","LEDで装飾されたクリスマス会場"].includes(location)?"classroom_normal":location
  );
}

export async function showBackdrop(layer, view, backgrounds, reducedMotion){
  const {asset,location,stars=0,garland=false,lights=null,giant=null}=view;
  const key=JSON.stringify([asset,asset?null:location,stars,garland,lights,giant]);
  if(layer.dataset.requested===key)return;
  layer.dataset.requested=key;
  if(layer.lastElementChild?.dataset.key===key)return;
  const path=backgrounds?.[asset]?.path;
  const ready=await imageReady(path);
  if(!layer.isConnected||layer.dataset.requested!==key||layer.lastElementChild?.dataset.key===key)return;

  const incoming=document.createElement("div");
  incoming.className="scene-picture";
  incoming.dataset.key=key;
  incoming.dataset.asset=ready?asset:"fallback";
  if(ready){
    const image=ready.cloneNode();
    image.alt="";
    incoming.append(image);
  }else{
    incoming.classList.add("scene-fallback");
    const label=document.createElement("span");
    label.textContent=location;
    incoming.append(label);
  }

  if(stars||garland||lights||giant){
    const decor=document.createElement("div");
    decor.className="scene-decor";
    if(garland)decor.append(ornament("scene-garland"));
    for(let i=0;i<stars;i++){
      const star=ornament("scene-star");
      star.style.setProperty("--star-index",i);
      decor.append(star);
    }
    if(lights)decor.append(ornament("scene-lights scene-lights-"+lights));
    if(giant)decor.append(ornament("scene-giant scene-giant-"+giant));
    incoming.append(decor);
  }

  const previous=layer.lastElementChild;
  layer.replaceChildren(...(previous?[previous,incoming]:[incoming]));
  if(previous&&!reducedMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    incoming.animate([{opacity:0},{opacity:1}],{duration:240,easing:"ease-out"}).finished.then(()=>{
      if(incoming===layer.lastElementChild)previous.remove();
    }).catch(()=>{});
  }else{
    previous?.remove();
  }
}

function ornament(className){
  const element=document.createElement("i");
  element.className=className;
  return element;
}
