export const STAR_TIME=15_000;
export const STAR_BOARD=320;
export const STAR_POINTS=Array.from({length:10},(_,i)=>{
  const angle=(i*36-90)*Math.PI/180;
  const radius=i%2?64:133;
  return {x:160+radius*Math.cos(angle),y:166+radius*Math.sin(angle)};
});

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const between=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const edges=STAR_POINTS.map((a,i)=>{
  const b=STAR_POINTS[(i+1)%10];
  const length=distance(a,b);
  return {a,b,length,dx:b.x-a.x,dy:b.y-a.y};
});
const perimeter=edges.reduce((sum,edge)=>sum+edge.length,0);
const gates=edges.flatMap(({a,b,dx,dy,length})=>{
  const steps=Math.ceil(length/6);
  return Array.from({length:steps},(_,i)=>({...between(a,b,(i+1)/steps),dx:dx/length,dy:dy/length}));
});
const lineDistance=(point,{a,b,length,dx,dy})=>
  distance(point,between(a,b,clamp(((point.x-a.x)*dx+(point.y-a.y)*dy)/length**2,0,1)));

export function createStarTrace(){
  return {points:[],cursor:null,checkpoint:0,length:0,precision:0,
    corners:Array(10).fill(Infinity),closed:false,leftStart:false,angle:0,touch:false};
}

export function startOrResumeStar(trace,point,pointerType){
  if(trace.closed)return false;
  const target=trace.cursor??STAR_POINTS[0];
  if(distance(target,point)>(pointerType==="touch"?19:13))return false;
  if(!trace.cursor){
    trace.touch=pointerType==="touch";
    trace.cursor={x:point.x,y:point.y};
    trace.points.push(trace.cursor);
    trace.corners[0]=distance(point,STAR_POINTS[0]);
  }
  return true;
}

export function traceStarTo(trace,point){
  if(!trace.cursor||trace.closed)return;
  const bounded={x:clamp(point.x,0,STAR_BOARD),y:clamp(point.y,0,STAR_BOARD)};
  const from=trace.cursor;
  const length=distance(from,bounded);
  if(length<.25)return;
  trace.angle=Math.atan2(bounded.y-from.y,bounded.x-from.x)*180/Math.PI;
  const subdivisions=Math.ceil(length/2);
  const step=length/subdivisions;
  const tolerance=trace.touch?17:13;
  for(let i=1;i<=subdivisions;i++){
    const sample=between(from,bounded,i/subdivisions);
    const halfway=between(from,bounded,(i-.5)/subdivisions);
    const error=Math.min(...edges.map(edge=>lineDistance(halfway,edge)));
    trace.precision+=step*clamp(1-Math.max(0,error-(trace.touch?2.5:1.6))/(trace.touch?16:13),0,1);
    trace.length+=step;
    STAR_POINTS.forEach((corner,j)=>{trace.corners[j]=Math.min(trace.corners[j],distance(sample,corner));});

    while(trace.checkpoint<gates.length){
      const gate=gates[trace.checkpoint];
      const dx=sample.x-gate.x,dy=sample.y-gate.y;
      if(Math.hypot(dx,dy)>tolerance||dx*gate.dx+dy*gate.dy<-1.8)break;
      trace.checkpoint++;
    }

    const fromStart=distance(sample,STAR_POINTS[0]);
    if(fromStart>65)trace.leftStart=true;
    if(trace.leftStart&&trace.length>perimeter*.44&&fromStart<=(trace.touch?10:8)){
      // A clean approach along the last edge can close inside the start marker.
      if(trace.checkpoint>=gates.length-2&&lineDistance(sample,edges.at(-1))<=5)trace.checkpoint=gates.length;
      trace.closed=true;
      trace.cursor=sample;
      trace.points.push(sample);
      return;
    }
  }
  trace.cursor=bounded;
  trace.points.push(bounded);
}

export const starProgress=trace=>Math.floor(100*trace.checkpoint/gates.length);
export const starGrade=score=>score>=95?"great":score>=80?"good":score>=60?"crooked":score>=40?"bad":"terrible";

export function scoreStar(trace){
  const completion=trace.checkpoint/gates.length;
  const precision=trace.length?trace.precision/trace.length:0;
  const cornerAccuracy=trace.corners.reduce((sum,error)=>sum+clamp(1-Math.max(0,error-(trace.touch?3:2))/(trace.touch?18:14),0,1),0)/10;
  const points=Math.round(30*completion+70*completion*(precision*.8+cornerAccuracy*.2));
  const score=trace.closed?points:Math.min(59,points);
  return {score,grade:starGrade(score),closed:trace.closed,progress:starProgress(trace),points:trace.points.map(({x,y})=>[Math.round(x*10)/10,Math.round(y*10)/10])};
}
