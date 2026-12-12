// MIDI pitch collections and original melodic phrases. A dash is a rest.
const chords={
  C:[48,60,64,67,72], Cmaj7:[48,60,64,67,71], Am:[45,57,60,64,69], Am7:[45,57,60,64,67],
  F:[41,53,57,60,65], Fmaj7:[41,53,57,60,64], G:[43,55,59,62,67], G7:[43,55,59,62,65],
  Dm:[50,57,62,65,69], Dm7:[50,57,60,62,65], Em:[40,52,55,59,64], E7:[40,52,56,59,62],
  D:[50,57,62,66,69], Bm:[47,54,59,62,66], A:[45,57,61,64,69], A7:[45,57,61,64,67],
  Cm:[48,55,60,63,67], Ab:[44,56,60,63,68], Eb:[51,55,63,67,70], Bb:[46,53,58,62,65],
  Fm:[41,53,56,60,65], Gm:[43,55,58,62,67], Bdim:[47,53,59,62,65], Db:[49,56,61,65,68]
};
const theme=[
  "72 76 79 77","76 - 72 74","77 81 79 76","74 72 - 67",
  "69 72 76 74","72 69 - 67","74 77 76 71","72 - 79 -"
];
const songs={
  title:["ようこそNEXUS幼稚園",116,4,16,"C Cmaj7 F G Am F Dm7 G7",theme,["xylophone","piano","pizz","bell"],"skip"],
  daily:["みんな良い子だなぁ",98,4,16,"C Am F G C Em Dm G7",[
    "67 - 64 65","69 64 - 60","65 69 67 -","62 - 67 65","64 67 - 72","71 67 64 -","65 - 64 62","67 65 59 -"
  ],["xylophone","pizz","bass","bell"],"skip"],
  trouble:["本当に大丈夫？",106,4,16,"Cm Ab Bdim G7 Cm Fm Db G7",[
    "67 - 74 72","- 68 63 -","71 - 77 74","68 67 - 62","63 60 - 72","65 - 68 72","61 65 - 73","71 - 65 67"
  ],["pizz","xylophone","bass","wood"],"sneak"],
  seniors:["年長さんってすごい！",124,4,18,"D Bm G A7 D G Em A D G A7 D",[
    "66 69 74 76","74 71 69 -","67 71 74 71","69 73 76 73","74 78 76 74","71 67 69 71","76 74 71 67","69 73 74 -"
  ],["reed","piano","bass","bell"],"march"],
  restaurant:["400,000円",110,3,20,"Cmaj7 Am7 Dm7 G7 Em Am Fmaj7 G7 C",[
    "76 79 83","81 76 72","74 77 81","79 77 74","76 71 67","72 76 81","77 76 72","74 71 67","72 - 76"
  ],["piano","strings","pizz","piano"],"waltz"],
  sports:["全力！NEXUS幼稚園",142,4,20,"D A Bm G D G Em A7",[
    "74 74 78 81","79 76 73 76","78 74 71 74","79 78 74 -","81 81 78 74","79 83 81 79","76 79 78 76","73 76 79 76"
  ],["reed","piano","bass","xylophone"],"run"],
  christmas:["クリスマス会へようこそ",112,4,16,"C Cmaj7 F G Am F Dm7 G7",theme,["musicBox","strings","pizz","bell"],"snow"],
  battle:["聖夜の大乱闘",172,4,24,"Cm Ab Eb Bb Cm Fm Db G7",[
    "72 75 79 84","80 77 75 72","79 82 86 82","77 74 70 77","84 79 75 72","77 80 84 87","85 80 77 73","79 83 86 83"
  ],["brass","strings","bass","bell"],"battle"],
  santa_story:["サンタさんのお話",76,4,12,"Cmaj7 Am7 Fmaj7 G Dm7 Em F G7",[
    "72 - 76 79","76 72 - 69","72 77 76 -","74 - 71 74","77 - 74 69","71 76 - 79","77 76 72 -","74 - 71 72"
  ],["musicBox","piano","pizz","strings"],"still"],
  sunset:["仙川の夕暮れ",70,4,12,"Cmaj7 Cmaj7 Fmaj7 G7 Am7 Fmaj7 Dm7 G7",theme,["piano","piano","bass","brush"],"jazz"],
  ending:["二日間、ありがとう",74,4,12,"Cmaj7 Cmaj7 Fmaj7 G Am7 F Dm7 G7",theme,["piano","strings","pizz","musicBox"],"still"]
};

