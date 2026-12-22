/* ========== 拼讀板 ========== */
function actBlend(st,L){
  const words=teach(L);let cur=words[0],ipa=true,zh=true;
  st.innerHTML=`<div class="fam">${L.fam.map(f=>`<span>${esc(f[0])}</span><div class="chips">${f[1].map(x=>`<button data-bw="${x}" class="en">${esc(spDot(x))}</button>`).join('')}</div>`).join('')}</div>
  <div id="bT"></div><div class="mid" id="bZ" style="text-align:center;font-size:calc(28px*var(--fs));min-height:1.3em"></div>
  <div class="row center"><button id="bJoin" class="pri">連起來唸</button><button id="bIpa">音標 開</button><button id="bZh">中文 開</button></div>
  <div class="row center"><button id="bPrev">上一個字</button><button id="bNext">下一個字</button></div>
  <p class="muted" style="margin:0;text-align:center">一格是一個聲音。灰色格不發音（字尾 e 和它控制的母音用虛線連在一起），點點是音節的分界。老師指著每一格帶學生唸，再按「連起來唸」。</p>`;
  const show=j=>{$('bT').innerHTML=tilesHTML(cur,{ipa,joined:j});const sy=SYL3[cur];
    $('bZ').innerHTML=(zh?`${picHTML(PIC[cur])} ${esc(ZH[cur]||'')}`:'')+(WIPA[cur]&&ipa?`　<span class="muted en">/${esc(WIPA[cur])}/</span>`:'')+(sy?`<div class="muted" style="font-size:calc(20px*var(--fs))">${sp(cur).split('|').map((p,k)=>`${k===sy.s?'<b>':''}${esc(p)}${k===sy.s?'</b>':''}${sameCut(cur)?`（${esc(sy.t[k])}）`:''}`).join(' · ')}　${sy.p.length} 拍，粗體是重音${sameCut(cur)?'':`<br>拼讀規則的切法：${esc(spW(cur).replace(/\|/g,' | '))}（判斷母音長短用）`}</div>`:'');
    st.querySelectorAll('[data-bw]').forEach(b=>b.classList.toggle('on',b.dataset.bw===cur))};
  st.onclick=e=>{const b=e.target.closest('[data-bw]');if(b){cur=b.dataset.bw;show()}};
  $('bJoin').onclick=()=>{show(true);say(cur)};
  $('bIpa').onclick=e=>{ipa=!ipa;e.target.textContent='音標 '+(ipa?'開':'關');show()};
  $('bZh').onclick=e=>{zh=!zh;e.target.textContent='中文 '+(zh?'開':'關');show()};
  const step=d=>{cur=words[(words.indexOf(cur)+d+words.length)%words.length];show()};
  $('bPrev').onclick=()=>step(-1);$('bNext').onclick=()=>step(1);
  show();
}

