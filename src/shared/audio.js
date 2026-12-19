/* ========== 聲音：上課前測試、播放失敗時的備援、老師朗讀 ==========
   兩個教學頁共用。設定存在 bhp- 開頭的 localStorage，兩頁一起生效。 */
const gstore={get(k,d){try{const v=localStorage.getItem('bhp-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('bhp-'+k,JSON.stringify(v));return true}catch(e){return false}}};
/* AUD.read：auto＝電腦播英文語音；teacher＝老師朗讀（題目不播，由老師唸） */
const AUD={read:gstore.get('read','auto'),replay:null,t:null,said:null};
/* UI.mode：class＝上課投影；self＝學生練習 */
const UI={mode:gstore.get('mode','class')};
const isSelf=()=>UI.mode==='self';

let slow=false,voice=null,tts=null;
function pickVoice(){if(!('speechSynthesis' in window))return;const vs=speechSynthesis.getVoices();voice=vs.find(v=>/en[-_]US/i.test(v.lang)&&/Samantha|Google US|Aria|Jenny|Ava|Allison/i.test(v.name))||vs.find(v=>/en[-_]US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null;sndInfo()}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
window.claude?.use?.('tts').then(t=>{tts=t;sndInfo()}).catch(()=>{});
const hasVoice=()=>!!(voice||tts);

/* 唸一個字或一句話。播不出來時，學生練習會鎖住選項，上課投影會提示老師朗讀。 */
function say(text){
  text=String(text);const t0=text.trim();if(/^(the|a)$/i.test(t0))text=t0+' cat';
  AUD.replay=()=>say(text);
  if(AUD.read==='teacher'){readBox(text);return}
  readBox(null);
  if(voice){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=slow?.6:.85;
    let ok=false;const me={};AUD.said=me;
    u.onstart=()=>{ok=true;if(AUD.said===me)sndOk()};
    u.onerror=e=>{const er=(e&&e.error)||'';if(!ok&&AUD.said===me&&!/interrupted|canceled/.test(er))sndFail('say')};
    speechSynthesis.speak(u);clearTimeout(AUD.t);
    AUD.t=setTimeout(()=>{if(!ok&&AUD.said===me&&!speechSynthesis.speaking)sndFail('say')},2500);return}catch(e){}}
  if(tts){tts.speak(text,{language:'en',rate:slow?.7:.9}).then(()=>sndOk(),e=>{if(e?.code!=='viewer_stopped')sndFail('say')});return}
  sndFail('novoice');
}
const sayW=w=>say(String(w).replace('-',' '));

/* 播一段音檔（預設音或老師錄音） */
let curAudio=null;
function playSrc(v,then,inner){
  if(!inner)AUD.replay=()=>playSrc(v,then);
  try{curAudio?.pause?.();const a=new Audio(v);curAudio=a;if(then)a.onended=then;const p=a.play();
    if(p&&p.then)p.then(()=>sndOk(),()=>sndFail('clip'))}catch(e){sndFail('clip')}
}

/* ---------- 失敗時 ---------- */
const stageEl=()=>document.getElementById('stage');
function sndReset(){const st=stageEl();if(st)st.classList.remove('nosnd');clearTimeout(AUD.t);AUD.said=null}
function sndOk(){const st=stageEl();if(st&&st.classList.contains('nosnd')){st.classList.remove('nosnd');document.getElementById('sndBar')?.remove()}}
function sndFail(kind){
  /* 上課投影：整台電腦沒有英文語音，就直接改成老師朗讀 */
  if(kind==='novoice'&&!isSelf()&&AUD.read!=='teacher'){setRead('teacher');toast('這台電腦沒有英文語音，已改成「老師朗讀」，請老師唸題目');AUD.replay&&AUD.replay();return}
  const st=stageEl();if(!st)return;st.classList.add('nosnd');
  let bar=document.getElementById('sndBar');if(!bar){bar=document.createElement('div');bar.id='sndBar';bar.className='sndbar';bar.setAttribute('role','alert');st.prepend(bar)}
  const skip=nextBtn();
  bar.innerHTML=`<b>${kind==='clip'?'聲音沒有播出來':'英文語音沒有播出來'}</b><span>${isSelf()?'這一題先不要作答，不會算錯。可以重播，或換一題。':'這一題先不作答，不會算錯。重播、換一題，或改成老師朗讀。'}</span>
    <span class="row"><button class="pri" id="sbAgain">重播</button>${skip?'<button id="sbSkip">換一題</button>':''}${!isSelf()&&kind!=='clip'?'<button id="sbRead">改成老師朗讀</button>':''}<button id="sbTest">測試聲音</button></span>`;
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
    if(b.id==='sbAgain'){AUD.replay&&AUD.replay()}
    else if(b.id==='sbSkip'){sndOk();bar.remove();nextBtn()?.click()}
    else if(b.id==='sbRead'){setRead('teacher');sndOk();bar.remove();AUD.replay&&AUD.replay()}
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
function setRead(m){AUD.read=m;gstore.set('read',m);if(m!=='teacher')readBox(null);sndInfo();
  const b=document.querySelector('[data-open="snd"]');if(b)b.textContent=m==='teacher'?'聲音：老師朗讀':'測試聲音'}

/* ---------- 測試聲音面板 ---------- */
function sndInfo(){const e=document.getElementById('sndInfo');if(!e)return;
  e.innerHTML=`電腦英文語音：${voice?esc(voice.name+'（'+voice.lang+'）'):tts?'可用':'<b class="fail">沒有</b>'}　｜　預設音檔：${typeof SFXD==='object'&&Object.keys(SFXD).length?'已內建':'沒有'}　｜　現在：<b>${AUD.read==='teacher'?'老師朗讀':'電腦播放'}</b>`;
  document.querySelectorAll('#fSnd [name="sndRead"]').forEach(r=>r.checked=r.value===AUD.read)}
function openSnd(){const f=document.getElementById('fSnd');if(!f)return;f.classList.remove('hide');document.querySelector('[data-open="snd"]')?.classList.add('on');sndInfo()}
function sndChecked(){try{sessionStorage.setItem('bhp-sndchk','1')}catch(e){}document.getElementById('sndTip')?.remove()}
(function(){const f=document.getElementById('fSnd');if(!f)return;
  f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='sndT1'){const keep=AUD.read;AUD.read='auto';say('cat');AUD.read=keep;document.getElementById('sndR1').textContent=hasVoice()?'有聲音嗎？':'這台電腦沒有英文語音'}
    else if(b.id==='sndT2'){const s=typeof sfxOf==='function'&&(sfxOf('a')||sfxOf('ai'));if(s){playSrc(s);document.getElementById('sndR2').textContent='有聲音嗎？'}else document.getElementById('sndR2').textContent='這一頁沒有預設音'}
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
