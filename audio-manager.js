import {TRACKS,arrange} from "./audio-score.js";

export const SAMPLE_RATE=24000;
const TAU=2*Math.PI;
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const instruments={
  xylophone:{partials:[1,.31,.09,.12],attack:.004,decay:12,release:.075},
  piano:{partials:[1,.39,.17,.08,.035],attack:.008,decay:3.7,release:.18},
  musicBox:{partials:[1,.27,.045,.14],attack:.006,decay:6.2,release:.21},
  bell:{partials:[1,.12,.08,.28],ratios:[1,2.01,3.01,4.19],attack:.004,decay:7,release:.19},
  pizz:{partials:[1,.42,.15,.08],attack:.006,decay:9.5,release:.1},
  bass:{partials:[1,.34,.08],attack:.019,decay:3.7,release:.11},
  strings:{partials:[1,.32,.16,.07,.025],attack:.12,decay:.68,release:.2,vibrato:.012},
  reed:{partials:[1,.075,.22,.045,.05],attack:.03,decay:1.3,release:.11,vibrato:.01},
  brass:{partials:[1,.48,.19,.13,.08],attack:.024,decay:2.1,release:.13,vibrato:.018}
};
function noiseSource(){
  let seed=0x8034355b;
  return ()=>{
    seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
    return (seed>>>0)/2147483648-1;
  };
}
function noteSample(voice,pitch,length){
  const preset=instruments[voice];
  const f=440*2**((pitch-69)/12);
  if(!preset)return shaped(length,(t,n,d)=>{
    if(voice==="kick")return Math.sin(TAU*(46*t+2.7*(1-Math.exp(-27*t))))*Math.exp(-22*t);
    if(voice==="snare")return (n*.78+Math.sin(TAU*175*t)*.22)*Math.exp(-28*t);
    if(voice==="hat")return d*.44*Math.exp(-48*t);
    if(voice==="brush")return n*.46*Math.exp(-22*t);
    return (Math.sin(TAU*f*1.6*t)+.4*n)*Math.exp(-43*t)*.6;
  });
  const count=Math.ceil((length+preset.release)*SAMPLE_RATE);
  const sound=new Float32Array(count);
  const frequencies=preset.partials.map((weight,i)=>({weight,omega:TAU*f*(preset.ratios?.[i]??i+1)}))
    .filter(p=>p.omega<TAU*SAMPLE_RATE*.43);
  for(let i=0;i<count;i++){
    const t=i/SAMPLE_RATE;
    const envelope=Math.min(1,t/preset.attack)*Math.exp(-preset.decay*t)*clamp((length+preset.release-t)/preset.release);
    const phase=preset.vibrato?Math.sin(TAU*5*t)*preset.vibrato*TAU:0;
    let value=0;
    for(const harmonic of frequencies)value+=Math.sin(harmonic.omega*t+phase)*harmonic.weight;
    sound[i]=value*envelope;
  }
  return sound;
}
function shaped(length,shape){
  const sound=new Float32Array(Math.ceil(length*SAMPLE_RATE));
  const next=noiseSource();
  let previous=0;
  for(let i=0;i<sound.length;i++){
    const t=i/SAMPLE_RATE,n=next();
    sound[i]=shape(t,n,n-previous)*Math.min(1,t/.003)*clamp((length-t)/.018);
    previous=n;
  }
  return sound;
}
function mix(output,input,start,gain,wrap=false){
  const offset=Math.round(start*SAMPLE_RATE);
  const size=wrap?input.length:Math.min(input.length,output.length-offset);
  for(let j=0;j<size;j++)output[(offset+j)%output.length]+=input[j]*gain;
}
function normalize(output,target){
  let peak=0;
  for(const value of output)peak=Math.max(peak,Math.abs(value));
  const factor=target/Math.max(.01,peak);
  for(let i=0;i<output.length;i++)output[i]*=factor;
  return output;
}

export async function renderTrack(id){
  const track=TRACKS[id];
  if(!track)return null;
  const output=new Float32Array(Math.round(track.seconds*SAMPLE_RATE));
  const samples=new Map();
  const notes=arrange(track);
  for(let i=0;i<notes.length;i++){
    if(i&&i%48===0)await new Promise(resolve=>setTimeout(resolve,0));
    const {voice,pitch,length,start,velocity}=notes[i];
    const key=[voice,pitch,length.toFixed(3)].join(":");
    if(!samples.has(key))samples.set(key,noteSample(voice,pitch,length));
    mix(output,samples.get(key),start,velocity,true);
  }
  return normalize(output,id==="battle"?.72:.62);
}

