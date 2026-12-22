/* ========== 拼讀板 ========== */
function actBlend(st,L){
  const words=teach(L);let cur=words[0],ipa=true;
  st.innerHTML=`<div class="fam">${L.fam.map(f=>`<span>${esc(f[0])}</span><div class="chips">${f[1].map(x=>`<button data-bw="${x}">${x}</button>`).join('')}</div>`).join('')}</div>
  <div id="bT"></div><div class="mid" id="bZ" style="text-align:center;font-size:calc(28px*var(--fs));min-height:1.3em"></div>
  <div class="row center"><button id="bJoin" class="pri">連起來唸</button><button id="bIpa">音標 開</button><button id="bZh">中文 開</button></div>
  <div class="row center"><button id="bPrev">上一個字</button><button id="bNext">下一個字</button></div>
  <p class="muted" style="margin:0;text-align:center">老師指著每一格帶學生唸出字母音，再按「連起來唸」聽整個字。</p>`;
  let zh=true;
  const show=j=>{$('bT').innerHTML=tilesHTML(cur,{ipa,joined:j});$('bZ').innerHTML=zh?`${picHTML(PIC[cur])} ${esc(ZH[cur]||'')}`:'';st.querySelectorAll('[data-bw]').forEach(b=>b.classList.toggle('on',b.dataset.bw===cur))};
  st.onclick=e=>{const b=e.target.closest('[data-bw]');if(b){cur=b.dataset.bw;show()}};
  $('bJoin').onclick=()=>{show(true);say(cur)};
  $('bIpa').onclick=e=>{ipa=!ipa;e.target.textContent='音標 '+(ipa?'開':'關');show()};
  $('bZh').onclick=e=>{zh=!zh;e.target.textContent='中文 '+(zh?'開':'關');show()};
  const step=d=>{cur=words[(words.indexOf(cur)+d+words.length)%words.length];show()};
  $('bPrev').onclick=()=>step(-1);$('bNext').onclick=()=>step(1);
  show();
}

/* ========== 換一個字母 ========== */
function actLadder(st,L){
  let li=0,i=0,hide=false;
  const diffAt=(a,b)=>{const x=seg(a),y=seg(b);if(x.length!==y.length)return -1;let d=-1;x.forEach((g,k)=>{if(g!==y[k])d=k});return d};
  st.innerHTML=`${L.ladders.length>1?`<div class="row">${L.ladders.map((l,k)=>`<button data-li="${k}">${l[0]} 開始</button>`).join('')}</div>`:''}
  <p class="muted" style="margin:0;text-align:center" id="dHint"></p><div id="dT"></div>
  <div class="row center"><button id="dPrev">上一個</button><button class="pri" id="dGuess">先猜下一個</button><button class="pri" id="dNext">下一個</button><button id="dSay">唸</button></div>
  <p class="muted" style="margin:0;text-align:center" id="dPos"></p>`;
  const show=()=>{const A=L.ladders[li],c=A[i],p=i?A[i-1]:null;
    if(hide){$('dT').innerHTML=tilesHTML(c,{chg:diffAt(c,A[i+1])});$('dHint').textContent='虛線那一格要換掉。換成什麼會變成新的字？'}
    else{$('dT').innerHTML=tilesHTML(c,{chg:p?diffAt(p,c):-1});$('dHint').textContent=p?`${p} → ${c}　換了虛線那一格`:'從這個字開始，每次只換一個字母。'}
    $('dPos').textContent=`${i+1} / ${A.length}`;st.querySelectorAll('[data-li]').forEach(b=>b.classList.toggle('on',+b.dataset.li===li))};
  st.onclick=e=>{const b=e.target.closest('[data-li]');if(b){li=+b.dataset.li;i=0;hide=false;show()}};
  $('dNext').onclick=()=>{const A=L.ladders[li];if(i<A.length-1){i++;hide=false;show();say(A[i])}else toast('這一串已經換完了')};
  $('dGuess').onclick=()=>{if(i<L.ladders[li].length-1){hide=true;show()}};
  $('dPrev').onclick=()=>{if(i>0){i--;hide=false;show()}};
  $('dSay').onclick=()=>say(L.ladders[li][i]);
  show();
}