/* ========== 換字：每次換、加或拿掉一個聲音 ========== */
const utext=x=>x[0]+(x[3]&&x[3].includes('_e')?'_e':'');
function ladderDiff(a,b){/* 回傳 {kind,ia,ib}：在 a、b 中變動那一格的位置 */
  const A=unitsOf(a).map(utext),B=unitsOf(b).map(utext);
  const plain=X=>X.filter(x=>x!=='e').map(x=>x.replace('_e',''));
  const ei=X=>X.findIndex((x,i)=>x==='e'&&i===X.length-1&&X.some(y=>y.includes('_e')));
  if(ei(B)>=0&&ei(A)<0&&plain(B).join()===A.join())return {kind:'adde',ia:-1,ib:ei(B)};
  if(ei(A)>=0&&ei(B)<0&&plain(A).join()===B.join())return {kind:'dele',ia:ei(A),ib:-1};
  if(A.length===B.length){const k=A.findIndex((x,i)=>x!==B[i]);return {kind:'chg',ia:k,ib:k}}
  if(B.length===A.length+1){for(let i=0;i<B.length;i++){if([...B.slice(0,i),...B.slice(i+1)].join()===A.join())return {kind:'add',ia:-1,ib:i}}}
  if(A.length===B.length+1){for(let i=0;i<A.length;i++){if([...A.slice(0,i),...A.slice(i+1)].join()===B.join())return {kind:'del',ia:i,ib:-1}}}
  return {kind:'chg',ia:-1,ib:-1};
}
function actLadder(st,L){
  let li=0,i=0,hide=false;
  st.innerHTML=`${L.ladders.length>1?`<div class="row">${L.ladders.map((l,k)=>`<button data-li="${k}" class="en">${l[0]} 開始</button>`).join('')}</div>`:''}
  <p class="muted" style="margin:0;text-align:center" id="dHint"></p><div id="dT"></div><div class="mid" id="dZ" style="text-align:center;min-height:1.3em"></div>
  <div class="row center"><button id="dPrev">上一個</button><button class="pri" id="dGuess">先猜下一個</button><button class="pri" id="dNext">下一個</button><button id="dSay">唸</button></div>
  <p class="muted" style="margin:0;text-align:center" id="dPos"></p>`;
  const show=()=>{const A=L.ladders[li],c=A[i],p=i?A[i-1]:null,n=A[i+1];
    if(hide&&n){const d=ladderDiff(c,n);$('dT').innerHTML=tilesHTML(c,{chg:d.ia>=0?[d.ia]:[]});$('dZ').textContent='';
      $('dHint').textContent=d.kind==='adde'?'在字尾加一個 e，會怎麼唸？':d.kind==='dele'?'虛線的 e 拿掉，母音會變回短音。怎麼唸？':d.kind==='add'?'下一個字要多加一個聲音。加什麼、加在哪裡？':d.kind==='del'?'虛線那一格要拿掉。拿掉後怎麼唸？':'虛線那一格要換掉。換成什麼會變成新的字？'}
    else{const d=p?ladderDiff(p,c):null;$('dT').innerHTML=tilesHTML(c,{chg:d&&d.ib>=0?[d.ib]:[]});$('dZ').innerHTML=`${picHTML(PIC[c]||'')} ${esc(ZH[c]||'')}`;
      $('dHint').textContent=!p?'從這個字開始，每次只換、加或拿掉一個聲音。':d.kind==='adde'?`${p} → ${c}　加了不發音的 e，母音改唸字母名`:d.kind==='dele'?`${p} → ${c}　拿掉字尾 e，母音變回短音`:d.kind==='add'?`${p} → ${c}　多了虛線那一格`:d.kind==='del'?`${p} → ${c}　拿掉了一個聲音`:`${p} → ${c}　換了虛線那一格`}
    $('dPos').textContent=`${i+1} / ${A.length}`;st.querySelectorAll('[data-li]').forEach(b=>b.classList.toggle('on',+b.dataset.li===li))};
  st.onclick=e=>{const b=e.target.closest('[data-li]');if(b){li=+b.dataset.li;i=0;hide=false;show()}};
  $('dNext').onclick=()=>{const A=L.ladders[li];if(i<A.length-1){i++;hide=false;show();say(A[i])}else toast('這一串已經換完了')};
  $('dGuess').onclick=()=>{if(i<L.ladders[li].length-1){hide=true;show()}else toast('這一串已經換完了')};
  $('dPrev').onclick=()=>{if(i>0){i--;hide=false;show()}};
  $('dSay').onclick=()=>say(L.ladders[li][i]);
  show();
}