const tonal={
  advance:["wood",.09,[[0,77,.052,.48]]],
  select:["wood",.085,[[0,85,.047,.59]]],
  success:["bell",.58,[[0,69,.14,.5],[.1,76,.16,.55],[.23,81,.16,.52]]],
  failure:["pizz",.39,[[0,67,.1,.6],[.12,63,.15,.55]]],
  problem_up:["reed",.25,[[0,60,.08,.6],[.09,66,.08,.52]]],
  problem_down:["musicBox",.35,[[0,70,.08,.39],[.09,77,.12,.45]]],
  chapter:["bell",1.2,[[0,72,.25,.52],[.22,76,.25,.5],[.46,79,.25,.52],[.68,76,.24,.44]]],
  surprise:["xylophone",.32,[[0,78,.085,.6],[.018,54,.17,.33]]],
  snicker:["pizz",.3,[[0,72,.07,.45],[.085,70,.07,.51],[.17,68,.06,.28]]],
  idea:["musicBox",.38,[[0,77,.11,.48],[.06,84,.17,.54]]],
  led:["bell",.57,[[0,72,.09,.29],[.05,79,.12,.48],[.11,84,.23,.38],[.16,88,.16,.23]]],
  santa:["bell",.76,[[0,77,.09,.35],[.06,84,.12,.29],[.16,79,.09,.52],[.27,86,.17,.34]]],
  report:["brass",.92,[[0,60,.16,.37],[.13,67,.15,.47],[.28,72,.35,.56],[.28,76,.34,.38],[.28,79,.35,.3]]],
  punchline:["pizz",.47,[[0,63,.083,.38],[.11,59,.1,.5],[.25,46,.11,.45]]],
  event_cake:["bell",.69,[[0,72,.17,.34],[.08,76,.19,.48],[.17,79,.23,.46],[.26,84,.19,.38]]]
};
const textures={
  miso_throw:[.14,(t,n,d)=>d*Math.sin(Math.PI*t/.14)**2*.48],
  miso_bounce:[.18,(t,n,d)=>Math.sin(TAU*(375*t-320*t*t))*.5*Math.exp(-25*t)+d*.24*Math.exp(-31*t)],
  miso_drop:[.29,(t,n,d)=>.55*Math.sin(TAU*(91*t-86*t*t))*Math.exp(-16*t)+d*.48*Math.exp(-19*t)],
  obenjo_anger:[.64,(t,n,d)=>{
    const squeal=Math.sin(TAU*(485*t+13*Math.sin(11*t)))*(1+.45*Math.sin(TAU*13*t));
    return Math.tanh(1.6*squeal+.65*d)*Math.exp(-5*t)+n*.25*Math.exp(-28*t);
  }],
  shutter:[.14,(t,n,d)=>.6*d*Math.exp(-55*t)+
    (t<.047?0:.55*n*Math.exp(-46*(t-.047)))],
  event_spill:[.42,(t,n)=>n*Math.exp(-9*t)*.38+Math.sin(TAU*(106*t+2.6*(1-Math.exp(-18*t))))*Math.exp(-12*t)*.43],
  burst:[.25,(t,n,d)=>d*(.4+.44*Math.sin(TAU*35*t)**2)*Math.exp(-10*t)],
  event_impact:[.44,(t,n,d)=>{
    const phase=TAU*(345*t+19*Math.sin(t*13));
    return (.55*Math.sin(phase)+.35*d)*Math.exp(-7*t)*(.35+.65*Math.abs(Math.sin(TAU*24*t)));
  }],
  paper:[.27,(t,n,d)=>d*.55*Math.sin(Math.PI*t/.27)**2*(.55+.45*Math.sin(TAU*21*t)**2)],
  cough:[.24,(t,n)=>n*.6*Math.sin(Math.PI*t/.24)*Math.exp(-4*t)],
  door:[.27,(t,n)=>Math.sin(TAU*(160*t+1.6*(1-Math.exp(-50*t))))*.3*Math.exp(-21*t)+n*.3*Math.exp(-36*t)],
  okuba_anger:[1.16,(t,n,d)=>{
    const sub=Math.sin(TAU*(35*t+3.6*(1-Math.exp(-10*t))));
    const growl=Math.sin(TAU*(64*t+2*Math.sin(t*8)))*.55;
    const crush=Math.tanh(3.4*(sub*.65+growl+n*.16));
    return crush*Math.exp(-3.8*t)*.65+d*Math.exp(-24*t)*.20+sub*Math.exp(-5*t)*.15;
  }]
};
export function renderEffect(id){
  if(id==="explosion")id="okuba_anger";
  if(textures[id])return normalize(shaped(...textures[id]),id==="okuba_anger"?.77:id==="event_impact"?.59:.46);
  const entry=tonal[id];
  if(!entry)return null;
  const [voice,length,notes]=entry;
  const output=new Float32Array(Math.ceil(length*SAMPLE_RATE));
  for(const [start,pitch,duration,velocity] of notes)mix(output,noteSample(voice,pitch,duration),start,velocity);
  return normalize(output,["advance","select"].includes(id)?.19:.48);
}

export class AudioManager {
  constructor(){
    this.settings={bgm:.45,se:.65,mute:false};
    this.requested=null;
    this.tracks=new Map();
    this.effects=new Map();
    this.music=new Set();
    this.oneShots=new Set();
  }

