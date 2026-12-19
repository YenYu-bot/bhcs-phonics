/* ========== 聽音拼寫 ========== */
function actSpell(st,L){
  const words=curWords(L).filter(w=>/^[a-z]+$/.test(w)&&!isSight(w,40)&&w.length<=10);
  const pats=words.filter(w=>PAT[w]);
  const sndIds=(L.snd.length?L.snd:Object.keys(SOUNDS).filter(id=>SOUNDS[id].n<=L.n)).filter(id=>SOUNDS[id].clips.length);
  const sndAll=Object.keys(SOUNDS).filter(id=>SOUNDS[id].n<=L.n&&SOUNDS[id].clips.length);
  const MODES=[['word','聽單字，拼出整個字'],...(pats.length>=3?[['pat','聽單字，選對的拼法']]:[]),...(sndIds.length&&sndAll.length>=4?[['snd','聽聲音，選拼法']]:[])];
  let mode=store.get('spellMode3','word');if(!MODES.some(m=>m[0]===mode))mode='word';
  let hint=store.get('spellHint',false),ok=0,tot=0,cur=null,done=false,first=true,slots=[],tiles=[],opts=[];
  st.innerHTML=`<div class="row">${MODES.map(([k,t])=>`<button data-sm="${k}">${t}</button>`).join('')}<span class="spacer"></span>${scoreBar('sp',`<span>本輪還有 <span id="spLeft">-</span> 題</span>`)}</div>
  <div class="row"><button class="pri" id="spNext">下一題</button><button id="spAgain">再聽一次</button><button id="spClear">清除</button><button id="spShow">看答案</button><button id="spHint">圖和中文提示</button></div>
  <div id="spPic" class="mid" style="text-align:center;min-height:1.2em"></div>
  <div class="slots en" id="spSlots"></div>
  <div class="opts tiles" id="spTiles"><p class="muted">按「下一題」開始。拼整個字時，學生也可以用鍵盤打字。</p></div>
  <div id="spFb" class="mid" style="text-align:center;min-height:1.3em"></div>`;
  const setBtns=()=>{st.querySelectorAll('[data-sm]').forEach(b=>b.classList.toggle('on',b.dataset.sm===mode));$('spHint').classList.toggle('on',hint);$('spClear').classList.toggle('hide',mode!=='word')};
  const sayCur=()=>{if(!cur)return;cur.w?sayW(cur.w):playSound(cur.id)};
  const sndOf=id=>SOUNDS[id].clips.join('+');
  const fb=()=>cur.w?`${picHTML(PIC[cur.w]||'')} <span class="en">${esc(spDot(cur.w))}</span> <span class="zh">${esc(ZH[cur.w]||'')}</span>`
    :`<span class="en">${esc(SOUNDS[cur.id].d)}</span>　/${esc(SOUNDS[cur.id].ipa)}/　${SOUNDS[cur.id].kw.slice(0,3).map(w=>`<span class="en">${esc(w)}</span>`).join('、')}${cur.same.length>1?`<div class="muted" style="font-size:.7em">${cur.same.map(id=>esc(SOUNDS[id].d)).join('、')} 是同一個音，都算對</div>`:''}`;
  /* 同音字一定給中文，學生才知道要拼哪一個 */
  const showPic=()=>{if(!cur||!cur.w||done){$('spPic').innerHTML='';return}const must=HOMO[cur.w]||mode==='pat';
    $('spPic').innerHTML=(hint||must)?`${hint?picHTML(PIC[cur.w]||''):''} <span class="zh">${esc(ZH[cur.w]||'')}</span>${HOMO[cur.w]&&mode==='word'?'<span class="muted">（有同音字，看中文）</span>':''}`:''};
  const sylGroups=w=>{const s=sp(w).split('|');const g=[];let k=0;s.forEach(p=>{g.push([k,k+p.length]);k+=p.length});return g};
  const paint=()=>{
    if(mode==='word'&&cur){const used=new Set(slots.filter(Boolean).map(s=>s.t));
      $('spSlots').innerHTML=sylGroups(cur.w).map(([a,b])=>`<span class="syl">${slots.slice(a,b).map((s,j)=>{const i=a+j;return `<button data-s="${i}" class="slot ${s==null?'':(s.bad?'no':(done?'ok':''))}">${s==null?'':esc(tiles[s.t])}</button>`}).join('')}</span>`).join('');
      $('spTiles').innerHTML=tiles.map((t,i)=>`<button data-t="${i}" class="en" ${used.has(i)||done?'disabled':''}>${esc(t)}</button>`).join('')}
    else if(cur){$('spSlots').innerHTML='';$('spTiles').innerHTML=opts.map((o,i)=>`<button data-o="${i}" class="en ${o.cls||''}">${esc(o.t)}</button>`).join('')}
    showPic()};
  const next=()=>{
    const key='sp'+mode+L.n+S.scope;done=false;first=true;$('spFb').textContent='';
    if(mode==='word'){const w=draw(key,words);cur={w};
      const vow=[...'aeiou'].filter(v=>!w.includes(v)),con=[...'bcdfghklmnprstw'].filter(c=>!w.includes(c));
      tiles=shuf([...w,...shuf(vow).slice(0,1),...shuf(con).slice(0,2)]);slots=Array(w.length).fill(null)}
    else if(mode==='pat'){const w=draw(key,pats);cur={w};const alts=shuf(PAT[w][1]).slice(0,3);opts=shuf([w,...alts]).map(t=>({t,ok:t===w}))}
    else{const id=draw(key,sndIds);const same=sndAll.filter(x=>sndOf(x)===sndOf(id));
      const seen=new Set([SOUNDS[id].d]);const others=[];for(const x of shuf(sndAll)){const d=SOUNDS[x].d;if(sndOf(x)!==sndOf(id)&&!seen.has(d)){seen.add(d);others.push(x)}if(others.length===3)break}
      cur={id,same};opts=shuf([id,...others]).map(x=>({t:SOUNDS[x].d,ok:sndOf(x)===sndOf(id)}))}
    $('spLeft').textContent=left(key);paint();sayCur()};
  const score=()=>{tot++;if(first)ok++;$('spOk').textContent=ok;$('spTot').textContent=tot};
  const check=()=>{
    if(slots.some(s=>s==null))return;
    const bad=slots.map((s,i)=>tiles[s.t]!==cur.w[i]);
    if(bad.some(Boolean)){first=false;slots.forEach((s,i)=>s.bad=bad[i]);paint();$('spFb').textContent='紅色的字母不對，點一下拿掉再試。'}
    else{done=true;score();paint();$('spFb').innerHTML=fb()}};
  const putTile=i=>{if(done||!cur||mode!=='word')return;const k=slots.indexOf(null);if(k<0)return;slots[k]={t:i,bad:false};$('spFb').textContent='';paint();check()};
  const popSlot=k=>{if(done||!cur||mode!=='word'||slots[k]==null)return;slots[k]=null;paint()};
  const pickOpt=i=>{if(done||!cur)return;const b=$('spTiles').querySelector(`[data-o="${i}"]`);
    if(opts[i].ok){done=true;score();opts[i].cls='ok';paint();$('spFb').innerHTML=fb()}
    else{first=false;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sayCur()}};
  $('spTiles').onclick=e=>{const b=e.target.closest('[data-t]');if(b&&!b.disabled){putTile(+b.dataset.t);return}const o=e.target.closest('[data-o]');if(o)pickOpt(+o.dataset.o)};
  $('spSlots').onclick=e=>{const b=e.target.closest('[data-s]');if(b)popSlot(+b.dataset.s)};
  $('spNext').onclick=next;$('spAgain').onclick=sayCur;
  $('spClear').onclick=()=>{if(!cur||done||mode!=='word')return;slots=slots.map(()=>null);paint()};
  $('spShow').onclick=()=>{if(!cur||done)return;first=false;done=true;
    if(mode==='word'){paint();$('spSlots').innerHTML=sylGroups(cur.w).map(([a,b])=>`<span class="syl">${[...cur.w.slice(a,b)].map(ch=>`<button class="slot ok">${esc(ch)}</button>`).join('')}</span>`).join('')}
    else{opts.forEach(o=>{if(o.ok)o.cls='ok'});paint()}
    $('spFb').innerHTML=fb()};
  $('spHint').onclick=()=>{hint=!hint;store.set('spellHint',hint);setBtns();showPic()};
  st.querySelectorAll('[data-sm]').forEach(b=>b.onclick=()=>{mode=b.dataset.sm;store.set('spellMode3',mode);setBtns();cur=null;$('spSlots').innerHTML='';$('spPic').innerHTML='';$('spTiles').innerHTML='<p class="muted">按「下一題」開始。</p>';$('spFb').textContent=''});
  const tilesEl=$('spTiles');const onKey=e=>{if(!document.body.contains(tilesEl)){document.removeEventListener('keydown',onKey);return}
    if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!cur||stageEl()?.classList.contains("nosnd"))return;const k=e.key.toLowerCase();
    if(k==='enter'){(done?next:sayCur)();e.preventDefault();return}
    if(mode!=='word')return;
    if(k==='backspace'){for(let j=slots.length-1;j>=0;j--)if(slots[j]!=null){popSlot(j);break}e.preventDefault();return}
    if(/^[a-z]$/.test(k)){const used=new Set(slots.filter(Boolean).map(s=>s.t));const i=tiles.findIndex((t,j)=>t===k&&!used.has(j));if(i>=0)putTile(i);else if(!done)$('spFb').textContent=`這一題的字母裡沒有 ${k}。`}};
  document.addEventListener('keydown',onKey);setBtns();
}
