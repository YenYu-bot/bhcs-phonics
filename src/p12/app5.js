/* ========== 聽音拼寫 ========== */
function actSpell(st,L){
  const b1=L.b===1;const letters=b1?curLetters(L):[];
  const words=b1?[]:curWords(L).filter(w=>/^[a-z]+$/.test(w)&&!SIGHT.includes(w)&&w.length<=6);
  let mode=b1?'snd':store.get('spellMode','word');if(!b1&&!['word','snd'].includes(mode))mode='word';
  const sndLetters=b1?letters:lettersTo(8);
  let hint=store.get('spellHint',false),ok=0,tot=0,cur=null,done=false,first=true,slots=[],tiles=[];
  st.innerHTML=`<div class="row">${b1?'<b>聽字母音，點出字母</b>':'<button data-sm="word">聽單字，拼出整個字</button><button data-sm="snd">聽字母音，點出字母</button>'}<span class="spacer"></span>${scoreBar('sp',`<span>本輪還有 <span id="spLeft">-</span> 題</span>`)}</div>
  <div class="row"><button class="pri" id="spNext">下一題</button><button id="spAgain">再聽一次</button><button id="spClear" class="${b1?'hide':''}">清除</button><button id="spShow">看答案</button>${b1?'':'<button id="spHint">圖片提示</button>'}</div>
  <div id="spPic" class="mid" style="text-align:center;min-height:1.2em"></div>
  <div class="slots en" id="spSlots"></div>
  <div class="opts tiles" id="spTiles"><p class="muted">按「下一題」開始。學生也可以用鍵盤打字。</p></div>
  <div id="spFb" class="mid" style="text-align:center;min-height:1.3em"></div>`;
  const setBtns=()=>{st.querySelectorAll('[data-sm]').forEach(b=>b.classList.toggle('on',b.dataset.sm===mode));if($('spHint'))$('spHint').classList.toggle('on',hint)};
  const sayCur=()=>{if(!cur)return;cur.w?sayW(cur.w):playRec(cur.l)};
  const fb=()=>cur.w?`${picHTML(PIC[cur.w]||'')} <span class="en">${esc(cur.w)}</span> <span class="zh">${esc(ZH[cur.w]||'')}</span>`:`<span class="en">${cur.l.toUpperCase()}${cur.l}</span>　字母音 /${esc(SND[cur.l])}/${/[ck]/.test(cur.l)?'（c 和 k 這個音一樣，兩個都對）':''}`;
  const showPic=()=>{$('spPic').innerHTML=cur&&cur.w&&hint&&!done?picHTML(PIC[cur.w]||''):''};
  const paint=()=>{
    if(cur.w){$('spSlots').innerHTML=slots.map((s,i)=>`<button data-s="${i}" class="slot ${s==null?'':(s.bad?'no':(done?'ok':''))}">${s==null?'':esc(tiles[s.t])}</button>`).join('')}
    else $('spSlots').innerHTML='';
    const used=new Set(slots.filter(Boolean).map(s=>s.t));
    $('spTiles').innerHTML=tiles.map((t,i)=>`<button data-t="${i}" class="en" ${used.has(i)||done?'disabled':''}>${esc(t)}</button>`).join('');showPic()};
  const next=()=>{
    const key='sp'+mode+L.n+S.scope;done=false;first=true;$('spFb').textContent='';
    if(mode==='word'&&!b1){
      const w=draw(key,words);cur={w};
      const vow=[...'aeiou'].filter(v=>!w.includes(v)),con=[...'bcdfghjklmnprstvwz'].filter(c=>!w.includes(c));
      tiles=shuf([...w,...shuf(vow).slice(0,1),...shuf(con).slice(0,2)]);slots=Array(w.length).fill(null);
    }else{const l=draw(key,sndLetters);cur={l};tiles=b1?[...letters]:shuf([l,...shuf(sndLetters.filter(x=>x!==l&&!(x+l==='ck'||x+l==='kc'))).slice(0,5)]).sort();slots=[]}
    $('spLeft').textContent=left(key);paint();sayCur()};
  const score=()=>{tot++;if(first)ok++;$('spOk').textContent=ok;$('spTot').textContent=tot};
  const check=()=>{
    if(slots.some(s=>s==null))return;
    const bad=slots.map((s,i)=>tiles[s.t]!==cur.w[i]);
    if(bad.some(Boolean)){first=false;slots.forEach((s,i)=>s.bad=bad[i]);paint();$('spFb').textContent='紅色的字母不對，點一下拿掉再試。'}
    else{done=true;score();paint();$('spFb').innerHTML=fb()}};
  const putTile=i=>{if(done||!cur)return;
    if(cur.l){if(tiles[i]===cur.l||tiles[i]+cur.l==='ck'||tiles[i]+cur.l==='kc'){done=true;score();paint();const b=$('spTiles').querySelector(`[data-t="${i}"]`);b.disabled=false;b.classList.add('ok');$('spFb').innerHTML=fb()}
      else{first=false;const b=$('spTiles').querySelector(`[data-t="${i}"]`);b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}return}
    const k=slots.indexOf(null);if(k<0)return;slots[k]={t:i,bad:false};$('spFb').textContent='';paint();check()};
  const popSlot=k=>{if(done||!cur||!cur.w||slots[k]==null)return;slots[k]=null;paint()};
  $('spTiles').onclick=e=>{const b=e.target.closest('[data-t]');if(b&&!b.disabled)putTile(+b.dataset.t)};
  $('spSlots').onclick=e=>{const b=e.target.closest('[data-s]');if(b)popSlot(+b.dataset.s)};
  $('spNext').onclick=next;$('spAgain').onclick=sayCur;
  $('spClear').onclick=()=>{if(!cur||done||!cur.w)return;slots=slots.map(()=>null);paint()};
  $('spShow').onclick=()=>{if(!cur)return;first=false;if(cur.w){slots=[...cur.w].map(ch=>({t:tiles.indexOf(ch),bad:false}));}done=true;paint();if(cur.w)$('spSlots').innerHTML=[...cur.w].map(ch=>`<button class="slot ok">${esc(ch)}</button>`).join('');$('spFb').innerHTML=fb()};
  if($('spHint'))$('spHint').onclick=()=>{hint=!hint;store.set('spellHint',hint);setBtns();showPic()};
  st.querySelectorAll('[data-sm]').forEach(b=>b.onclick=()=>{mode=b.dataset.sm;store.set('spellMode',mode);setBtns();cur=null;$('spSlots').innerHTML='';$('spPic').innerHTML='';$('spTiles').innerHTML='<p class="muted">按「下一題」開始。</p>';$('spFb').textContent=''});
  const tilesEl=$('spTiles');const onKey=e=>{if(!document.body.contains(tilesEl)){document.removeEventListener('keydown',onKey);return}
    if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!cur||stageEl()?.classList.contains("nosnd"))return;const k=e.key.toLowerCase();
    if(k==='enter'){(done?next:sayCur)();e.preventDefault();return}
    if(k==='backspace'&&cur.w){for(let j=slots.length-1;j>=0;j--)if(slots[j]!=null){popSlot(j);break}e.preventDefault();return}
    if(/^[a-z]$/.test(k)){const used=new Set(slots.filter(Boolean).map(s=>s.t));const i=tiles.findIndex((t,j)=>t===k&&!used.has(j));if(i>=0)putTile(i);else if(!done)$('spFb').textContent=`這一題的字母裡沒有 ${k}。`}};
  document.addEventListener('keydown',onKey);setBtns();
}
