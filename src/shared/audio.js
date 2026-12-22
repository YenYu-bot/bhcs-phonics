/* ========== 聲音：上課前測試、播放失敗時的備援、老師朗讀 ==========
   兩個教學頁共用。設定存在 bhp- 開頭的 localStorage，兩頁一起生效。 */
const gstore={get(k,d){try{const v=localStorage.getItem('bhp-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('bhp-'+k,JSON.stringify(v));return true}catch(e){return false}}};
/* AUD.read：auto＝電腦播英文語音；teacher＝老師朗讀（題目不播，由老師唸） */
const AUD={read:gstore.get('read','auto'),replay:null,said:null,prompt:null,stage:0};
/* UI.mode：class＝上課投影；self＝學生練習 */
const UI={mode:gstore.get('mode','class')};
const isSelf=()=>UI.mode==='self';

let slow=false,voice=null,tts=null;
function pickVoice(){if(!('speechSynthesis' in window))return;const vs=speechSynthesis.getVoices();voice=vs.find(v=>/en[-_]US/i.test(v.lang)&&/Samantha|Google US|Aria|Jenny|Ava|Allison/i.test(v.name))||vs.find(v=>/en[-_]US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null;sndInfo()}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
window.claude?.use?.('tts').then(t=>{tts=t;sndInfo()}).catch(()=>{});
const hasVoice=()=>!!(voice||tts);

/* 只有呼叫者能把聲音結果用於題目；試音沒有題目回呼。 */
function speakText(text, {ok=()=>{}, fail=()=>{}, complete=false}={}){
  let settled=false,timer;
  const finish=(reason)=>{if(settled)return;settled=true;clearTimeout(timer);reason?fail(reason):ok()};
  if(voice){try{
    let started=false;const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=slow?.6:.85;
    speechSynthesis.cancel();
    u.onstart=()=>{if(settled)return;started=true;if(!complete)return finish();clearTimeout(timer);timer=setTimeout(()=>finish('say'),15000)};
    u.onend=()=>finish(started?undefined:'say');
    u.onerror=e=>finish((e?.error==='interrupted'||e?.error==='canceled')?'cancelled':'say');
    timer=setTimeout(()=>finish('say'),2500);
    speechSynthesis.speak(u);return;
  }catch(e){clearTimeout(timer)}}
  if(tts){try{timer=setTimeout(()=>finish('say'),15000);
    Promise.resolve(tts.speak(text,{language:'en',rate:slow?.7:.9})).then(()=>finish(),e=>finish(e?.code==='viewer_stopped'?'cancelled':'say'));return;
  }catch(e){clearTimeout(timer);finish('say');return}}
  finish('novoice');
}
function say(text){
  text=String(text);const t0=text.trim();if(/^(the|a)$/i.test(t0))text=t0+' cat';
  AUD.replay=()=>say(text);
  const me={};AUD.said=me;
  if(AUD.read==='teacher'){readBox(text);return}
  readBox(null);
  speakText(text,{ok:()=>{if(AUD.said===me)sndOk()},fail:kind=>{if(AUD.said===me&&kind!=='cancelled')sndFail(kind)}});
}

/* 聽音選字只接受本次題目播完，或投影時明確切成老師朗讀。 */
function listenPrompt(text, opts, status){
  const prompt={allowed:false,replay};
  AUD.prompt=prompt;AUD.said=null;AUD.replay=replay;
  function replay(){
    if(AUD.prompt!==prompt||!opts.isConnected)return;
    const attempt={};prompt.attempt=attempt;
    const current=()=>AUD.prompt===prompt&&prompt.attempt===attempt&&opts.isConnected;
    function enable(message){
      if(!current())return;
      prompt.allowed=true;opts.querySelectorAll('button').forEach(b=>b.disabled=false);
      status.textContent=message;sndOk(prompt);
    }
    prompt.allowed=false;opts.querySelectorAll('button').forEach(b=>b.disabled=true);
    sndOk(prompt);readBox(null);
    if(!isSelf()&&AUD.read==='teacher'){readBox(text);enable('請老師唸題，聽完再作答。');return}
    status.textContent='正在播放題目，請聽完再作答。';
    speakText(text,{complete:true,ok:()=>enable('現在可以作答。'),fail:kind=>{
      if(!current())return;
      status.textContent='題目還沒播完，請重播或換一題。';
      sndFail(kind==='cancelled'?'say':kind,prompt);
    }});
  }
  replay();
  return prompt;
}
const sayW=w=>say(String(w).replace('-',' '));

/* 播一段音檔（預設音或老師錄音） */
let curAudio=null;
function playSrc(v,then,inner,demo=false){
  if(!inner&&!demo)AUD.replay=()=>playSrc(v,then);
  try{const stage=AUD.stage;curAudio?.pause?.();const a=new Audio(v);curAudio=a;if(then)a.onended=then;const p=a.play();
    if(p&&p.then)p.then(()=>{if(!demo&&curAudio===a&&AUD.stage===stage)sndOk()},()=>{if(!demo&&curAudio===a&&AUD.stage===stage)sndFail('clip')})}catch(e){if(!demo)sndFail('clip')}
}

/* ---------- 失敗時 ---------- */
const stageEl=()=>document.getElementById('stage');
function sndReset(){const st=stageEl();if(st)st.classList.remove('nosnd');AUD.said=null;AUD.prompt=null;AUD.replay=null;AUD.stage++}
function sndOk(prompt){if(AUD.prompt&&AUD.prompt!==prompt)return;const st=stageEl();if(st&&st.classList.contains('nosnd')){st.classList.remove('nosnd');document.getElementById('sndBar')?.remove()}}
function sndFail(kind,prompt){
  if(AUD.prompt&&AUD.prompt!==prompt)return;
  /* 上課投影：整台電腦沒有英文語音，就直接改成老師朗讀 */
  if(!prompt&&kind==='novoice'&&!isSelf()&&AUD.read!=='teacher'){setRead('teacher');toast('這台電腦沒有英文語音，已改成「老師朗讀」，請老師唸題目');AUD.replay&&AUD.replay();return}
  const st=stageEl();if(!st)return;st.classList.add('nosnd');
  let bar=document.getElementById('sndBar');if(!bar){bar=document.createElement('div');bar.id='sndBar';bar.className='sndbar';bar.setAttribute('role','alert');st.prepend(bar)}
  const skip=nextBtn();
  bar.innerHTML=`<b>${kind==='clip'?'聲音沒有播出來':'英文語音沒有播出來'}</b><span>${isSelf()?'這一題先不要作答，不會算錯。可以重播，或換一題。':'這一題先不作答，不會算錯。重播、換一題，或改成老師朗讀。'}</span>
    <span class="row"><button class="pri" id="sbAgain">重播</button>${skip?'<button id="sbSkip">換一題</button>':''}${!isSelf()&&kind!=='clip'?'<button id="sbRead">改成老師朗讀</button>':''}<button id="sbTest">測試聲音</button></span>`;
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
    if(b.id==='sbAgain'){(prompt?.replay||AUD.replay)?.()}
    else if(b.id==='sbSkip'){if(!prompt)sndOk();bar.remove();nextBtn()?.click()}
    else if(b.id==='sbRead'){setRead('teacher');if(!prompt){sndOk();bar.remove();AUD.replay?.()}}
    else if(b.id==='sbTest'){openSnd()}};
}
const nextBtn=()=>[...document.querySelectorAll('#stage [id$="Next"]')].find(b=>!b.closest('#sndBar'))||null;

/* ---------- 老師朗讀 ---------- */
function readBox(text){const st=stageEl();if(!st)return;let box=document.getElementById('readBox');
  if(text==null){box?.remove();return}
  if(isSelf()){sndFail('say');return}
  if(!box){box=document.createElement('div');box.id='readBox';box.className='readbox';st.prepend(box)}
  box.innerHTML=`<b>老師朗讀</b><span>請老師唸這一題，學生聽完再作答。</span><button id="rbShow" aria-expanded="false">看要唸的字</button><span class="en rbw hide" id="rbW">${esc(text)}</span>`;
  box.onclick=e=>{const b=e.target.closest('#rbShow');if(!b)return;e.stopPropagation();const w=document.getElementById('rbW');const open=w.classList.toggle('hide');b.textContent=open?'看要唸的字':'收起';b.setAttribute('aria-expanded',String(!open))}}
function setRead(m){const changed=AUD.read!==m;AUD.read=m;gstore.set('read',m);if(m!=='teacher')readBox(null);sndInfo();
  const b=document.querySelector('[data-open="snd"]');if(b)b.textContent=m==='teacher'?'聲音：老師朗讀':'測試聲音';if(changed&&!isSelf())AUD.prompt?.replay()}

/* ---------- 測試聲音面板 ---------- */
function sndInfo(){const e=document.getElementById('sndInfo');if(!e)return;
  e.innerHTML=`電腦英文語音：${voice?esc(voice.name+'（'+voice.lang+'）'):tts?'可用':'<b class="fail">沒有</b>'}　｜　預設音檔：${typeof SFXD==='object'&&Object.keys(SFXD).length?'已內建':'沒有'}　｜　現在：<b>${AUD.read==='teacher'?'老師朗讀':'電腦播放'}</b>`;
  document.querySelectorAll('#fSnd [name="sndRead"]').forEach(r=>r.checked=r.value===AUD.read)}
function openSnd(){const f=document.getElementById('fSnd');if(!f)return;f.classList.remove('hide');document.querySelector('[data-open="snd"]')?.classList.add('on');sndInfo()}
function sndChecked(){try{sessionStorage.setItem('bhp-sndchk','1')}catch(e){}document.getElementById('sndTip')?.remove()}
(function(){const f=document.getElementById('fSnd');if(!f)return;
  f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='sndT1'){speakText('cat');document.getElementById('sndR1').textContent=hasVoice()?'有聲音嗎？':'這台電腦沒有英文語音'}
    else if(b.id==='sndT2'){const s=typeof sfxOf==='function'&&(sfxOf('a')||sfxOf('ai'));if(s){playSrc(s,null,0,true);document.getElementById('sndR2').textContent='有聲音嗎？'}else document.getElementById('sndR2').textContent='這一頁沒有預設音'}
    else if(b.id==='sndYes'){setRead('auto');sndChecked();toast('好，題目由電腦播放');}
    else if(b.id==='sndNo'){setRead('teacher');sndChecked();toast('已改成老師朗讀：題目不播放，畫面會提示老師唸')}
    else if(b.id==='sndClip'){sndChecked();toast('單獨的音請老師示範，或在聲音卡、字母卡錄老師自己的聲音')}});
  f.addEventListener('change',e=>{if(e.target.name==='sndRead')setRead(e.target.value)});
  setRead(AUD.read);
  let done=false;try{done=sessionStorage.getItem('bhp-sndchk')==='1'}catch(e){}
  const w=document.querySelector('.wrap');
  if(!done&&w&&!isSelf()){const t=document.createElement('div');t.id='sndTip';t.className='sndtip';t.innerHTML='<span>上課前先測試聲音，確認教室喇叭聽得到英文語音和預設音。</span><button class="pri" id="tipGo">測試聲音</button><button id="tipX">今天不用</button>';
    w.prepend(t);t.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.id==='tipGo')openSnd();else sndChecked()}}
})();
