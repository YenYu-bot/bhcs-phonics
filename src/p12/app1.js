/* 自繪圖：沒有合適 emoji 的字 */
const SVG={
fan:'<svg viewBox="0 0 100 100"><path d="M50 88 L14 30 A44 44 0 0 1 86 30 Z" fill="#7cc4ff" stroke="#16224f" stroke-width="4"/><path d="M50 88 L26 26 M50 88 L50 20 M50 88 L74 26" stroke="#16224f" stroke-width="3"/><circle cx="50" cy="86" r="6" fill="#ff4f5e"/></svg>',
gum:'<svg viewBox="0 0 100 100"><rect x="14" y="36" width="72" height="28" rx="6" fill="#ff8fc7" stroke="#16224f" stroke-width="4"/><rect x="40" y="36" width="20" height="28" fill="#fff" stroke="#16224f" stroke-width="3"/><text x="50" y="57" font-size="16" text-anchor="middle" font-family="sans-serif" font-weight="700" fill="#16224f">GUM</text></svg>',
igloo:'<svg viewBox="0 0 100 100"><path d="M8 80 A42 42 0 0 1 92 80 Z" fill="#e8f4ff" stroke="#16224f" stroke-width="4"/><path d="M38 80 V66 A12 12 0 0 1 62 66 V80" fill="#16224f"/><path d="M14 64 H86 M24 48 H76 M38 34 H62 M30 64 V48 M50 64 V48 M70 64 V48 M42 48 V36 M58 48 V36 M20 80 V64 M80 80 V64" stroke="#7aa0c8" stroke-width="2" fill="none"/></svg>',
jam:'<svg viewBox="0 0 100 100"><rect x="26" y="14" width="48" height="14" rx="4" fill="#c2410c" stroke="#16224f" stroke-width="4"/><path d="M24 30 H76 V82 A8 8 0 0 1 68 90 H32 A8 8 0 0 1 24 82 Z" fill="#d1243f" stroke="#16224f" stroke-width="4"/><rect x="32" y="46" width="36" height="24" rx="4" fill="#fff"/><text x="50" y="64" font-size="15" text-anchor="middle" font-family="sans-serif" font-weight="700" fill="#d1243f">JAM</text></svg>',
quilt:'<svg viewBox="0 0 100 100"><rect x="10" y="10" width="80" height="80" rx="6" fill="#fff" stroke="#16224f" stroke-width="4"/><rect x="14" y="14" width="24" height="24" fill="#ff4f5e"/><rect x="62" y="14" width="24" height="24" fill="#ffc934"/><rect x="38" y="38" width="24" height="24" fill="#2347c7"/><rect x="14" y="62" width="24" height="24" fill="#ffc934"/><rect x="62" y="62" width="24" height="24" fill="#0f9d75"/><rect x="38" y="14" width="24" height="24" fill="#7cc4ff"/><rect x="14" y="38" width="24" height="24" fill="#0f9d75"/><rect x="62" y="38" width="24" height="24" fill="#ff8fc7"/><rect x="38" y="62" width="24" height="24" fill="#ff4f5e"/><path d="M38 10 V90 M62 10 V90 M10 38 H90 M10 62 H90" stroke="#16224f" stroke-width="2" stroke-dasharray="4 3"/></svg>',
wig:'<svg viewBox="0 0 100 100"><path d="M18 82 C10 40 30 12 50 12 C70 12 90 40 82 82 C76 70 74 52 70 44 C60 50 40 50 30 44 C26 52 24 70 18 82 Z" fill="#c77a00" stroke="#16224f" stroke-width="4"/><path d="M30 44 C40 30 60 30 70 44" fill="none" stroke="#16224f" stroke-width="3"/><path d="M26 60 C28 66 28 72 26 78 M74 60 C72 66 72 72 74 78" stroke="#16224f" stroke-width="2" fill="none"/></svg>',
zip:'<svg viewBox="0 0 100 100"><rect x="38" y="8" width="24" height="84" rx="4" fill="#dde5f7" stroke="#16224f" stroke-width="3"/><path d="M44 14 H56 M44 22 H56 M44 30 H56 M44 38 H56 M44 46 H56" stroke="#16224f" stroke-width="3"/><path d="M50 52 V90" stroke="#16224f" stroke-width="2"/><rect x="40" y="48" width="20" height="14" rx="3" fill="#ffc934" stroke="#16224f" stroke-width="3"/><rect x="45" y="60" width="10" height="20" rx="4" fill="#ffc934" stroke="#16224f" stroke-width="3"/></svg>'
};
const picHTML=p=>!p?'':p.startsWith('svg:')?`<span class="svgp" role="img">${SVG[p.slice(4)]||''}</span>`:p;