export const TRACKS=Object.fromEntries(Object.entries(songs).map(([id,[label,bpm,meter,bars,harmony,melody,voices,feel]],index)=>[
  id,{label,bpm,meter,bars,harmony:harmony.split(" "),melody:melody.map(line=>line.split(" ").map(Number)),
    voices,feel,number:index+1,seconds:bars*meter*60/bpm}
]));

export const EFFECTS={
  advance:"会話送り",select:"選択肢決定",success:"成功判定",failure:"失敗判定",
  problem_up:"問題児レベル上昇",problem_down:"問題児レベル低下",chapter:"幼稚園のチャイム",
  surprise:"驚き",snicker:"冷笑",idea:"ひらめき",event_spill:"カルピスをこぼす",
  burst:"ズボンが破れる",event_impact:"40万円のレコードスクラッチ",led:"LED点灯",
  santa:"サンタ登場",shutter:"カメラのシャッター",paper:"手紙をめくる",report:"評価のファンファーレ",punchline:"最後のオチ",
  miso_throw:"味噌を投げる",miso_bounce:"味噌を弾く",miso_drop:"味噌が落ちる",obenjo_anger:"おべんじょちゃんの味噌絶叫",
  okuba_anger:"奥歯くんの激怒",event_cake:"ケーキ披露",cough:"せき込み",door:"戸が開く"
};

export function arrange(track){
  const notes=[];
  const beat=60/track.bpm, bar=beat*track.meter;
  const [lead,comp,bass,color]=track.voices;
  const strong=["march","run","battle"].includes(track.feel);
  const gentle=["still","snow","jazz"].includes(track.feel);
  const add=(voice,pitch,start,length,velocity)=>notes.push({voice,pitch,start:Math.max(0,start),length,velocity});
  for(let i=0;i<track.bars;i++){
    const start=i*bar, chord=chords[track.harmony[i%track.harmony.length]];
    const section=Math.floor(i/4)%4;
    const phrase=track.melody[i%track.melody.length];
    const step=bar/phrase.length;
    phrase.forEach((pitch,j)=>{
      if(!Number.isFinite(pitch))return;
      const swing=track.feel==="jazz"&&j%2===1?step*.23:section===2&&j===2?step*.19:0;
      const scale=track.feel==="jazz"?-12:0;
      const cadence=i===track.bars-1&&j===phrase.length-1?chord[2]+12:pitch+scale;
      add(lead,cadence,start+j*step+swing,step*(gentle?1.35:.83),.36+(j===0?.055:0)-section*.017);
      if(section===1&&j===3&&(i%2===1))add(color,cadence+12,start+(j+.29)*step,step*.62,.095);
      if(section===3&&j===2&&strong)add(lead,cadence,start+(j+.51)*step,step*.36,.21);
    });
    if(track.feel==="waltz"){
      add(bass,chord[0],start,beat*1.4,.33);
      [1,2].forEach(b=>chord.slice(1,4).forEach((p,j)=>add(comp,p,start+b*beat+j*.018,beat*1.38,.105)));
      add("piano",chord[1],start+beat*.76,beat*.38,.13);
      continue;
    }
    const bassSteps=strong?[0,1.5,2,3.5]:track.feel==="jazz"?[0,1,2,3]:[0,2];
    bassSteps.forEach((offset,j)=>add(bass,j%2===0?chord[0]:chord[1]-12,start+offset*beat,beat*(gentle?1.22:.78),strong?.40:.25));
    if(gentle||track.feel==="battle"){
      chord.slice(1,4).forEach((pitch,j)=>add(comp,pitch,start+(j*.16+.25)*beat,bar*.86,.11));
    }else{
      const ticks=track.feel==="sneak"?[.5,2.75]:[.5,1.5,2.5,3.5];
      ticks.forEach((offset,j)=>add(comp,chord[1+(j+section)%4],start+offset*beat,beat*.62,.17));
    }
    if(strong){
      [0,2].forEach(b=>add("kick",48,start+beat*b,.19,track.feel==="battle"?.42:.28));
      [1,3].forEach(b=>add("snare",50,start+beat*b,.14,.22));
      for(let b=.5;b<4;b+=.5)add("hat",65,start+beat*b,.06,b%1===0?.10:.073);
      if(i%4===3)add("snare",50,start+beat*3.5,.11,.14);
    }else if(track.feel==="skip"||track.feel==="sneak"){
      add("wood",73,start+beat*1.5,.09,.13);
      add("brush",60,start+beat*3,.13,.11);
    }else if(track.feel==="snow"||track.feel==="jazz"){
      add(color,track.feel==="snow"?chord[4]+12:59,start+beat*2.5,.28,.10);
    }
  }
  return notes;
}
