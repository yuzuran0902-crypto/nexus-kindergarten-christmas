import {STAR_BOARD,STAR_POINTS,STAR_TIME,createStarTrace,scoreStar,starProgress,startOrResumeStar,traceStarTo} from "./star-trace.js";

const outline=STAR_POINTS.map(({x,y})=>`${x},${y}`).join(" ");
const start=STAR_POINTS[0];
const scissors=`<g class="star-scissors" aria-hidden="true" visibility="hidden">
  <path d="M-29 -12 L-4 0 L-26 14 M-28 12 L-4 0 L-26 -14" fill="none" stroke="#fff8e9" stroke-width="3"/>
  <path d="M-11 -4 L0 0 L-20 -12 M-11 4 L0 0 L-23 13" fill="#c0d7da" stroke="#344755" stroke-width="1.4"/>
  <circle cx="-27" cy="-12" r="4.7"/><circle cx="-29" cy="13" r="4.7"/>
  <circle class="star-tip" r="2" fill="#633a27" stroke="none"/>
</g>`;
const cutPath=points=>points.map(([x,y],i)=>`${i?"L":"M"}${x} ${y}`).join(" ");
const paper='<rect class="star-paper" x="12" y="12" width="296" height="296" rx="8"/>';
const board=(markup,label)=>`<svg class="star-board" viewBox="0 0 ${STAR_BOARD} ${STAR_BOARD}" aria-label="${label}">${markup}</svg>`;

