/* 第 3～5 段（第 17～40 堂）*/
const SVG={};
const picHTML=p=>!p?'':p.startsWith('svg:')?`<span class="svgp" role="img">${SVG[p.slice(4)]||''}</span>`:p;
const LS=LS3;const LBY={};LS.forEach(L=>LBY[L.n]=L);
const teach=L=>(L.fam||[]).flatMap(f=>f[1]);
const taughtTo=n=>[...new Set(LS.filter(L=>L.n<=n).flatMap(teach))];
const reviewWords=L=>[...new Set(L.review.flatMap(n=>teach(LBY[n])))];
const ALLW=taughtTo(40);
const spW=w=>SPLIT[w]||w;             /* 拼讀規則的切法（fam|i|ly）：判斷母音唸長還是短用 */
/* 網站顯示的切法：唸音切法，和 VocabMaster 一樣（fa-mi-ly、ba-na-na、ca-bin） */
const BCUT=w=>{const b=typeof BEATS==='object'&&BEATS[w];if(!b)return null;const ps=b.split('-');if(ps.join('').toLowerCase()!==w.toLowerCase())return null;const c=[];let k=0;ps.slice(0,-1).forEach(p=>{k+=p.length;c.push(k)});return c};
const sp=w=>{const c=BCUT(w);if(!c)return spW(w);let a=0;const o=[];[...c,w.length].forEach(x=>{o.push(w.slice(a,x));a=x});return o.join('|')};
const sameCut=w=>sp(w).toLowerCase()===spW(w).toLowerCase();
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

/* 語音與音檔播放在 shared/audio.js */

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
function playClips(list,inner){const L=list.map(sfxOf).filter(Boolean);if(!L.length)return false;if(!inner)AUD.replay=()=>playClips(list);let i=0;const go=()=>{if(i<L.length)playSrc(L[i++],go,1)};go();return true}
/* 播一個聲音：老師錄音優先，否則播預設音 */
function playSound(id,def){AUD.replay=()=>playSound(id,def);const x=SOUNDS[id];const v=def?null:store.get(recKey(id),null);if(v){playSrc(v,null,1);return true}
  if(x&&x.clips.length&&playClips(x.clips,1))return true;toast(`這個音請老師示範 /${x?x.ipa:''}/`);return false}
