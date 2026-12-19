/* ========== 工具：計時器 ========== */
let tLeft=60,tSet=60,tRun=null,actx=null;
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const tDraw=()=>{$('clock').textContent=fmt(tLeft)};
function beep(){try{if(!actx)return;const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(.25,actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+1.2);o.start();o.stop(actx.currentTime+1.2)}catch(e){}}
function tStop(){clearInterval(tRun);tRun=null;$('tGo').textContent='開始'}
$('fTimer').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){tStop();tSet=tLeft=+b.dataset.t;$('clock').classList.remove('end');tDraw()}});
$('tPlus').onclick=()=>{tLeft+=10;tDraw()};
$('tGo').onclick=()=>{try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume?.()}catch(e){}
  if(tRun)return tStop();if(tLeft<=0)tLeft=tSet;$('clock').classList.remove('end');
  tRun=setInterval(()=>{tLeft--;tDraw();if(tLeft<=0){tStop();$('clock').classList.add('end');beep()}},1000);$('tGo').textContent='暫停'};
$('tReset').onclick=()=>{tStop();tLeft=tSet;$('clock').classList.remove('end');tDraw()};

/* ========== 工具：計分 ========== */
const TC=['#e0344a','#2347c7','#0f9d75','#c77a00'];
let SC=store.get('score',{n:2,names:['第 1 組','第 2 組','第 3 組','第 4 組'],pts:[0,0,0,0]});
function sDraw(){$('teamN').value=SC.n;$('teams').innerHTML=Array.from({length:SC.n},(_,k)=>`<div class="team" style="background:${TC[k]}"><input id="tn${k}" value="${esc(SC.names[k])}" aria-label="組名"><div class="n">${SC.pts[k]}</div><div class="row center"><button data-s="${k}" data-d="-1" aria-label="減一分">−1</button><button data-s="${k}" data-d="1" aria-label="加一分">+1</button></div></div>`).join('');store.set('score',SC)}
$('teams').onclick=e=>{const b=e.target.closest('[data-s]');if(b){SC.pts[+b.dataset.s]+=+b.dataset.d;sDraw()}};
$('teams').oninput=e=>{const m=e.target.id.match(/^tn(\d)$/);if(m){SC.names[+m[1]]=e.target.value;store.set('score',SC)}};
$('teamN').onchange=e=>{SC.n=+e.target.value;sDraw()};
$('sReset').onclick=()=>{SC.pts=[0,0,0,0];sDraw()};

/* ========== 工具：抽號碼 ========== */
let used=[];
$('pickNames').value=store.get('names','');
$('pickNames').oninput=e=>{store.set('names',e.target.value);used=[]};
$('pickMax').oninput=()=>{used=[]};
const pPool=()=>{const names=$('pickNames').value.split('\n').map(s=>s.trim()).filter(Boolean);if(names.length)return names;const m=Math.max(2,Math.min(60,+$('pickMax').value||12));return Array.from({length:m},(_,k)=>String(k+1))};
const pLeft=()=>{const p=pPool();$('pickLeft').textContent=$('pickNo').checked?`剩 ${p.filter(x=>!used.includes(x)).length} 位`:''};
$('pickGo').onclick=()=>{const p=pPool();let c=$('pickNo').checked?p.filter(x=>!used.includes(x)):p;if(!c.length){toast('全部抽完了，按「重新開始」');return}
  const res=pick(c);used.push(res);let k=0;const roll=setInterval(()=>{$('pickOut').textContent=pick(p);if(++k>8){clearInterval(roll);$('pickOut').textContent=res;pLeft()}},60)};
$('pickReset').onclick=()=>{used=[];$('pickOut').textContent='?';pLeft()};
$('pickNo').onchange=pLeft;

/* ========== 工具列 ========== */
const FL={timer:'fTimer',score:'fScore',pick:'fPick',snd:'fSnd'};
document.querySelector('.dock').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(!b)return;const f=$(FL[b.dataset.open]);f.classList.toggle('hide');b.classList.toggle('on',!f.classList.contains('hide'));if(b.dataset.open==='score')sDraw();if(b.dataset.open==='pick')pLeft();if(b.dataset.open==='snd')sndInfo()});
$('floats').addEventListener('click',e=>{const b=e.target.closest('[data-close]');if(!b)return;$(FL[b.dataset.close]).classList.add('hide');document.querySelector(`[data-open="${b.dataset.close}"]`).classList.remove('on')});
let fs=store.get('fs',1);const fsSet=()=>{document.documentElement.style.setProperty('--fs',fs);store.set('fs',fs)};fsSet();
$('fsUp').onclick=()=>{fs=Math.min(1.6,+(fs+.1).toFixed(1));fsSet()};$('fsDn').onclick=()=>{fs=Math.max(.7,+(fs-.1).toFixed(1));fsSet()};
$('slow').onclick=e=>{slow=!slow;e.target.classList.toggle('on',slow);e.target.setAttribute('aria-pressed',slow)};
$('full').onclick=()=>{const d=document;if(d.fullscreenElement){d.exitFullscreen?.().catch(()=>{})}else{(d.documentElement.requestFullscreen?.()||Promise.reject()).catch(()=>toast('這個瀏覽器不能全螢幕，請按 F11'))}};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const n=document.querySelector('#stage [id$="Next"]'),p=document.querySelector('#stage [id$="Prev"]');if(e.key==='ArrowRight'&&n){n.click();e.preventDefault()}if(e.key==='ArrowLeft'&&p){p.click();e.preventDefault()}});