/* ========== 聽音選字 ========== */
function similar(t,pool,n){
  const s=w=>{let k=0;for(let i=0;i<Math.min(w.length,t.length);i++)if(w[i]===t[i])k++;return k+(w.length===t.length?.5:0)+Math.random()*.4};
  return shuf(pool.filter(x=>x!==t).map(x=>[x,s(x)]).sort((a,b)=>b[1]-a[1]).slice(0,n+5)).slice(0,n).map(x=>x[0]);
}
function actListen(st,L){
  const pool=curWords(L);
  const sets=L.sets||(L.n===16||S.scope==='all'?LS[13].sets.filter(z=>z.every(w=>pool.includes(w))):null);
  let ok=0,tot=0,cur=null,done=false,first=true,prompt=null;
  st.innerHTML=`<div class="row">${scoreBar('l',`<span>本輪還有 <span id="lLeft">${pool.length}</span> 題</span>`)}<span class="spacer"></span><button class="pri" id="lsNext">下一題</button><button id="lsAgain">再唸一次</button></div>
  <p class="muted" style="margin:0">聽一個字，選出正確的拼法。${sets?'會混入五個短母音的對比組。':''}</p><p id="lsStatus" class="muted" role="status"></p><div class="opts" id="lsOpts"><p class="muted">按「下一題」開始。</p></div>`;
  const next=()=>{const key='ls'+L.n+S.scope;const t=draw(key,pool);cur=t;$('lLeft').textContent=left(key);
    const set=sets&&sets.find(z=>z.includes(t));let opts;
    if(set&&set.length>=3)opts=shuf(set);
    else if(set)opts=shuf([...set,...similar(t,pool.filter(x=>!set.includes(x)),4-set.length)]);
    else opts=shuf([t,...similar(t,pool,3)]);
    done=false;first=true;$('lsOpts').innerHTML=opts.map(x=>`<button data-o="${x}" class="en" disabled>${x}</button>`).join('');prompt=listenPrompt(cur,$('lsOpts'),$('lsStatus'))};
  $('lsOpts').onclick=e=>{const b=e.target.closest('[data-o]');if(!b||done||!prompt?.allowed)return;
    if(b.dataset.o===cur){b.classList.add('ok');done=true;tot++;if(first)ok++;$('lOk').textContent=ok;$('lTot').textContent=tot}
    else{first=false;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');prompt.replay()}};
  $('lsNext').onclick=next;$('lsAgain').onclick=()=>prompt?.replay();
}

/* ========== c、k、ck ========== */
function actK(st,L){
  let cur=null,done=false,ok=0,tot=0;const KK=L.kitems.map(x=>x[0]);
  st.innerHTML=`<div class="row">${scoreBar('k')}<span class="spacer"></span><button id="kSay">唸</button><button class="pri" id="kNext">下一題</button></div>
  <div class="big en" id="kW" style="text-align:center"></div>
  <div class="opts" id="kOpts"><button data-k="c" class="en">c</button><button data-k="k" class="en">k</button><button data-k="ck" class="en">ck</button></div>
  <div id="kWhy" class="mid" style="text-align:center;font-size:calc(24px*var(--fs));min-height:2.6em"></div>`;
  const why=(wd,a)=>a==='ck'?'短母音後面的 /k/ 寫 ck':a==='k'?`${wd[1]} 前面的 /k/ 寫 k`:`${wd[1]} 前面的 /k/ 寫 c`;
  const show=()=>{const [wd,a]=cur;$('kW').textContent=a==='ck'?wd.slice(0,-2)+'＿':'＿'+wd.slice(1);done=false;$('kWhy').textContent='';$('kOpts').querySelectorAll('button').forEach(b=>b.classList.remove('ok','no'));say(wd)};
  $('kOpts').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||done||!cur)return;const [wd,a]=cur;tot++;
    if(b.dataset.k===a){b.classList.add('ok');ok++}else{b.classList.add('no');$('kOpts').querySelector(`[data-k="${a}"]`).classList.add('ok')}
    done=true;$('kW').textContent=wd;$('kWhy').textContent=why(wd,a);$('kOk').textContent=ok;$('kTot').textContent=tot};
  $('kNext').onclick=()=>{const x=draw('k'+L.n,KK);cur=L.kitems.find(z=>z[0]===x);show()};
  $('kSay').onclick=()=>cur&&say(cur[0]);
  $('kW').textContent='按「下一題」開始';
}