/* ========== 狀態 ========== */
let S={n:Math.max(17,Math.min(40,store.get('n',17))),a:null,scope:'core'};
const curL=()=>LBY[S.n];
function setLesson(n){S.n=n;S.a=LBY[n].acts[0];store.set('n',n);render()}
function snap(){window.claude?.hot?.snapshot?.(()=>({n:S.n,a:S.a,scope:S.scope}))}
const noTeach=L=>teach(L).length===0;
const allScope=L=>S.scope==='all'||noTeach(L);
function curWords(L){
  if(noTeach(L))return L.n===40?ALLW:reviewWords(L);
  if(S.scope==='all')return taughtTo(L.n);
  if(S.scope==='core'&&hasCore(L))return coreOf(L);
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
  if(L.n===32)return [['新的音：/ə/','10 分','聲音卡'],['VC|V 翻回','10 分','拼讀任務（聽、推在一起讀、揭曉圖和中文、換音、短句、新字）'],['分類：第一個母音長還是短','10 分','分類'],['拆音節','15 分','拆音節（聽音拍節 → 拼字切塊 → 重音）'],['第 4 段過關','45 分','第 4 段過關分頁；拼讀板、高頻字和其他練習放在「更多練習」']];
  return r;
}
function render(){
  const L=curL();if(!L.acts.includes(S.a)||(isSelf()&&/^test/.test(S.a)))S.a=L.acts.find(a=>!(isSelf()&&/^test/.test(a)));
  {const mine=new Set(LS.map(x=>x.n)),pg=b=>b<=2?'lessons-01-16.html':'lessons-17-40.html';
   $('lessons').innerHTML=`<a class="home" href="index.html">首頁</a>`+[1,2,3,4,5].map(b=>`<div class="blk"><span>第 ${b} 段</span>${ALL40.filter(x=>x.b===b).map(x=>mine.has(x.n)?`<button class="${x.n===S.n?'on':''}" data-n="${x.n}" aria-current="${x.n===S.n}">${x.n}<small>${esc(x.t)}</small></button>`:`<a class="ext" href="${pg(b)}#n=${x.n}">${x.n}<small>${esc(x.t)}</small></a>`).join('')}</div>`).join('');
   const on=$('lessons').querySelector('.on');if(on&&!render._sc){render._sc=1;$('lessons').scrollLeft=Math.max(0,on.offsetLeft-80)}
   try{if(location.hash!=='#n='+S.n)history.replaceState(null,'','#n='+S.n)}catch(e){}}
  $('wt').textContent=`第 ${L.n} 堂　${L.t}`;
  $('wsky').textContent=BT[L.b];
  $('wasp').textContent=SKY[L.n]?'對應 American School Phonics：'+SKY[L.n][1]:'';
  $('acts').innerHTML=actsHTML(L);nowHTML(L);
  const canScope0=SCOPED.includes(S.a)&&!noTeach(L)&&L.n!==17;
  const canScope=SCOPED.includes(S.a)&&(canScope0||hasCore(L));
  $('scope').classList.toggle('hide',!canScope);
  {const eff=S.scope==='core'&&!hasCore(L)?'this':S.scope;const sb=k=>$('scope').querySelector(`[data-sc="${k}"]`);
   $('scope').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.sc===eff));
   sb('core').classList.toggle('hide',!hasCore(L));sb('all').classList.toggle('hide',!canScope0&&L.n===17);
   if(hasCore(L)){sb('core').textContent=`必教 ${coreOf(L).length} 字`;sb('this').textContent=`本堂全部 ${coreOf(L).length+extraOf(L).length} 字`}else{sb('this').textContent='本堂'}}
  tierHTML(L);
  $('notesBody').innerHTML=`<h4>目標</h4><ul><li>${esc(L.goal)}</li></ul>${L.how.length?`<h4>怎麼教</h4><ul>${L.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${L.err.length?`<h4>常見錯誤</h4><ul>${L.err.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  ${flowHTML(flowOf(L),L)}`;
  const st=$('stage');st.innerHTML='';st.onclick=null;sndReset();
  ({quest:actQuest,sounds:actSounds,cards:actCards,blend:actBlend,ladder:actLadder,write:actWrite,match:actMatch,listen:actListen,spell:actSpell,hearP:actHearP,flash:actFlash,sort:actSort,syll:actSyll,sight:actSight,sents:actSents,dict:actDict,transfer:actTransfer,test3:actTest3,test4:actTest4,test5:actTest5})[S.a](st,L);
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
function tileUnits(w){const s=SEG3[w];if(!s)return [...w].map(ch=>[ch,'',/[aeiou]/.test(ch)?'v':'c',ch]);
  /* 音節分界點放在唸音切法的位置；切點落在一個拼法單位中間（glas-ses 的 ss）就照原本的 */
  const c=BCUT(w);if(!c||sameCut(w))return s;const u=s.filter(x=>x[2]!=='b');let k=0;const E=[];u.forEach(x=>{k+=x[0].replace(/_/g,'').length;E.push(k)});
  if(!c.every(x=>E.includes(x)))return s;const o=[];k=0;u.forEach(x=>{o.push(x);k+=x[0].replace(/_/g,'').length;if(c.includes(k))o.push(['|','','b','|'])});return o}
const tilesHTML=(w,opt={})=>{const u=tileUnits(w);let ti=-1;const chg=opt.chg||[];
  return `<div class="tiles ${opt.joined?'joined':''}">${u.map(x=>{if(x[2]==='b')return `<div class="tile sep" aria-hidden="true"><b>·</b><i></i></div>`;ti++;
    const lk=x[3]==='e_'?' lk':'';const sil=x[2]==='x';
    return `<div class="tile ${KCLS[x[2]]||''}${lk} ${chg.includes(ti)?'chg':''} ${opt.hl&&opt.hl.includes(ti)?'hl':''}"><b>${esc(x[0])}</b><i>${opt.ipa?(sil?'不發音':'/'+esc(x[1])+'/'):''}</i></div>`}).join('')}</div>`};
/* 不含音節線的單位（換字、聲音卡用） */
const unitsOf=w=>tileUnits(w).filter(x=>x[2]!=='b');
const scoreBar=(id,extra='')=>`<div class="score"><span class="g">答對 <span id="${id}Ok">0</span></span><span>題數 <span id="${id}Tot">0</span></span>${extra}</div>`;
