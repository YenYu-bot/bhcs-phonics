/* 第 3～5 段（第 17～40 堂）*/
const SVG={};
const picHTML=p=>!p?'':p.startsWith('svg:')?`<span class="svgp" role="img">${SVG[p.slice(4)]||''}</span>`:p;
const LS=LS3;const LBY={};LS.forEach(L=>LBY[L.n]=L);
const teach=L=>(L.fam||[]).flatMap(f=>f[1]);
const taughtTo=n=>[...new Set(LS.filter(L=>L.n<=n).flatMap(teach))];
const reviewWords=L=>[...new Set(L.review.flatMap(n=>teach(LBY[n])))];
const ALLW=taughtTo(40);
const sp=w=>SPLIT[w]||w;              /* 有音節線的寫法 */
const spDot=w=>sp(w).replace(/\|/g,'·');
const sightOf=L=>L.sight&&L.sight.length?L.sight:Object.keys(SIGHTN).filter(s=>SIGHTN[s]<=L.n&&s!=='i');
const isSight=(w,n)=>{const k=w.toLowerCase();return SIGHTN[k]!=null&&SIGHTN[k]<=n};
const ACTN={sounds:'聲音卡',cards:'圖卡',blend:'拼讀板',ladder:'換字',write:'寫字板',match:'連連看',listen:'聽音選字',spell:'聽音拼寫',hearP:'聽音找圖',flash:'快閃',sort:'分類',syll:'拆音節',sight:'高頻字',sents:'句子朗讀',dict:'紙筆聽寫',transfer:'新字遷移',test3:'第 3 段過關',test4:'第 4 段過關',test5:'期末過關'};
const SCOPED=['cards','match','hearP','flash','write','listen','dict','spell','syll'];
const BT={3:'第 3 段：長母音、字尾 e、母音組合、開音節',4:'第 4 段：子音組合、二合字母、字尾整塊、r 控制、VC|V',5:'第 5 段：多音節長字、字尾、總複習'};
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
const store={get(k,d){try{const v=localStorage.getItem('bhp35-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('bhp35-'+k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem('bhp35-'+k)}catch(e){}}};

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

/* ========== 老師錄音（聲音卡） ========== */
let mr=null;
const recKey=id=>'rec-'+id;
function recFail(){toast('這裡不能用麥克風，會繼續播預設音。想用自己的聲音，可以先用手機錄好，按「匯入錄音」放進來。')}
function saveBlob(id,label,blob,done){const fr=new FileReader();fr.onload=()=>{const v=fr.result;if(v.length>600000){toast('錄音檔太大，請錄 3 秒以內');return}
  if(store.set(recKey(id),v)){toast(`已存好 ${label} 的錄音`);done&&done()}else toast('瀏覽器空間不足，存不下這段錄音')};fr.readAsDataURL(blob)}
async function recToggle(id,label,btn,done){
  if(mr&&mr.state==='recording'){mr.stop();return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){recFail();return}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){recFail();return}
  const chunks=[];mr=new MediaRecorder(stream);mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const type=mr.mimeType||'audio/webm';mr=null;btn.textContent='錄音';btn.classList.remove('rec');saveBlob(id,label,new Blob(chunks,{type}),done)};
  mr.start();btn.textContent='停止（最多 4 秒）';btn.classList.add('rec');
  setTimeout(()=>{if(mr&&mr.state==='recording')mr.stop()},4000);
}
let curAudio=null;
function playSrc(v,then){try{curAudio?.pause?.();const a=new Audio(v);curAudio=a;if(then)a.onended=then;a.play().catch(()=>toast('這段聲音無法播放'))}catch(e){toast('這段聲音無法播放')}}
function playClips(list){const L=list.map(sfxOf).filter(Boolean);if(!L.length)return false;let i=0;const go=()=>{if(i<L.length)playSrc(L[i++],go)};go();return true}
/* 播一個聲音：老師錄音優先，否則播預設音 */
function playSound(id,def){const x=SOUNDS[id];const v=def?null:store.get(recKey(id),null);if(v){playSrc(v);return true}
  if(x&&x.clips.length&&playClips(x.clips))return true;toast(`這個音請老師示範 /${x?x.ipa:''}/`);return false}
/* ========== 狀態 ========== */
let S={n:Math.max(17,Math.min(40,store.get('n',17))),a:null,scope:'this'};
const curL=()=>LBY[S.n];
function setLesson(n){S.n=n;S.a=LBY[n].acts[0];store.set('n',n);render()}
function snap(){window.claude?.hot?.snapshot?.(()=>({n:S.n,a:S.a,scope:S.scope}))}
const noTeach=L=>teach(L).length===0;
const allScope=L=>S.scope==='all'||noTeach(L);
function curWords(L){
  if(noTeach(L))return L.n===40?ALLW:reviewWords(L);
  if(S.scope==='all')return taughtTo(L.n);
  const t=teach(L);return [...t,...(L.sets||[]).flat().filter(w=>!t.includes(w)&&ZH[w])];
}
function flowOf(L){
  if(L.n===24)return [['高頻字','15 分','高頻字、快閃'],['複習遊戲','30 分','圖卡、連連看、聽音選字、聽音拼寫'],['句子與聽寫','15 分','句子朗讀、紙筆聽寫'],['過關測驗','30 分','第 3 段過關分頁']];
  if(L.n===38)return [['快閃','10 分','快閃'],['圖卡與意思','15 分','圖卡、連連看'],['聽辨','20 分','聽音選字、聽音找圖'],['聽音拼寫','25 分','聽音拼寫三種模式'],['句子與聽寫','20 分','句子朗讀、紙筆聽寫']];
  if(L.n===39)return [['快閃','10 分','快閃'],['拆音節','20 分','拆音節'],['聽辨','15 分','連連看、聽音選字'],['長字聽寫','30 分','聽音拼寫，再用紙筆聽寫'],['新字遷移','15 分','句子朗讀、新字遷移']];
  if(L.n===40)return [['暖身','15 分','快閃、拆音節'],['期末過關','75 分','期末過關分頁，一對一和全班一起做']];
  const h=a=>L.acts.includes(a);
  const third=h('ladder')?['換字','10 分','換字']:h('syll')?['拆音節','10 分','拆音節']:['分類','10 分','分類'];
  const r=[['快閃複習','5 分','快閃（範圍選「已學全部」）'],['新的音',h('sounds')?'10 分':'10 分',h('sounds')?'聲音卡、拼讀板':'拼讀板'],['圖卡與中文意思','10 分','圖卡'],third,
   ['遊戲','15 分',['連連看',h('hearP')?'聽音找圖':'','聽音選字',h('sort')&&third[0]!=='分類'?'分類':'',h('syll')&&third[0]!=='拆音節'?'拆音節':''].filter(Boolean).join('、')],
   ['書寫練習','10 分','寫字板'],['聽音拼寫與聽寫','15 分','聽音拼寫，再用紙筆聽寫'],['句子與新字遷移','15 分',(h('sight')?'高頻字、':'')+'句子朗讀'+(h('transfer')?'、新字遷移':'')+'，回家用 VocabMaster 複習']];
  if(h('test4'))r.splice(4,4,['書寫與聽寫','15 分','寫字板、聽音拼寫'],['第 4 段過關','30 分','第 4 段過關分頁']);
  return r;
}
function render(){
  const L=curL();if(!L.acts.includes(S.a))S.a=L.acts[0];
  {const mine=new Set(LS.map(x=>x.n)),pg=b=>b<=2?'lessons-01-16.html':'lessons-17-40.html';
   $('lessons').innerHTML=`<a class="home" href="index.html">首頁</a>`+[1,2,3,4,5].map(b=>`<div class="blk"><span>第 ${b} 段</span>${ALL40.filter(x=>x.b===b).map(x=>mine.has(x.n)?`<button class="${x.n===S.n?'on':''}" data-n="${x.n}" aria-current="${x.n===S.n}">${x.n}<small>${esc(x.t)}</small></button>`:`<a class="ext" href="${pg(b)}#n=${x.n}">${x.n}<small>${esc(x.t)}</small></a>`).join('')}</div>`).join('');
   const on=$('lessons').querySelector('.on');if(on&&!render._sc){render._sc=1;$('lessons').scrollLeft=Math.max(0,on.offsetLeft-80)}
   try{if(location.hash!=='#n='+S.n)history.replaceState(null,'','#n='+S.n)}catch(e){}}
  $('wt').textContent=`第 ${L.n} 堂　${L.t}`;
  $('wsky').textContent=BT[L.b];
  $('acts').innerHTML=L.acts.map(a=>`<button role="tab" aria-selected="${a===S.a}" class="${a===S.a?'on':''}" data-a="${a}">${ACTN[a]}</button>`).join('');
  const canScope=SCOPED.includes(S.a)&&!noTeach(L)&&L.n!==17;
  $('scope').classList.toggle('hide',!canScope);
  $('scope').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.sc===S.scope));
  $('notesBody').innerHTML=`<h4>目標</h4><ul><li>${esc(L.goal)}</li></ul>${L.how.length?`<h4>怎麼教</h4><ul>${L.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${L.err.length?`<h4>常見錯誤</h4><ul>${L.err.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  <h4>90 分鐘流程（對應本頁活動）</h4><ul>${flowOf(L).map(r=>`<li>${esc(r[0])}　${esc(r[1])}：${esc(r[2])}</li>`).join('')}</ul>`;
  const st=$('stage');st.innerHTML='';st.onclick=null;
  ({sounds:actSounds,cards:actCards,blend:actBlend,ladder:actLadder,write:actWrite,match:actMatch,listen:actListen,spell:actSpell,hearP:actHearP,flash:actFlash,sort:actSort,syll:actSyll,sight:actSight,sents:actSents,dict:actDict,transfer:actTransfer,test3:actTest3,test4:actTest4,test5:actTest5})[S.a](st,L);
  snap();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.n){window.speechSynthesis?.cancel?.();setLesson(+b.dataset.n)}
  else if(b.dataset.a){window.speechSynthesis?.cancel?.();S.a=b.dataset.a;render()}
  else if(b.dataset.sc){S.scope=b.dataset.sc;render()}
  else if(b.dataset.say){say(b.dataset.say)}
});
/* 字母格：依美式發音對齊的拼法單位 */
const KCLS={c:'',v:'v',vl:'vl',r:'r',x:'x',sfx:'sfx',w:'w',b:'sep'};
function tileUnits(w){const s=SEG3[w];if(s)return s;return [...w].map(ch=>[ch,'',/[aeiou]/.test(ch)?'v':'c',ch])}
const tilesHTML=(w,opt={})=>{const u=tileUnits(w);let ti=-1;const chg=opt.chg||[];
  return `<div class="tiles ${opt.joined?'joined':''}">${u.map(x=>{if(x[2]==='b')return `<div class="tile sep" aria-hidden="true"><b>·</b><i></i></div>`;ti++;
    const lk=x[3]==='e_'?' lk':'';const sil=x[2]==='x';
    return `<div class="tile ${KCLS[x[2]]||''}${lk} ${chg.includes(ti)?'chg':''} ${opt.hl&&opt.hl.includes(ti)?'hl':''}"><b>${esc(x[0])}</b><i>${opt.ipa?(sil?'不發音':'/'+esc(x[1])+'/'):''}</i></div>`}).join('')}</div>`};
/* 不含音節線的單位（換字、聲音卡用） */
const unitsOf=w=>tileUnits(w).filter(x=>x[2]!=='b');
const scoreBar=(id,extra='')=>`<div class="score"><span class="g">答對 <span id="${id}Ok">0</span></span><span>題數 <span id="${id}Tot">0</span></span>${extra}</div>`;