const teach=L=>[...(L.fam||[]).flatMap(f=>f[1])];
const taughtTo=n=>[...new Set(LS.filter(L=>L.b===2&&L.n<=n).flatMap(L=>[...teach(L),...(L.sets||[]).flat()]))];
const lettersTo=n=>[...new Set(LS.filter(L=>L.b===1&&L.n<=n).flatMap(L=>L.letters.split('')))];
const b1Words=ls=>ls.flatMap(l=>B1W[l].map(([w])=>w));
const REVIEW2=taughtTo(15);
const ACTN={letters:'字母卡',cards:'圖卡',confuse:'易混字母',write:'寫字板',match:'連連看',hearL:'聽音找字母',hearP:'聽音找圖',flash:'快閃',blend:'拼讀板',ladder:'換一個字母',listen:'聽音選字',kspell:'c、k、ck',sents:'句子朗讀',sight:'高頻字',dict:'紙筆聽寫',spell:'聽音拼寫',transfer:'新字遷移',test1:'第 1 段過關',test2:'第 2 段過關'};
const SCOPED=['cards','match','hearL','hearP','flash','write','listen','dict'];
const IPA={a:'æ',e:'ɛ',i:'ɪ',o:'ɑ',u:'ʌ',b:'b',c:'k',d:'d',f:'f',g:'g',h:'h',j:'dʒ',k:'k',l:'l',m:'m',n:'n',p:'p',r:'r',s:'s',t:'t',v:'v',w:'w',x:'ks',y:'j',z:'z',ck:'k',ll:'l',ss:'s',ff:'f',zz:'z',qu:'kw'};
const seg=w=>{const o=[];let i=0;w=w.toLowerCase();while(i<w.length){const two=w.slice(i,i+2);if(['ck','ll','ss','ff','zz','qu'].includes(two)){o.push(two);i+=2}else{o.push(w[i]);i++}}return o};

/* ========== 共用 ========== */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
/* 出題牌堆：題庫出完一輪才重複 */
const DECKS={};
function draw(key,pool){
  const src=pool.join('|');let d=DECKS[key];
  if(!d||d.src!==src)d=DECKS[key]={src,q:[],last:null};
  if(!d.q.length){const q=shuf(pool);if(q.length>1&&q[0]===d.last)q.push(q.shift());d.q=q}
  const x=d.q.shift();d.last=x;return x;
}
const left=key=>DECKS[key]?DECKS[key].q.length:0;
/* 一次抽 n 個不重複，並且 keyFn 值不重複（例如同一張圖、同一個中文） */
function drawN(key,pool,n,keyFn=x=>x){const out=[],seen=new Set();let guard=pool.length*3;
  while(out.length<n&&guard-->0){const x=draw(key,pool);const k=keyFn(x);if(!seen.has(k)&&!out.includes(x)){out.push(x);seen.add(k)}}return out}