  configure(settings){
    this.settings=settings;
    if(!this.ctx)return;
    const now=this.ctx.currentTime;
    this.musicLevel.gain.setTargetAtTime(settings.mute?0:clamp(settings.bgm)*.56,now,.025);
    this.effectLevel.gain.setTargetAtTime(settings.mute?0:clamp(settings.se)*.65,now,.025);
  }

  async unlock(){
    if(document.hidden)return;
    try{
      if(!this.ctx){
        const Context=globalThis.AudioContext??globalThis.webkitAudioContext;
        if(!Context)return;
        this.ctx=new Context();
        this.musicLevel=this.ctx.createGain();
        this.effectLevel=this.ctx.createGain();
        this.duckLevel=this.ctx.createGain();
        this.duckLevel.connect(this.musicLevel).connect(this.ctx.destination);
        this.effectLevel.connect(this.ctx.destination);
        this.configure(this.settings);
      }
      if(this.ctx.state!=="running")await this.ctx.resume();
      this.sync();
    }catch{}
  }

  visibility(){
    if(!this.ctx)return;
    if(document.hidden)this.ctx.suspend().catch(()=>{});
    else this.unlock();
  }

  setTrack(id,{hard=false}={}){
    const next=TRACKS[id]?id:null;
    const previous=this.requested;
    this.requested=next;
    if(hard&&(!next||previous!==next))this.fadeMusic(0);
    if(!next){
      if(!hard&&previous!==null)this.fadeMusic(.85);
      return;
    }
    this.sync();
  }

  async sync(){
    const id=this.requested;
    if(!id||this.ctx?.state!=="running"||document.hidden||this.pending?.id===id||this.current?.id===id)return;
    const request={id};
    this.pending=request;
    try{
      if(!this.tracks.has(id))this.tracks.set(id,renderTrack(id).then(data=>this.buffer(data)));
      const buffer=await this.tracks.get(id);
      if(this.pending!==request||this.requested!==id||this.ctx.state!=="running"||document.hidden)return;
      this.tracks.delete(id);
      this.tracks.set(id,Promise.resolve(buffer));
      while(this.tracks.size>4)this.tracks.delete(this.tracks.keys().next().value);
      this.fadeMusic(.85);
      const gain=this.ctx.createGain();
      const source=this.ctx.createBufferSource();
      source.buffer=buffer;
      source.loop=true;
      source.connect(gain).connect(this.duckLevel);
      const now=this.ctx.currentTime;
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(1,now+.85);
      const voice={source,gain,id};
      source.onended=()=>{
        source.disconnect();
        gain.disconnect();
        this.music.delete(voice);
      };
      this.current=voice;
      this.music.add(voice);
      source.start();
    }catch{
      this.tracks.delete(id);
    }finally{
      if(this.pending===request)this.pending=null;
    }
  }

  buffer(samples){
    const buffer=this.ctx.createBuffer(1,samples.length,SAMPLE_RATE);
    buffer.getChannelData(0).set(samples);
    return buffer;
  }

  fadeMusic(duration){
    if(!this.ctx)return;
    const now=this.ctx.currentTime;
    for(const voice of this.music){
      if(duration&&voice.fading)continue;
      try{
        const volume=voice.gain.gain;
        if(volume.cancelAndHoldAtTime)volume.cancelAndHoldAtTime(now);
        else{
          const level=volume.value;
          volume.cancelScheduledValues(now);
          volume.setValueAtTime(level,now);
        }
        if(duration)volume.linearRampToValueAtTime(0,now+duration);
        else volume.setValueAtTime(0,now);
        voice.fading=true;
        voice.source.stop(now+duration);
      }catch{}
    }
    this.current=null;
  }

  duck(){
    if(this.ctx?.state!=="running")return;
    const now=this.ctx.currentTime,gain=this.duckLevel.gain;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(.22,now,.038);
    gain.setTargetAtTime(1,now+1.0,.22);
  }

  play(id,{delay=0}={}){
    if(this.ctx?.state!=="running"||document.hidden||this.settings.mute||!this.settings.se)return;
    try{
      if(!this.effects.has(id)){
        const samples=renderEffect(id);
        if(!samples)return;
        this.effects.set(id,this.buffer(samples));
      }
      const source=this.ctx.createBufferSource();
      source.buffer=this.effects.get(id);
      source.connect(this.effectLevel);
      this.oneShots.add(source);
      source.onended=()=>{
        source.disconnect();
        this.oneShots.delete(source);
      };
      source.start(this.ctx.currentTime+delay);
    }catch{}
  }

  clearEffects(){
    for(const source of this.oneShots){
      try{source.stop();}catch{}
    }
    if(this.ctx){
      const now=this.ctx.currentTime;
      this.duckLevel.gain.cancelScheduledValues(now);
      this.duckLevel.gain.setValueAtTime(1,now);
    }
  }
}
