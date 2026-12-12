import {CHARACTERS} from "./game-data.js";
import {MISO_KIDS,MISO_SKILLS,canRescue,createMisoGame,misoMood,misoPitch,misoTiming,misoSummary,nextMisoPitch,pressMiso,startMisoCatch} from "./miso-game.js";

const name=id=>CHARACTERS[id]?.name??"";
const jar=`<svg class="miso-jar" viewBox="0 0 72 72" role="img" aria-label="味噌の容器">
  <path d="M11 24h50l-5 36q-1 6-7 6H23q-6 0-7-6Z" fill="#be602d" stroke="#633521" stroke-width="3"/>
  <rect x="8" y="16" width="56" height="12" rx="5" fill="#edbd6f" stroke="#633521" stroke-width="3"/>
  <rect x="19" y="32" width="34" height="19" rx="3" fill="#fff3cf"/>
  <text x="36" y="46" text-anchor="middle" font-size="13" font-weight="900" fill="#633521">味噌</text></svg>`;

const victory={
  okuba:"今の速いの、ちゃんと取ったぞ。",obenjo:"白味噌、無事だよ〜！",katana:"取れた！ これを取ればよかったんだ。",
  teaver:"でね、そのドラマの続きなんだけど！",ham:"よいしょ。これなら持てるよ。",
  hustler:"この軌道なら、ここで取れるでしょ。",akane:"よし。次に回せるね。"
};
function reactions(result){
  const id=result.last?.id;
  if(result.won)return [["obenjo","全員回った！ 私の味噌も無事だよ〜！","normal"]];
  const anger=[["obenjo","え？ ……私の味噌！！！！ 何してんの！？！？","angry"]];
  if(id==="obenjo")return [
    ["obenjo","えっ。私の味噌がああああ！！！！","angry"],
    ["volde","今の、おべんじょちゃんが落としたよね。","thinking"]];
  if(result.primary==="volde"&&id==="katana")return [
    ...anger,["volde","そこは私の救援でしょ？","thinking"],["katana","え、ぼるでちゃんを迎えに行くと思ってた。","blank"]];
  const replies={
    volde:[["volde","だから無理だって言ったじゃん。味噌でも無理なもんは無理。","mocking"]],
    katana:[["obenjo","味噌、こっちだよ！？","angry"],["katana","あー。","blank"]],
    okuba:[["obenjo","ちゃんと取ってよ！！！！","angry"],["okuba","無理だろ今のは！！！！","angry","okuba_anger"]],
    teaver:[["teaver","あっ、ごめん！ 話はあとにする。床はどこから拭く？","surprised"]],
    ham:[["ham","ごめん。持つところを間違えた。ぼくが拭くね。","surprised"]],
    hustler:[["hustler","わ、ごめん。もう一拍待てばよかった。","thinking"]],
    akane:[["akane","先に床を拭こう。みんな、ちょっと一歩下がって。","thinking"]]
  };
  return [...anger,...(replies[id]??[])];
}