let toastT;function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.add('hide'),3200)}
const store={get(k,d){try{const v=localStorage.getItem('bhp12-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('bhp12-'+k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem('bhp12-'+k)}catch(e){}}};

/* 語音：電腦內建英文語音優先，沒有就用 Claude 語音 */
let slow=false,voice=null,tts=null;
function pickVoice(){if(!('speechSynthesis' in window))return;const vs=speechSynthesis.getVoices();voice=vs.find(v=>/en[-_]US/i.test(v.lang)&&/Samantha|Google US|Aria|Jenny|Ava|Allison/i.test(v.name))||vs.find(v=>/en[-_]US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
window.claude?.use?.('tts').then(t=>{tts=t}).catch(()=>{});
function say(text){
  const t0=String(text).trim();if(/^(the|a)$/i.test(t0))text=t0+' cat';
  if(voice){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=slow?.6:.85;speechSynthesis.speak(u);return}catch(e){}}
  if(tts){tts.speak(text,{language:'en',rate:slow?.7:.9}).catch(e=>{if(e?.code!=='viewer_stopped')toast('語音暫時無法播放，請老師唸')});return}
  toast('這台電腦沒有英文語音，請老師唸');
}
const sayW=w=>say(String(w).replace('-',' '));

/* ========== 老師錄音（字母音） ========== */
let mr=null;
const recKey=l=>'rec-'+l;
function recFail(){toast('這裡不能用麥克風，會繼續播預設音。想用自己的聲音，可以先用手機錄好，按「匯入錄音」放進來。')}
function saveBlob(l,blob,done){const fr=new FileReader();fr.onload=()=>{const v=fr.result;if(v.length>600000){toast('錄音檔太大，請錄 3 秒以內');return}
  if(store.set(recKey(l),v)){toast(`已存好 ${l} 的字母音`);done&&done()}else toast('瀏覽器空間不足，存不下這段錄音')};fr.readAsDataURL(blob)}
async function recToggle(l,btn,done){
  if(mr&&mr.state==='recording'){mr.stop();return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){recFail();return}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){recFail();return}
  const chunks=[];mr=new MediaRecorder(stream);mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const type=mr.mimeType||'audio/webm';mr=null;btn.textContent='錄字母音';btn.classList.remove('rec');saveBlob(l,new Blob(chunks,{type}),done)};
  mr.start();btn.textContent='停止（最多 4 秒）';btn.classList.add('rec');
  setTimeout(()=>{if(mr&&mr.state==='recording')mr.stop()},4000);
}
function playSrc(v){try{new Audio(v).play().catch(()=>toast('這段聲音無法播放'))}catch(e){toast('這段聲音無法播放')}}
function playRec(l,def){const v=def?null:store.get(recKey(l),null),s=sfxOf(l);if(v){playSrc(v);return true}if(s){playSrc(s);return true}toast(`還沒有 ${l} 的錄音，請老師示範 /${SND[l]}/`);return false}

/* ========== 狀態 ========== */
let S={n:store.get('n',1),a:null,scope:'this'};
const curL=()=>LS[S.n-1];
function setLesson(n){S.n=n;S.a=LS[n-1].acts[0];store.set('n',n);render()}
function snap(){window.claude?.hot?.snapshot?.(()=>({n:S.n,a:S.a,scope:S.scope}))}
/* 範圍：本堂 / 已學全部 */
const allScope=L=>S.scope==='all'||L.n===8||L.n===16;
function curLetters(L){return allScope(L)?lettersTo(Math.min(L.n,8)):L.letters.split('')}
function curWords(L){
  if(L.b===1)return b1Words(curLetters(L));
  if(L.n===16)return REVIEW2;
  return allScope(L)?taughtTo(L.n):[...teach(L),...(L.sets||[]).flat().filter(w=>!teach(L).includes(w))];
}

function render(){
  const L=curL();if(!L.acts.includes(S.a))S.a=L.acts[0];
  {const mine=new Set(LS.map(x=>x.n)),pg=b=>b<=2?'lessons-01-16.html':'lessons-17-40.html';
   $('lessons').innerHTML=`<a class="home" href="index.html">首頁</a>`+[1,2,3,4,5].map(b=>`<div class="blk"><span>第 ${b} 段</span>${ALL40.filter(x=>x.b===b).map(x=>mine.has(x.n)?`<button class="${x.n===S.n?'on':''}" data-n="${x.n}" aria-current="${x.n===S.n}">${x.n}<small>${esc(x.t)}</small></button>`:`<a class="ext" href="${pg(b)}#n=${x.n}">${x.n}<small>${esc(x.t)}</small></a>`).join('')}</div>`).join('');
   const on=$('lessons').querySelector('.on');if(on&&!render._sc){render._sc=1;$('lessons').scrollLeft=Math.max(0,on.offsetLeft-80)}
   try{if(location.hash!=='#n='+S.n)history.replaceState(null,'','#n='+S.n)}catch(e){}}
  $('wt').textContent=`第 ${L.n} 堂　${L.t}`;
  $('wsky').textContent=L.b===1?'第 1 段：26 個字母的大小寫與常見發音':'第 2 段：短母音與 CVC';
  $('acts').innerHTML=L.acts.map(a=>`<button role="tab" aria-selected="${a===S.a}" class="${a===S.a?'on':''}" data-a="${a}">${ACTN[a]}</button>`).join('');
  const canScope=SCOPED.includes(S.a)&&L.n!==8&&L.n!==16&&L.n!==1&&L.n!==9;
  $('scope').classList.toggle('hide',!canScope);
  $('scope').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.sc===S.scope));
  const F=L.b===1?FLOW1:FLOW2;
  $('notesBody').innerHTML=`<h4>目標</h4><ul><li>${esc(L.goal)}</li></ul><h4>怎麼教</h4><ul>${L.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h4>常見錯誤</h4><ul>${L.err.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <h4>90 分鐘流程（對應本頁活動）</h4><ul>${(L.n===8||L.n===16?[['複習','45 分','快閃、連連看、聽音找圖'],['過關測驗','45 分','過關分頁，一對一和全班一起做']]:F).map(r=>`<li>${esc(r[0])}　${esc(r[1])}：${esc(r[2])}</li>`).join('')}</ul>`;
  const st=$('stage');st.innerHTML='';st.onclick=null;
  ({letters:actLetters,cards:actCards,confuse:actConfuse,write:actWrite,match:actMatch,hearL:actHearL,hearP:actHearP,flash:actFlash,blend:actBlend,ladder:actLadder,listen:actListen,kspell:actK,sents:actSents,sight:actSight,dict:actDict,spell:actSpell,transfer:actTransfer,test1:actTest1,test2:actTest2})[S.a](st,L);
  snap();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.n){window.speechSynthesis?.cancel?.();setLesson(+b.dataset.n)}
  else if(b.dataset.a){window.speechSynthesis?.cancel?.();S.a=b.dataset.a;render()}
  else if(b.dataset.sc){S.scope=b.dataset.sc;render()}
  else if(b.dataset.say){say(b.dataset.say)}
});
const plzIPA=(w,g,i,n)=>i===n-1&&g==='s'&&PLZ.includes(w)?'z':IPA[g]||'';
const tilesHTML=(w,opt={})=>{const sg=seg(w);return `<div class="tiles ${opt.joined?'joined':''}">${sg.map((g,i)=>`<div class="tile ${'aeiou'.includes(g)?'v':''} ${opt.chg===i?'chg':''}"><b>${esc(g)}</b><i>${opt.ipa?'/'+esc(plzIPA(w,g,i,sg.length))+'/':''}</i></div>`).join('')}</div>`};
const scoreBar=(id,extra='')=>`<div class="score"><span class="g">答對 <span id="${id}Ok">0</span></span><span>題數 <span id="${id}Tot">0</span></span>${extra}</div>`;
