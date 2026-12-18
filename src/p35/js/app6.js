/* ========== 聲音卡 ========== */
function kwHL(id,w){/* 例字裡標出這個聲音的格子 */
  const [mt,mv]=SOUNDS[id].mt;const u=unitsOf(w);let hl=[];
  if(mt==='key')u.forEach((x,i)=>{if(mv.includes(x[3]))hl.push(i);if(x[3]==='e_'&&hl.length&&/_e/.test(u[hl[hl.length-1]]?.[3]||''))hl.push(i)});
  else if(mt==='pre')hl=[0,1];
  else if(mt==='suf')hl=[u.length-2,u.length-1];
  else if(mt==='list'){const d=SOUNDS[id].d.replace('-','');let k=-1;u.forEach((x,i)=>{if(x[0]===d||(d==='ing'&&x[0]==='i'&&u[i+1]&&u[i+1][0]==='ng'))k=i});if(k>=0)hl=d==='ing'?[k,k+1]:[k];else hl=[u.length-1]}
  let ti=-1;return tileUnits(w).map(x=>{if(x[2]==='b')return '<span class="kb">·</span>';ti++;return hl.includes(ti)?`<span class="f">${esc(x[0])}</span>`:esc(x[0])}).join('');
}
function actSounds(st,L){
  const ids=L.snd;let cur=ids[0];
  st.innerHTML=`<div class="chips" id="sdC">${ids.map(id=>`<button data-sd="${id}" class="en">${esc(SOUNDS[id].d)}</button>`).join('')}</div><div id="sdCard"></div>
  <div class="row"><button id="sdPrev">上一個</button><button id="sdNext">下一個</button></div>`;
  const show=id=>{cur=id;const x=SOUNDS[id];const has=!!store.get(recKey(id),null);const can=x.clips.length>0;
    $('sdCard').innerHTML=`<div class="card"><div class="big en" style="color:var(--vow)">${esc(x.d)}</div><div>
     <dl class="facts"><dt>聲音</dt><dd>/${esc(x.ipa)}/</dd><dt>口型</dt><dd class="mouth">${esc(x.m)}</dd><dt>規則</dt><dd>${esc(x.note)}</dd></dl>
     <div class="row" style="margin-top:10px"><button class="pri" id="sdPlay">播放聲音${has?'（老師錄音）':can?'（預設音）':''}</button>${has&&can?'<button id="sdDef">播放預設音</button>':''}${id==='schwa'?'<button id="sdCmp">聽 /ʌ/ 比較</button>':''}</div>
     <div class="row rec-row"><button id="sdRec">錄音</button><label class="btnlike" for="sdFile">匯入錄音</label><input type="file" id="sdFile" accept="audio/*" class="vh">${has?'<button id="sdDel">刪除錄音</button>':''}<span class="muted">${can?'老師錄的音會取代預設音':'這個音沒有預設音檔，請老師示範或錄音'}${x.clips.length>1?'。預設音是把幾個音依序播出來，連起來要更快更順':''}</span></div></div></div>
     <div class="wcards">${x.kw.map(w=>`<button class="wc" data-say="${esc(w)}">${PIC[w]?`<span class="pic">${picHTML(PIC[w])}</span>`:`<span class="pic zhp">${esc(ZH[w]||'')}</span>`}<span class="en w">${kwHL(id,w)}</span>${PIC[w]?`<span class="zh">${esc(ZH[w]||'')}</span>`:''}</button>`).join('')}</div>`;
    st.querySelectorAll('[data-sd]').forEach(b=>b.classList.toggle('on',b.dataset.sd===id));
    $('sdPlay').onclick=()=>playSound(id);if($('sdDef'))$('sdDef').onclick=()=>playSound(id,true);
    if($('sdCmp'))$('sdCmp').onclick=()=>playClips(['u']);
    $('sdRec').onclick=e=>recToggle(id,x.d,e.target,()=>show(id));
    $('sdFile').onchange=e=>{const f=e.target.files[0];if(f)saveBlob(id,x.d,f,()=>show(id))};
    if($('sdDel'))$('sdDel').onclick=()=>{store.del(recKey(id));toast('已刪除');show(id)}};
  $('sdC').onclick=e=>{const b=e.target.closest('[data-sd]');if(b)show(b.dataset.sd)};
  const step=d=>show(ids[(ids.indexOf(cur)+d+ids.length)%ids.length]);
  $('sdPrev').onclick=()=>step(-1);$('sdNext').onclick=()=>step(1);
  show(cur);
}