export function renderStarCutGame(surface,{result,reaction,onFinish,onContinue}){
  if(result){
    const path=cutPath(result.points);
    const artwork=result.closed
      ?`<path class="star-cutout" d="${path} Z"/>`
      :`${paper}<path class="star-kerf" d="${path}"/>`;
    const status=result.closed
      ?result.score>=80?"窓に飾る星が一枚できました。":"形が崩れたため、窓に飾る星には使いません。"
      :"時間切れ。切りかけの画用紙が残りました。";
    const cutout=board(artwork,result.closed?"実際に切り抜いた形":"途中まで切った画用紙");
    surface.innerHTML=`<header><h2>切り抜き結果</h2><p><strong>${result.score} / 100点</strong>　外周 ${result.progress}%</p></header>
      ${reaction?`<div class="star-practice-result">${cutout}
        <div class="star-reaction"><div class="star-reaction-words"><b></b></div></div></div>`:cutout}
      <p>${status}</p><button class="btn primary" id="star-continue">工作に戻る</button>`;
    if(reaction){
      const card=surface.querySelector(".star-reaction");
      const words=card.querySelector(".star-reaction-words");
      words.querySelector("b").textContent=reaction.name;
      if(reaction.portrait){
        const image=document.createElement("img");
        image.src=reaction.portrait;
        image.alt=`${reaction.name}の反応`;
        image.addEventListener("error",()=>image.remove(),{once:true});
        card.prepend(image);
      }
      for(const line of reaction.lines){
        const text=document.createElement("p");
        text.textContent=line;
        words.append(text);
      }
    }
    surface.querySelector("#star-continue").onclick=event=>{
      event.stopPropagation();
      onContinue();
    };
    return;
  }

  const trace=createStarTrace();
  surface.innerHTML=`<header><h2>お星さまを切り抜こう！</h2>
    <p id="star-instructions">上の丸から時計回りに点線をなぞろう。指を離したら、切り口の丸から再開できます。</p></header>
    <div class="star-meters"><span>残り <strong id="star-time">${(STAR_TIME/1000).toFixed(1)}</strong> 秒</span>
    <label>外周 <progress id="star-progress" aria-label="切り抜き進捗" max="100" value="0"></progress> <output id="star-percent">0%</output></label></div>
    ${board(`${paper}<polygon class="star-guide" points="${outline}"/>
      <path class="star-start-arrow" d="M174 31 l12 8 -12 7 M186 39 h-16"/>
      <path class="star-kerf" id="star-ink"/><circle id="star-start" cx="${start.x}" cy="${start.y}" r="8"/>
      <circle class="star-resume" id="star-resume" r="6" visibility="hidden"/>${scissors}`, "点線の星。上の丸から時計回りになぞる")}
    <p class="star-status" id="star-status" role="status">最初の丸に触れるとタイマーが始まります。</p>`;

  const svg=surface.querySelector("svg");
  const ink=surface.querySelector("#star-ink");
  const pointer=surface.querySelector(".star-scissors");
  const resume=surface.querySelector("#star-resume");
  const status=surface.querySelector("#star-status");
  const time=surface.querySelector("#star-time");
  const bar=surface.querySelector("#star-progress");
  const percent=surface.querySelector("#star-percent");
  let deadline=0,active=null,offset=null,done=false;
  const coordinates=e=>{
    const inverse=svg.getScreenCTM()?.inverse();
    return inverse?new DOMPoint(e.clientX,e.clientY).matrixTransform(inverse):null;
  };
  const paint=()=>{
    if(!trace.cursor)return;
    const {x,y}=trace.cursor;
    ink.setAttribute("d",trace.points.map((point,i)=>`${i?"L":"M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" "));
    pointer.setAttribute("transform",`translate(${x} ${y}) rotate(${trace.angle})`);
    resume.setAttribute("cx",x);
    resume.setAttribute("cy",y);
    const value=starProgress(trace);
    bar.value=value;
    percent.textContent=value+"%";
  };
  function finish(){
    if(done||!surface.isConnected)return;
    done=true;
    if(active!==null&&svg.hasPointerCapture(active))svg.releasePointerCapture(active);
    onFinish(scoreStar(trace));
  }
  function tick(now){
    if(done||!surface.isConnected)return;
    const left=Math.max(0,deadline-now);
    time.textContent=(Math.ceil(left/100)/10).toFixed(1);
    if(left===0)finish();
    else requestAnimationFrame(tick);
  }
  svg.addEventListener("pointerdown",e=>{
    if(done||active!==null||e.button!==0)return;
    if(deadline&&performance.now()>=deadline){finish();return;}
    const point=coordinates(e);
    if(!point||!startOrResumeStar(trace,point,e.pointerType)){
      status.textContent=deadline?"切り口の丸に触れて、そこから再開してください。":"いちばん上の丸に触れてください。";
      return;
    }
    svg.setPointerCapture(e.pointerId);
    active=e.pointerId;
    offset={x:trace.cursor.x-point.x,y:trace.cursor.y-point.y};
    pointer.setAttribute("visibility","visible");
    resume.setAttribute("visibility","hidden");
    surface.querySelector("#star-start").classList.add("started");
    status.textContent="点線に沿って切り進めよう。";
    if(!deadline){
      deadline=performance.now()+STAR_TIME;
      requestAnimationFrame(tick);
    }
    paint();
  });
  const move=e=>{
    if(done||e.pointerId!==active)return;
    if(performance.now()>=deadline){finish();return;}
    const samples=e.getCoalescedEvents?.()??[];
    for(const sample of samples.length?samples:[e]){
      const point=coordinates(sample);
      if(!point)continue;
      // Relative movement on a resumed drag starts at the cut tip, not at the new finger position.
      traceStarTo(trace,{x:point.x+offset.x,y:point.y+offset.y});
      if(trace.closed)break;
    }
    paint();
    if(trace.closed)finish();
  };
  const release=e=>{
    if(done||e.pointerId!==active)return;
    active=null;
    pointer.setAttribute("visibility","hidden");
    resume.setAttribute("visibility","visible");
    status.textContent="切り口の丸から再開できます。残り時間は進みます。";
  };
  svg.addEventListener("pointermove",move);
  svg.addEventListener("pointerup",e=>{move(e);release(e);});
  svg.addEventListener("pointercancel",release);
  svg.addEventListener("lostpointercapture",release);
}