/* ========== 句子 ========== */
const sentHTML=s=>{const toks=s.split(/(\s+)/);return toks.map((t,ti)=>{if(/^\s+$/.test(t))return ' ';const core=t.replace(/[^A-Za-z']/g,'');const isS=SIGHT.includes(core)||(SIGHT.includes(core.toLowerCase())&&core!=='I');
  let sayT=core;if(/^(the|a)$/i.test(core)){const nx=(toks.slice(ti+1).find(z=>/[A-Za-z]/.test(z))||'').replace(/[^A-Za-z']/g,'');if(nx)sayT=core+' '+nx}
  return core?`<button data-say="${esc(sayT)}" class="${isS?'sw':''}">${esc(t)}</button>`:esc(t)}).join('')};
function actSents(st,L){
  const list=L.sents;let i=0;
  st.innerHTML=`<div class="sent" id="sn"></div><div class="row center"><button id="snPrev">上一句</button><button class="pri" id="snSay">整句唸</button><button id="snNext">下一句</button></div>
  <p class="muted" style="text-align:center;margin:0" id="snPos"></p><p class="muted" style="text-align:center;margin:0">點任何一個字聽它的發音。綠色底線是高頻字（第 16 堂整理）。</p>`;
  const show=()=>{$('sn').innerHTML=sentHTML(list[i]);$('snPos').textContent=`${i+1} / ${list.length}`};
  $('snPrev').onclick=()=>{i=(i-1+list.length)%list.length;show()};$('snNext').onclick=()=>{i=(i+1)%list.length;show()};
  $('snSay').onclick=()=>say(list[i]);show();
}
function actSight(st,L){
  st.innerHTML=`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(calc(140px*var(--fs)),1fr))">${SIGHT.map(x=>`<button data-sw="${x}" class="en" style="color:var(--sight)">${x}</button>`).join('')}</div>
  <div class="big en" id="sOut" style="text-align:center;color:var(--sight);min-height:1.2em"></div><div class="mid" id="sZh" style="text-align:center;min-height:1.2em;font-size:calc(28px*var(--fs))"></div>
  <div class="row center"><button class="pri" id="sFlash">用快閃練習</button></div>
  <p class="muted" style="text-align:center;margin:0">點字放大並播放。這些字不照拼讀規則，要整個字記。the、a 會放在短語裡唸（the cat、a cat），才是句子裡的唸法。</p>`;
  st.querySelector('.grid').onclick=e=>{const b=e.target.closest('[data-sw]');if(b){$('sOut').textContent=b.dataset.sw;$('sZh').textContent=ZH[b.dataset.sw]||'';say(b.dataset.sw)}};
  $('sFlash').onclick=()=>{st.innerHTML='';actFlash(st,L)};
}

/* ========== 聽寫 ========== */
function actDict(st,L){
  const pool=curWords(L);let list,shown=false;
  st.innerHTML=`<div class="row"><label for="dN">題數</label><select id="dN"><option>5</option><option selected>10</option></select><button id="dNew">重出一組</button><span class="spacer"></span><button class="pri" id="dShow">公布答案</button></div>
  <p class="muted" style="margin:0">學生在本子上寫題號和單字。按題號旁的「唸」播放，可重複播放。</p><ol class="dl" id="dL"></ol>`;
  const gen=()=>{list=drawN('dict'+L.n+S.scope,pool,Math.min(+$('dN').value,pool.length));shown=false;show()};
  const show=()=>{$('dL').innerHTML=list.map(x=>`<li><button data-say="${x}">唸</button><span class="ans">${shown?x:''}</span>${shown&&ZH[x]?`<span class="muted"> ${esc(ZH[x])}</span>`:''}</li>`).join('');$('dShow').textContent=shown?'收起答案':'公布答案'};
  $('dNew').onclick=gen;$('dN').onchange=gen;$('dShow').onclick=()=>{shown=!shown;show()};gen();
}

/* ========== 新字遷移 ========== */
function actTransfer(st,L){
  const src=L.transS||L.trans;const long=!!L.transS;const items=drawN('tr'+L.n,src,Math.min(long?5:src.length,src.length));
  st.innerHTML=`<p style="margin:0;font-weight:700">這些${long?'句子':'字'}上課沒教過，用來看學生會不會自己用規則唸。一次翻一張，請學生先唸，老師再按「唸這一張」對答案。</p>
  <div class="flip" id="tf">${items.map((x,k)=>`<button data-k="${k}" class="${long?'long':''}">第 ${k+1} 張</button>`).join('')}</div>
  <div class="row center"><button class="pri" id="tfSay" disabled>唸這一張</button><button id="tfReset">換一組新卡</button></div>`;
  let last=null;
  $('tf').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k;b.classList.add('open');b.innerHTML=long?sentHTML(items[k]).replace(/<button[^>]*>|<\/button>/g,''):esc(items[k]);last=items[k];$('tfSay').disabled=false};
  $('tfSay').onclick=()=>last&&say(last);
  $('tfReset').onclick=()=>{st.innerHTML='';actTransfer(st,L)};
}