/* ========== 分類 ========== */
function actSort(st,L){
  let si=0,ok=0,tot=0,cur=null,first=true,deck=[],placed=[];
  st.innerHTML=`${L.sorts.length>1?`<div class="row">${L.sorts.map((s,k)=>`<button data-si="${k}">${esc(s.title)}</button>`).join('')}</div>`:''}
  <div class="row"><b id="soT"></b><span class="spacer"></span>${scoreBar('so',`<span>還有 <span id="soLeft">-</span> 個</span>`)}<button id="soSay">唸</button><button class="pri" id="soNew">重新開始</button></div>
  <div class="big en" id="soW" style="text-align:center;padding:1vh 0"></div><div class="mid" id="soZ" style="text-align:center;min-height:1.2em"></div>
  <div class="bins" id="soB"></div><div id="soFb" class="mid" style="text-align:center;min-height:1.3em"></div>`;
  const S0=()=>L.sorts[si];
  const start=()=>{const s=S0();deck=shuf(s.cats.flatMap((c,k)=>c[1].map(w=>[w,k])));placed=s.cats.map(()=>[]);ok=0;tot=0;$('soOk').textContent=0;$('soTot').textContent=0;$('soT').textContent=s.title;
    st.querySelectorAll('[data-si]').forEach(b=>b.classList.toggle('on',+b.dataset.si===si));nextW()};
  const bins=()=>{$('soB').innerHTML=S0().cats.map((c,k)=>`<button class="bin" data-bin="${k}"><b class="en">${esc(c[0])}</b><span class="en">${placed[k].map(esc).join('　')}</span></button>`).join('')};
  const nextW=()=>{cur=deck.shift()||null;first=true;$('soLeft').textContent=deck.length+(cur?1:0);bins();
    if(!cur){$('soW').textContent='完成！';$('soZ').textContent='';$('soFb').textContent=`答對 ${ok} / ${tot}，按「重新開始」再玩一次`;return}
    $('soW').textContent=cur[0];$('soZ').innerHTML=`${picHTML(PIC[cur[0]]||'')} ${esc(ZH[cur[0]]||'')}`;$('soFb').textContent='';say(cur[0])};
  $('soB').onclick=e=>{const b=e.target.closest('[data-bin]');if(!b||!cur)return;const k=+b.dataset.bin;
    if(k===cur[1]){tot++;if(first)ok++;$('soOk').textContent=ok;$('soTot').textContent=tot;placed[k].push(cur[0]);nextW()}
    else{first=false;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');$('soFb').textContent='再聽一次，想想看是哪一種';say(cur[0])}};
  st.querySelectorAll('[data-si]').forEach(b=>b.onclick=()=>{si=+b.dataset.si;start()});
  $('soSay').onclick=()=>cur&&say(cur[0]);$('soNew').onclick=start;
  start();
}

/* ========== 拆音節 ========== */
function syllPool(L){let p=curWords(L).filter(w=>SYL3[w]);if(p.length<6)p=taughtTo(L.n).filter(w=>SYL3[w]);return p}
function actSyll(st,L){
  const pool=syllPool(L);
  let ok=0,tot=0,cur=null,cuts=new Set(),step=0,first=true,stress=null;
  st.innerHTML=`<div class="row">${scoreBar('sy',`<span>本輪還有 <span id="syLeft">-</span> 題</span>`)}<span class="spacer"></span><button class="pri" id="syNext">下一題</button><button id="sySay">唸</button><button id="syShow">看答案</button></div>
  <p class="muted" style="margin:0" id="syHint">第一步：點字母中間的空隙切開音節，再按「切好了」。</p>
  <div class="sylw en" id="syW"></div><div class="row center"><button class="pri" id="syGo">切好了</button></div>
  <div id="syFb" class="mid" style="text-align:center;min-height:1.3em"></div>
  <p class="muted" style="margin:0">口訣：先找母音，兩個子音中間切（VC|CV）；一個子音先切在它前面（V|CV），唸起來不像字就翻回（VC|V）；子音 + le 三個字母一起；二合字母、母音組合不拆開。</p>`;
  const ans=()=>{const s=sp(cur).split('|');const a=new Set();let k=0;s.slice(0,-1).forEach(p=>{k+=p.length;a.add(k)});return a};
  const parts=()=>{const o=[];let a=0;[...[...cuts].sort((x,y)=>x-y),cur.length].forEach(c=>{o.push(cur.slice(a,c));a=c});return o};
  const paint=()=>{if(!cur){$('syW').innerHTML='';return}
    if(step===0)$('syW').innerHTML=[...cur].map((ch,i)=>`${i?`<button class="gap ${cuts.has(i)?'on':''}" data-g="${i}" aria-label="在這裡切">${cuts.has(i)?'|':''}</button>`:''}<span class="ch">${esc(ch)}</span>`).join('');
    else{const s=SYL3[cur];$('syW').innerHTML=s.p.map((p,k)=>`<button class="sylb ${step===2&&k===s.s?'ok':''} ${step===2&&k===stress&&k!==s.s?'no':''}" data-k="${k}">${esc(p)}${step===2?`<small>${esc(s.t[k])}</small>`:''}</button>`).join('')}};
  const next=()=>{const key='sy'+L.n+S.scope;cur=draw(key,pool);$('syLeft').textContent=left(key);cuts=new Set();step=0;first=true;stress=null;
    $('syHint').textContent='第一步：點字母中間的空隙切開音節，再按「切好了」。';$('syGo').classList.remove('hide');$('syFb').innerHTML=`<span class="zh">${esc(ZH[cur]||'')}</span>`;paint();say(cur)};
  const toStress=()=>{step=1;$('syGo').classList.add('hide');$('syHint').textContent='第二步：哪一節唸得最重、最長？點那一節。';paint()};
  const finish=()=>{step=2;const s=SYL3[cur];tot++;if(first)ok++;$('syOk').textContent=ok;$('syTot').textContent=tot;paint();
    $('syFb').innerHTML=`<span class="en">${esc(spDot(cur))}</span>${WIPA[cur]?`　<span class="muted en">/${esc(WIPA[cur])}/</span>`:''}　<span class="zh">${esc(ZH[cur]||'')}</span><div class="muted" style="font-size:.7em">每一節下面是它的音節類型</div>`;$('syHint').textContent='完成。按「下一題」繼續。';say(cur)};
  $('syW').onclick=e=>{if(!cur)return;const g=e.target.closest('[data-g]');if(g&&step===0){const i=+g.dataset.g;cuts.has(i)?cuts.delete(i):cuts.add(i);paint();return}
    const b=e.target.closest('[data-k]');if(b&&step===1){const k=+b.dataset.k;stress=k;if(k===SYL3[cur].s)finish();else{first=false;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');say(cur)}}};
  $('syGo').onclick=()=>{if(!cur||step)return;const a=ans();const same=a.size===cuts.size&&[...a].every(x=>cuts.has(x));
    if(same){$('syFb').innerHTML=`切對了：<span class="en">${esc(parts().join(' | '))}</span>`;toStress()}
    else{first=false;$('syFb').textContent=cuts.size!==a.size?`這個字有 ${a.size+1} 個音節（${a.size+1} 個母音的聲音），再試一次`:'切的位置不對，再看看母音和子音';}};
  $('syNext').onclick=next;$('sySay').onclick=()=>cur&&say(cur);
  $('syShow').onclick=()=>{if(!cur||step===2)return;first=false;cuts=ans();finish()};
  if(!pool.length){st.innerHTML='<p class="muted">這一堂沒有多音節的字。</p>'}
}