export function mountMiso(surface,{story=false,seed=Date.now(),saved=null,assets,cue,onResult,onExit,onList,onRetry}){
  const game=createMisoGame({story,seed});
  let primary=null,helper=null,frame=0,runStart=0,timing=null,lateStart=0,signal=null;
  let animationId=0,record=null;
  function portrait(id,pose="normal",className=""){
    const sprites=assets.characters?.[id];
    const src=sprites?.[pose]??sprites?.normal;
    return src?`<img class="${className}" src="${src}" alt="${name(id)}">`:`<span class="${className}">${CHARACTERS[id]?.face??""}</span>`;
  }
  const pickButtons=()=>{
    const roles=[["catch","キャッチ担当",primary],["rescue","救援担当",helper]];
    return roles.map(([role,label,selected])=>`<fieldset class="miso-roster"><legend>${label}</legend>
      <div class="miso-grid">${MISO_KIDS.map(id=>{
        const disabled=role==="catch"?game.used.includes(id):!canRescue(game,id,primary)||!primary;
        const width=Math.round(misoTiming(game,id,role==="rescue").width*100);
        const status=role==="rescue"&&game.helpers.includes(id)?"救援済み":role==="catch"&&game.used.includes(id)?"挑戦済み":`${width}%`;
        return `<button type="button" class="miso-child" data-role="${role}" data-kid="${id}" aria-pressed="${id===selected}" ${disabled?"disabled":""}>
          <span class="miso-face">${portrait(id)}</span><b>${name(id)}</b><small>${status}</small></button>`;
      }).join("")}</div></fieldset>`).join("");
  };
  const counters=()=>`<div class="miso-counters"><span>${game.lap}周目</span><span>連続 ${game.guarded}回</span><span>挑戦 ${game.used.length}/8</span><span>救援 ${game.rescues}/3</span></div>`;
  const footer=()=>story?"":'<footer class="miso-footer"><button class="btn" data-exit="list">一覧へ戻る</button><button class="btn" data-exit="home">ホームへ戻る</button></footer>';
  function paint(markup){
    surface.innerHTML=markup;
    surface.querySelectorAll("[data-exit]").forEach(button=>button.onclick=button.dataset.exit==="list"?onList:onExit);
  }
  function selection(){
    const pitch=misoPitch(game);
    const detail=id=>id?`${name(id)} · ${MISO_SKILLS[id].note}`:"未選択";
    paint(`<header><h2>絶対に味噌を落とすな！</h2>${counters()}</header>
      <section class="miso-pick"><p class="miso-pitch"><strong>次の投球　${pitch.name}</strong><span>${pitch.note} ／ ハスラーのやる気：${misoMood(game)}</span></p>
      <p>8人が1回ずつ挑戦。色の帯で「キャッチ」を押そう。表示の％は成功範囲の広さです。</p>
      ${pickButtons()}
      <p class="miso-status">キャッチ　${detail(primary)}<br>救援　${detail(helper)}</p>
      <div class="miso-actions"><button class="btn" id="miso-no-help" ${!helper?"disabled":""}>救援なし</button>
      <button class="btn primary" id="miso-throw" ${!primary?"disabled":""}>投げる</button></div></section>${footer()}`);
    surface.querySelectorAll("[data-kid]").forEach(button=>button.onclick=()=>{
      const {kid,role}=button.dataset;
      if(role==="catch"){primary=kid;if(helper===kid)helper=null;}
      else helper=kid;
      selection();
      surface.querySelector(`[data-role="${role}"][data-kid="${kid}"]`)?.focus({preventScroll:true});
    });
    surface.querySelector("#miso-no-help").onclick=()=>{helper=null;selection();};
    surface.querySelector("#miso-throw").onclick=()=>{
      if(startMisoCatch(game,primary,helper)){cue("miso_throw");flight(false);}
    };
  }

  function stage(id,pose,move=""){
    return `<div class="miso-court" data-motion="${move}">
      ${portrait(id,pose,"miso-standee")}${jar}</div>`;
  }
  function placeJar(court,p,rescue,kind){
    const obj=court.querySelector(".miso-jar");
    if(p<0)return;
    const curve=kind==="curve"?Math.sin(p*10)*7:0;
    const height=kind==="high"?43:kind==="arc"?27:kind==="fast"?11:19;
    const x=rescue?54+30*p:8+87*p;
    const y=rescue?21+62*p:68-Math.sin(p*Math.PI)*height+curve;
    obj.style.left=x+"%";
    obj.style.top=y+"%";
    obj.style.rotate=`${p*145}deg`;
  }
  function flight(rescue){
    const id=rescue?game.helper:game.primary;
    timing=misoTiming(game,id,rescue);
    // A brief reaction beat shows what the first catcher did before the rescue window opens.
    lateStart=rescue?320:0;
    const started=performance.now()+lateStart;
    runStart=started;
    const first=rescue?game.first:null;
    const kind=game.pitch;
    const action=rescue?"救援":"キャッチ";
    paint(`<header><h2>${action}　${name(id)}</h2>${counters()}</header>
      ${stage(first?.id??id,first?"surprised":"normal",first?.move??"")}
      ${first?`<p class="miso-reason">${name(first.id)}：${first.reason}</p>`:""}
      <div class="miso-timing">
        <div class="miso-gauge" role="img" aria-label="${timing.width?"色の帯が成功範囲":"成功範囲はありません"}">
          <div class="miso-window" style="left:${100*timing.low}%;width:${100*timing.width}%"></div><i></i></div>
        <p>${timing.width?(MISO_SKILLS[id].note+"。色の帯で押そう。"):"タイミングが合っても失敗します。救援に備えてください。"}</p>
        <button class="btn primary miso-catch" ${first?"disabled":""}>${action}！</button>
        <small>クリック・タップ・スペース</small>
      </div>`);
    const button=surface.querySelector(".miso-catch");
    let court=surface.querySelector(".miso-court");
    const marker=surface.querySelector(".miso-gauge i");
    let ready=!first;
    const seq=++animationId;
    const hit=event=>{
      if(event?.type==="pointerdown"&&event.button!==0)return;
      if(!ready||animationId!==seq||!surface.isConnected)return;
      animationId++;
      cancelAnimationFrame(frame);
      const now=event?.timeStamp??performance.now();
      const before=game.phase;
      const outcome=pressMiso(game,Math.max(0,now-started));
      if(!outcome)return;
      if(game.phase==="rescue"){cue("miso_bounce");flight(true);}
      else if(game.phase==="dropped"){showDrop();}
      else{
        cue(game.used.length===8?"chapter":before==="rescue"?"success":"select");
        if(game.phase==="done")record=onResult(misoSummary(game));
        review(before==="rescue");
      }
    };
    signal=hit;
    button.onpointerdown=hit;
    button.onclick=e=>{if(e.detail===0)hit(e);};
    if(ready)button.focus({preventScroll:true});
    const animate=now=>{
      if(!surface.isConnected||animationId!==seq)return;
      if(!ready&&now>=started){
        court.outerHTML=stage(id,"normal");
        court=surface.querySelector(".miso-court");
        ready=true;
        button.disabled=false;
        button.focus({preventScroll:true});
      }
      const progress=Math.min(1,(now-started)/timing.duration);
      if(progress>=0){
        marker.style.left=(progress*100)+"%";
        placeJar(court,progress,rescue,kind);
      }
      if(progress>=1)hit();
      else frame=requestAnimationFrame(animate);
    };
    frame=requestAnimationFrame(animate);
  }
  function review(rescued){
    signal=null;
    const result=game.last;
    const ended=game.phase==="done";
    const lapDone=game.used.length===8;
    const text=rescued?game.primary==="volde"?"無理無理無理！！ ……ナイス〜〜！":
      name(game.primary)+"が逃した味噌を、"+name(result.id)+"が床に触れる前に受け取りました。":victory[result.id];
    paint(`<header><h2>${ended?"1周クリア！":rescued?"救援成功！":"キャッチ成功！"}</h2>${counters()}</header>
      ${stage(result.id,"happy","hold")}<p class="miso-status">${text}</p>
      <div class="miso-actions"><button class="btn primary" id="miso-next">${ended?"本編に戻る":lapDone?"次の周へ":"次の投球へ"}</button></div>${footer()}`);
    surface.querySelector("#miso-next").onclick=event=>{
      event.stopPropagation();
      if(ended)onExit();
      else if(nextMisoPitch(game)){primary=null;helper=null;selection();}
    };
  }
  function showDrop(){
    signal=null;
    const result=misoSummary(game);
    record=onResult(result);
    cue("miso_drop");
    paint(`<header><h2>味噌が落ちた！</h2></header>${stage(result.last.id,"surprised",result.last.move+" dropping")}
      <p class="miso-reason">${result.last.reason}</p>`);
    setTimeout(()=>{if(surface.isConnected){cue("obenjo_anger");showResult(result,0,true);}},410);
  }
  function showResult(result,index=0,impact=false){
    const lines=reactions(result);
    const [id,text,pose,se]=lines[index];
    if(se&&impact)cue(se);
    paint(`<header><h2>${result.won?"1周クリア！":"ゲームオーバー"}</h2><p class="miso-title">${result.title}</p></header>
      <div class="miso-court miso-result-art ${impact?"miso-impact":""}">${portrait(id,pose,"miso-standee")}</div>
      <p class="miso-speech"><b>${name(id)}</b>「${text}」</p>
      ${index+1<lines.length?'<button class="btn" id="miso-reaction-next">次の反応</button>':""}
      <dl class="miso-score">
        <div><dt>クリア</dt><dd>${result.cleared}周</dd></div><div><dt>守った回数</dt><dd>${result.guarded}回</dd></div>
        <div><dt>通常キャッチ</dt><dd>${result.catches}回</dd></div><div><dt>救援成功</dt><dd>${result.saves}回</dd></div>
        ${!story?`<div><dt>最高記録</dt><dd>${record?.best?.guarded??result.guarded}回${record?.improved?" 更新":""}</dd></div>`:""}
      </dl>
      ${!result.won?`<p class="miso-reason">最後に落とした園児　${name(result.last.id)}<br>${result.last.reason}
        ${result.helper&&result.first.id!==result.last.id?`<br>最初の担当　${name(result.first.id)}：${result.first.reason}`:""}</p>`:""}
      ${result.badges.length?`<p>特殊称号　${result.badges.join("・")}</p>`:""}
      <div class="miso-actions">${story?'<button class="btn primary" id="miso-exit">本編に戻る</button>':'<button class="btn primary" id="miso-retry">もう一回</button>'}</div>
      ${footer()}`);
    const reaction=surface.querySelector("#miso-reaction-next");
    if(reaction)reaction.onclick=()=>showResult(result,index+1,true);
    const exit=surface.querySelector("#miso-exit");
    if(exit)exit.onclick=event=>{event.stopPropagation();onExit();};
    const retry=surface.querySelector("#miso-retry");
    if(retry)retry.onclick=onRetry;
  }
  surface.onkeydown=e=>{
    if(e.code==="Space"&&signal&&["catch","rescue"].includes(game.phase)){
      e.preventDefault();
      if(!e.repeat)signal(e);
    }
  };
  if(saved)showResult(saved);
  else selection();
}