/* ========== 聽音選字 ========== */
function similar(t,pool,n){
  const bad=new Set([t,...(HOMO[t]||[])]);
  const s=w=>{let k=0;for(let i=0;i<Math.min(w.length,t.length);i++)if(w[i]===t[i])k++;for(let i=1;i<=Math.min(w.length,t.length);i++)if(w[w.length-i]===t[t.length-i])k+=.6;return k+(w.length===t.length?.5:0)+Math.random()*.6};
  return shuf(pool.filter(x=>!bad.has(x)).map(x=>[x,s(x)]).sort((a,b)=>b[1]-a[1]).slice(0,n+5)).slice(0,n).map(x=>x[0]);
}
function listenSets(L,pool){
  const src=noTeach(L)?L.review.map(n=>LBY[n]):S.scope==='all'?LS.filter(x=>x.n<=L.n):[L];
  return src.flatMap(x=>x.sets||[]).filter(z=>z.includes&&z.filter(w=>pool.includes(w)).length>=1);
}
function actListen(st,L){
  const pool=curWords(L);const sets=listenSets(L,pool);
  let ok=0,tot=0,cur=null,done=false,first=true,prompt=null;
  st.innerHTML=`<div class="row">${scoreBar('l',`<span>本輪還有 <span id="lLeft">${pool.length}</span> 題</span>`)}<span class="spacer"></span><button class="pri" id="lsNext">下一題</button><button id="lsAgain">再唸一次</button></div>
  <p class="muted" style="margin:0">聽一個字，選出正確的拼法。${sets.length?'會混入本堂的對比組（只差一個聲音的字）。':''}</p><p id="lsStatus" class="muted" role="status"></p><div class="opts" id="lsOpts"><p class="muted">按「下一題」開始。</p></div><div id="lsFb" class="mid" style="text-align:center;min-height:1.3em"></div>`;
  const next=()=>{const key='ls'+L.n+S.scope;const t=draw(key,pool);cur=t;$('lLeft').textContent=left(key);
    const bad=new Set(HOMO[t]||[]);
    const set=sets.find(z=>z.includes(t));let base=set?set.filter(w=>w!==t&&!bad.has(w)):[];
    base=shuf(base).slice(0,3);const opts=shuf([t,...base,...similar(t,pool.filter(x=>!base.includes(x)),3-base.length)]);
    done=false;first=true;$('lsFb').textContent='';$('lsOpts').innerHTML=opts.map(x=>`<button data-o="${x}" class="en" disabled>${x}</button>`).join('');prompt=listenPrompt(cur,$('lsOpts'),$('lsStatus'))};
  $('lsOpts').onclick=e=>{const b=e.target.closest('[data-o]');if(!b||done||!prompt?.allowed)return;
    if(b.dataset.o===cur){b.classList.add('ok');done=true;tot++;if(first)ok++;$('lOk').textContent=ok;$('lTot').textContent=tot;$('lsFb').innerHTML=`${picHTML(PIC[cur]||'')} <span class="zh">${esc(ZH[cur]||'')}</span>`}
    else{first=false;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');prompt.replay()}};
  $('lsNext').onclick=next;$('lsAgain').onclick=()=>prompt?.replay();
}

/* ========== 句子 ========== */
const sentHTML=(s,n)=>{const toks=s.split(/(\s+)/);return toks.map((t,ti)=>{if(/^\s+$/.test(t))return ' ';const core=t.replace(/[^A-Za-z']/g,'');const isS=core&&isSight(core,n);
  let sayT=core;if(/^(the|a)$/i.test(core)){const nx=(toks.slice(ti+1).find(z=>/[A-Za-z]/.test(z))||'').replace(/[^A-Za-z']/g,'');if(nx)sayT=core+' '+nx}
  return core?`<button data-say="${esc(sayT)}" class="${isS?'sw':''}">${esc(t)}</button>`:esc(t)}).join('')};
function sentsOf(L){return L.sents.length?L.sents:L.review.flatMap(n=>LBY[n].sents)}
function actSents(st,L){
  const list=noTeach(L)?shuf(sentsOf(L)):L.sents;let i=0;
  st.innerHTML=`<div class="sent" id="sn"></div><div class="row center"><button id="snPrev">上一句</button><button class="pri" id="snSay">整句唸</button><button id="snNext">下一句</button></div>
  <p class="muted" style="text-align:center;margin:0" id="snPos"></p><p class="muted" style="text-align:center;margin:0">點任何一個字聽它的發音。綠色底線是已經教過的高頻字，要整個字認。</p>`;
  const show=()=>{$('sn').innerHTML=sentHTML(list[i],L.n);$('snPos').textContent=`${i+1} / ${list.length}`};
  $('snPrev').onclick=()=>{i=(i-1+list.length)%list.length;show()};$('snNext').onclick=()=>{i=(i+1)%list.length;show()};
  $('snSay').onclick=()=>say(list[i]);show();
}
function actSight(st,L){
  const SL=sightOf(L);
  st.innerHTML=`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(calc(150px*var(--fs)),1fr))">${SL.map(x=>`<button data-sw="${x}" class="en" style="color:var(--sight)">${x}</button>`).join('')}</div>
  <div class="big en" id="sOut" style="text-align:center;color:var(--sight);min-height:1.2em"></div><div class="mid" id="sZh" style="text-align:center;min-height:1.2em;font-size:calc(28px*var(--fs))"></div>
  <div class="row center"><button class="pri" id="sFlash">用快閃練習</button></div>
  <p class="muted" style="text-align:center;margin:0">點字放大並播放。這些字不完全照拼讀規則，要整個字記。</p>`;
  st.querySelector('.grid').onclick=e=>{const b=e.target.closest('[data-sw]');if(b){$('sOut').textContent=b.dataset.sw;$('sZh').textContent=ZH[b.dataset.sw]||'';say(b.dataset.sw)}};
  $('sFlash').onclick=()=>{st.innerHTML='';actFlash(st,L)};
}

/* ========== 紙筆聽寫 ========== */
function actDict(st,L){
  const pool=curWords(L);let list,shown=false;
  st.innerHTML=`<div class="row"><label for="dN">題數</label><select id="dN"><option>5</option><option selected>10</option><option>20</option></select><button id="dNew">重出一組</button><span class="spacer"></span><button class="pri" id="dShow">公布答案</button></div>
  <p class="muted" style="margin:0">學生在本子上寫題號和單字。按題號旁的「唸」播放，可重複播放。長字先拍手數拍（聽音拍節），再一節一節寫。</p><ol class="dl" id="dL"></ol>`;
  const gen=()=>{list=drawN('dict'+L.n+S.scope,pool,Math.min(+$('dN').value,pool.length));shown=false;show()};
  const show=()=>{$('dL').innerHTML=list.map(x=>`<li><button data-say="${x}">唸</button><span class="ans">${shown?esc(x):''}</span>${shown&&SPLIT[x]?`<span class="muted en"> ${esc(spDot(x))}</span>`:''}${shown&&ZH[x]?`<span class="muted"> ${esc(ZH[x])}</span>`:''}${!shown&&HOMO[x]?`<span class="muted"> （${esc(ZH[x]||'')}）</span>`:''}</li>`).join('');$('dShow').textContent=shown?'收起答案':'公布答案'};
  $('dNew').onclick=gen;$('dN').onchange=gen;$('dShow').onclick=()=>{shown=!shown;show()};gen();
}

/* ========== 新字遷移 ========== */
function transOf(L){if(L.trans.length||L.transS.length)return L;const ls=L.review.map(n=>LBY[n]);return {trans:ls.flatMap(x=>x.trans),transS:[]}}
function actTransfer(st,L){
  const T=transOf(L);const long=T.transS.length>0&&(T.trans.length===0||store.get('trMode','w')==='s');
  const src=long?T.transS:T.trans;const items=drawN('tr'+L.n+(long?'s':'w'),src,Math.min(long?5:8,src.length));
  st.innerHTML=`<div class="row">${T.trans.length&&T.transS.length?`<button data-tm="w" class="${long?'':'on'}">新字</button><button data-tm="s" class="${long?'on':''}">新句子</button>`:''}</div>
  <p style="margin:0;font-weight:700">這些${long?'句子':'字'}上課沒教過，用來看學生會不會自己用規則唸。長字先切音節再唸。一次翻一張，請學生先唸，老師再按「唸這一張」對答案。</p>
  <div class="flip" id="tf">${items.map((x,k)=>`<button data-k="${k}" class="${long?'long':''}">第 ${k+1} 張</button>`).join('')}</div>
  <div class="mid en" id="tfAns" style="text-align:center;min-height:1.3em"></div>
  <div class="row center"><button class="pri" id="tfSay" disabled>唸這一張</button><button id="tfReset">換一組新卡</button></div>`;
  let last=null;
  st.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{store.set('trMode',b.dataset.tm);st.innerHTML='';actTransfer(st,L)});
  $('tf').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k;b.classList.add('open');b.innerHTML=long?sentHTML(items[k],L.n).replace(/<button[^>]*>|<\/button>/g,''):esc(items[k]);last=items[k];$('tfSay').disabled=false;$('tfAns').textContent=''};
  $('tfSay').onclick=()=>{if(!last)return;say(last);if(!long)$('tfAns').textContent=`${spDot(last)}${WIPA[last]?'　/'+WIPA[last]+'/':''}`};
  $('tfReset').onclick=()=>{st.innerHTML='';actTransfer(st,L)};
}
