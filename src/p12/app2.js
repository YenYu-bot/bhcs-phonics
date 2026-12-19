/* ========== 字母卡（含老師錄音） ========== */
function letterCard(x){
  const has=!!store.get(recKey(x.l),null);
  return `<div class="card"><div class="big en" style="color:${x.vow?'var(--vow)':'var(--con)'}">${x.U}${x.l}</div><div>
    <dl class="facts"><dt>字母名</dt><dd>/${esc(x.name)}/</dd><dt>字母音</dt><dd>/${esc(x.snd)}/${x.vow?'　短音（長音就是字母名）':''}</dd><dt>口型</dt><dd class="mouth">${esc(MOUTH[x.l])}</dd></dl>
    <div class="row" style="margin-top:10px"><button data-say="${x.U}.">唸字母名</button><button class="pri" id="recPlay">播放字母音${has?'（老師錄音）':'（預設音）'}</button>${has?'<button id="defPlay">播放預設音</button>':''}</div>
    <div class="row rec-row"><button id="recGo">錄字母音</button><label class="btnlike" for="recFile">匯入錄音</label><input type="file" id="recFile" accept="audio/*" class="vh">${has?'<button id="recDel">刪除錄音</button>':''}<span class="muted">老師錄的音會取代預設音，刪除錄音就回到預設音</span></div>
    ${x.l==='x'?'<p class="muted">x 很少在字首，fox、box、taxi 的 x 在字尾或中間，唸 /ks/。</p>':''}${x.l==='q'?'<p class="muted">q 後面幾乎都有 u，qu 一起唸 /kw/。</p>':''}${x.l==='c'?'<p class="muted">c 這一段只教 /k/。</p>':''}${x.l==='g'?'<p class="muted">g 這一段只教 /g/。</p>':''}</div></div>
    <div class="wcards">${x.words.map(([w,p,z])=>`<button class="wc" data-say="${esc(w.replace('-',' '))}"><span class="pic">${picHTML(p)}</span><span class="en w">${hlInit(w,x.l)}</span><span class="zh">${esc(z)}</span></button>`).join('')}</div>`;
}
const hlInit=(w,l)=>{const i=w.indexOf(l);return i<0?esc(w):esc(w.slice(0,i))+`<span class="f">${esc(w[i])}</span>`+esc(w.slice(i+1))};
function actLetters(st,L){
  const list=L.n===8?LET:(L.n===7?['y','z']:L.letters.split('')).map(l=>LMAP[l]);
  const all=L.n===7?[...list,...LET.filter(x=>!'yz'.includes(x.l))]:list;
  let cur=list[0];
  st.innerHTML=`<div class="grid" id="lg">${all.map(x=>`<button data-l="${x.l}" class="en ${list.includes(x)?'':'dim'}" style="color:${x.vow?'var(--vow)':''}">${x.U}${x.l}</button>`).join('')}</div><div id="lc"></div>
  <div class="row"><button id="lPrev">上一個</button><button id="lNext">下一個</button><button id="lRand">隨機</button></div>`;
  const show=x=>{cur=x;$('lc').innerHTML=letterCard(x);st.querySelectorAll('#lg button').forEach(b=>b.classList.toggle('on',b.dataset.l===x.l));
    $('recPlay').onclick=()=>playRec(x.l);if($('defPlay'))$('defPlay').onclick=()=>playRec(x.l,true);
    $('recGo').onclick=e=>recToggle(x.l,e.target,()=>show(x));
    $('recFile').onchange=e=>{const f=e.target.files[0];if(f)saveBlob(x.l,f,()=>show(x))};
    if($('recDel'))$('recDel').onclick=()=>{store.del(recKey(x.l));toast('已刪除');show(x)}};
  $('lg').onclick=e=>{const b=e.target.closest('button');if(b)show(LMAP[b.dataset.l])};
  const step=d=>show(all[(all.indexOf(cur)+d+all.length)%all.length]);
  $('lPrev').onclick=()=>step(-1);$('lNext').onclick=()=>step(1);$('lRand').onclick=()=>show(pick(all));
  show(cur);
}
function actConfuse(st){
  st.innerHTML=`<div class="pairs">${CONF.map(([a,b,tip])=>`<div class="pair">${[a,b].map(l=>`<div><div class="L">${l}</div><button data-say="${LMAP[l].kw}">${picHTML(LMAP[l].pic)} ${LMAP[l].kw}</button><div class="muted">/${LMAP[l].snd}/</div></div>`).join('')}<p>${esc(tip)}</p></div>`).join('')}</div>
  <div class="row center"><button class="pri" id="cNext">隨機出一個字母</button><button id="cShow">公布關鍵字</button></div><div class="big en" id="cOut" style="text-align:center"></div><div id="cAns" class="mid" style="text-align:center"></div>`;
  let cur=null;const P=CONF.flatMap(p=>[p[0],p[1]]);
  $('cNext').onclick=()=>{cur=draw('conf',P);$('cOut').textContent=cur;$('cAns').textContent=''};
  $('cShow').onclick=()=>{if(!cur)return;const x=LMAP[cur];$('cAns').innerHTML=`${picHTML(x.pic)} <span class="en">${x.kw}</span>　/${esc(x.snd)}/`;say(x.kw)};
}

/* ========== 圖卡 ========== */
function actCards(st,L){
  const words=curWords(L).filter(w=>ZH[w]);
  const withPic=words.filter(w=>PIC[w]),noPic=words.filter(w=>!PIC[w]);const order=[...withPic,...noPic];
  let hide=store.get('cardHide',isSelf()?'none':'zh'),big=null,view=isSelf()?store.get('cardView','all'):store.get('cardView','one');
  st.innerHTML=`<div class="row">${[['one','一次一張'],['all','全部卡片']].map(([k,t])=>`<button data-cv="${k}">${t}</button>`).join('')}<span class="muted">　蓋住：</span>${[['none','都不蓋'],['en','英文'],['zh','中文'],['pic','圖']].map(([k,t])=>`<button data-h="${k}">${t}</button>`).join('')}<span class="spacer"></span><button class="pri" id="cdNext">下一張</button></div>
  <div id="cdBig"></div><div class="wcards" id="cdG"></div><p class="muted" style="margin:0">點卡片會唸出來，並打開蓋住的部分。上課投影預設一次一張、蓋住中文，學生先說再翻開。共 ${order.length} 張${noPic.length?`，其中 ${noPic.length} 張是沒有圖的動詞、形容詞等，只看中文`:''}。</p>`;
  const card=(w,open)=>`<button class="wc ${open?'open':''}" data-w="${esc(w)}">${PIC[w]?`<span class="pic ${hide==='pic'&&!open?'cov':''}">${picHTML(PIC[w])}</span>`:`<span class="pic zhp ${(hide==='pic'||hide==='zh')&&!open?'cov':''}">${esc(ZH[w]||'')}</span>`}<span class="en w ${hide==='en'&&!open?'cov':''}">${esc(w)}</span>${PIC[w]?`<span class="zh ${hide==='zh'&&!open?'cov':''}">${esc(ZH[w])}</span>`:''}</button>`;
  const drawG=()=>{if(view==='one'&&!big&&order.length)big=draw('cards'+L.n+S.scope,order);$('cdG').innerHTML=view==='all'?order.map(w=>card(w,false)).join(''):'';st.querySelectorAll('[data-h]').forEach(b=>b.classList.toggle('on',b.dataset.h===hide));st.querySelectorAll('[data-cv]').forEach(b=>b.classList.toggle('on',b.dataset.cv===view));$('cdNext').textContent=view==='one'?'下一張':'隨機一張放大';
    $('cdBig').innerHTML=big?`<div class="bigcard">${card(big,false)}</div>`:''};
  st.onclick=e=>{const v=e.target.closest('[data-cv]');if(v){view=v.dataset.cv;store.set('cardView',view);if(view==='all')big=null;drawG();return}
    const h=e.target.closest('[data-h]');if(h){hide=h.dataset.h;store.set('cardHide',hide);drawG();return}
    const c=e.target.closest('[data-w]');if(c){c.classList.add('open');c.querySelectorAll('.cov').forEach(z=>z.classList.remove('cov'));sayW(c.dataset.w)}};
  $('cdNext').onclick=()=>{big=draw('cards'+L.n+S.scope,order);drawG();sayW(big)};
  drawG();
}

/* ========== 寫字板 ========== */
function actWrite(st,L){
  const targets=L.b===1?curLetters(L).map(l=>({t:l.toUpperCase()+l,say:l.toUpperCase()+'.'})).concat(curLetters(L).length<=4?b1Words(curLetters(L)).filter(w=>w.length<=6&&!w.includes('-')).map(w=>({t:w,say:w})):[])
    :curWords(L).filter(w=>w.length<=6).map(w=>({t:w,say:w}));
  let cur=targets[0],guide=true,width=+store.get('pen',8);
  st.innerHTML=`<div class="chips" id="wT">${targets.map((x,i)=>`<button data-ti="${i}" class="en">${esc(x.t)}</button>`).join('')}</div>
  <div class="row"><button id="wPrev">上一個</button><button id="wNext">下一個</button><button id="wSay">唸</button><button id="wGuide">描字底線 開</button>
  <label for="wPen">筆的粗細</label><select id="wPen"><option value="5">細</option><option value="8">中</option><option value="13">粗</option></select><span class="spacer"></span><button class="pri" id="wClear">擦掉重寫</button></div>
  <div class="pad" id="pad"><canvas id="cvG"></canvas><canvas id="cvI"></canvas></div>
  <p class="muted" style="margin:0">用手指、觸控筆或滑鼠寫。四線格：大寫和 b、d、h、k、l 寫到最上面一條，小寫的身體寫在中間兩條線之間，g、j、p、q、y 的尾巴往下到最下面一條。關掉「描字底線」就是聽音默寫。</p>`;
  $('wPen').value=String(width);
  const pad=$('pad'),G=$('cvG'),I=$('cvI');let W=0,H=0,dpr=1;
  const ink=()=>getComputedStyle(document.body).color;
  function size(){dpr=window.devicePixelRatio||1;W=pad.clientWidth||800;H=Math.round(Math.min(360,Math.max(220,W*.32)));
    for(const c of [G,I]){c.width=W*dpr;c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px';c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)}pad.style.height=H+'px';drawGuide()}
  function drawGuide(){const g=G.getContext('2d');g.clearRect(0,0,W,H);const y=[.14,.38,.62,.86].map(f=>f*H);
    g.lineWidth=2;y.forEach((yy,k)=>{g.strokeStyle=k===2?'#ff4f5e':'rgba(120,135,180,.8)';g.setLineDash(k===1?[10,8]:[]);g.beginPath();g.moveTo(0,yy);g.lineTo(W,yy);g.stroke()});g.setLineDash([]);
    if(!guide)return;g.font='100px Andika, sans-serif';const m=g.measureText('H');const asc=m.actualBoundingBoxAscent||70;let fz=100*(y[2]-y[0])*.97/asc;
    g.font=`${fz}px Andika, sans-serif`;const tw=g.measureText(cur.t).width;if(tw>W*.9)fz*=W*.9/tw;
    g.font=`${fz}px Andika, sans-serif`;g.fillStyle='rgba(120,135,180,.28)';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(cur.t,W/2,y[2])}
  const clear=()=>{I.getContext('2d').clearRect(0,0,W,H)};
  let drawing=false,last=null;
  const pos=e=>{const r=I.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  I.onpointerdown=e=>{drawing=true;last=pos(e);I.setPointerCapture?.(e.pointerId);const c=I.getContext('2d');c.fillStyle=ink();c.beginPath();c.arc(last[0],last[1],width/2,0,7);c.fill()};
  I.onpointermove=e=>{if(!drawing)return;const p=pos(e),c=I.getContext('2d');c.strokeStyle=ink();c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...last);c.lineTo(...p);c.stroke();last=p};
  I.onpointerup=I.onpointercancel=()=>{drawing=false};
  const show=x=>{cur=x;st.querySelectorAll('[data-ti]').forEach(b=>b.classList.toggle('on',targets[+b.dataset.ti]===x));clear();drawGuide()};
  $('wT').onclick=e=>{const b=e.target.closest('[data-ti]');if(b)show(targets[+b.dataset.ti])};
  const step=d=>show(targets[(targets.indexOf(cur)+d+targets.length)%targets.length]);
  $('wPrev').onclick=()=>step(-1);$('wNext').onclick=()=>step(1);$('wSay').onclick=()=>say(cur.say);
  $('wGuide').onclick=e=>{guide=!guide;e.target.textContent='描字底線 '+(guide?'開':'關');drawGuide()};
  $('wPen').onchange=e=>{width=+e.target.value;store.set('pen',width)};
  $('wClear').onclick=clear;
  size();show(cur);document.fonts?.ready?.then(()=>{if(document.body.contains(G))drawGuide()});
  const ro=window.ResizeObserver?new ResizeObserver(()=>{if(!document.body.contains(pad))return ro.disconnect();if(Math.abs(pad.clientWidth-W)>4)size()}):null;ro?.observe(pad);
}

/* ========== 連連看 ========== */
function actMatch(st,L){
  const modes=L.b===1?[['case','大寫 ↔ 小寫'],['picL','圖 ↔ 開頭字母'],['zh','英文 ↔ 中文']]:[['pic','圖 ↔ 英文'],['zh','英文 ↔ 中文']];
  let mode=store.get('matchMode'+L.b,modes[0][0]);if(!modes.some(m=>m[0]===mode))mode=modes[0][0];
  let pairs=[],sel=null,done=0,miss=0,lines=[];
  st.innerHTML=`<div class="row">${modes.map(([k,t])=>`<button data-mm="${k}">${t}</button>`).join('')}<span class="spacer"></span><div class="score"><span class="g">連對 <span id="mOk">0</span></span><span>連錯 <span id="mMiss">0</span></span></div><button class="pri" id="mNext">下一輪</button></div>
  <div class="mt" id="mt"><div class="mcol" id="mL"></div><svg class="mline" id="mSvg"></svg><div class="mcol" id="mR"></div></div>
  <p class="muted" style="margin:0">先點左邊一個，再點右邊和它配對的。配對成功會畫一條線並唸出來。</p>`;
  function build(){
    const N=6;let items;
    if(mode==='case'){items=drawN('mc'+L.n+S.scope,curLetters(L),Math.min(N,curLetters(L).length)).map(l=>({a:l.toUpperCase(),b:l,say:l.toUpperCase()+'.',ac:'en',bc:'en'}))}
    else if(mode==='picL'){const ls=drawN('mpl'+L.n+S.scope,curLetters(L).filter(l=>l!=='x'),Math.min(N,curLetters(L).filter(l=>l!=='x').length));items=ls.map(l=>{const w=pick(B1W[l]);return {a:picHTML(w[1]),b:l,say:w[0].replace('-',' '),ac:'p',bc:'en',raw:1}})}
    else if(mode==='pic'){const pool=curWords(L).filter(w=>PIC[w]);items=drawN('mp'+L.n+S.scope,pool,Math.min(N,pool.length),w=>PIC[w]).map(w=>({a:picHTML(PIC[w]),b:w,say:w,ac:'p',bc:'en',raw:1}))}
    else{const pool=curWords(L).filter(w=>ZH[w]);items=drawN('mz'+L.n+S.scope,pool,Math.min(N,pool.length),w=>ZH[w]).map(w=>({a:w,b:ZH[w],say:w.replace('-',' '),ac:'en',bc:'zhs'}))}
    pairs=items.map((x,i)=>({...x,id:i}));sel=null;done=0;lines=[];
    const R=shuf(pairs);
    $('mL').innerHTML=pairs.map(p=>`<button data-ml="${p.id}" class="${p.ac}">${p.raw?p.a:esc(p.a)}</button>`).join('');
    $('mR').innerHTML=R.map(p=>`<button data-mr="${p.id}" class="${p.bc}">${esc(p.b)}</button>`).join('');
    drawLines();st.querySelectorAll('[data-mm]').forEach(b=>b.classList.toggle('on',b.dataset.mm===mode));
  }
  function drawLines(){const svg=$('mSvg'),box=$('mt').getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
    svg.innerHTML=lines.map(id=>{const a=st.querySelector(`[data-ml="${id}"]`).getBoundingClientRect(),b=st.querySelector(`[data-mr="${id}"]`).getBoundingClientRect();
      return `<line x1="${a.right-box.left}" y1="${a.top+a.height/2-box.top}" x2="${b.left-box.left}" y2="${b.top+b.height/2-box.top}"/>`}).join('')}
  $('mt').onclick=e=>{const l=e.target.closest('[data-ml]'),r=e.target.closest('[data-mr]');
    if(l&&!l.classList.contains('ok')){st.querySelectorAll('[data-ml]').forEach(b=>b.classList.remove('sel'));l.classList.add('sel');sel=+l.dataset.ml;return}
    if(r&&!r.classList.contains('ok')){if(sel==null){toast('先點左邊');return}const id=+r.dataset.mr;
      if(id===sel){r.classList.add('ok');st.querySelector(`[data-ml="${id}"]`).classList.add('ok');st.querySelector(`[data-ml="${id}"]`).classList.remove('sel');lines.push(id);done++;$('mOk').textContent=+$('mOk').textContent+1;say(pairs[id].say);sel=null;drawLines();if(done===pairs.length)setTimeout(()=>toast('這一輪全部連完了！按「下一輪」'),500)}
      else{miss++;$('mMiss').textContent=miss;r.classList.remove('no');void r.offsetWidth;r.classList.add('no')}}};
  st.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{mode=b.dataset.mm;store.set('matchMode'+L.b,mode);build()});
  $('mNext').onclick=build;
  build();
  const mt=$('mt');const ro=window.ResizeObserver?new ResizeObserver(()=>{if(!document.body.contains(mt))return ro.disconnect();drawLines()}):null;ro?.observe(mt);
}

/* ========== 聽音找字母 ========== */
function actHearL(st,L){
  const letters=curLetters(L);let mode=store.get('hearLMode','word');
  let ok=0,tot=0,cur=null,done=false,first=true;
  st.innerHTML=`<div class="row"><button data-hm="word">聽單字，找開頭字母</button><button data-hm="name">聽字母名，找字母</button><span class="spacer"></span>${scoreBar('h',`<span>本輪還有 <span id="hLeft">-</span> 題</span>`)}</div>
  <div class="row"><button class="pri" id="hNext">下一題</button><button id="hAgain">再唸一次</button></div>
  <div class="opts" id="hOpts"><p class="muted">按「下一題」開始。</p></div><div id="hFb" class="mid" style="text-align:center;min-height:1.3em"></div>`;
  const setMode=()=>st.querySelectorAll('[data-hm]').forEach(b=>b.classList.toggle('on',b.dataset.hm===mode));
  const sayCur=()=>{if(!cur)return;mode==='word'?sayW(cur.w):say(cur.l.toUpperCase()+'.')};
  const next=()=>{
    const key='hl'+mode+L.n+S.scope;
    if(mode==='word'){const ws=b1Words(letters.filter(l=>l!=='x'));const w=draw(key,ws);cur={w,l:w[0]}}
    else{const l=draw(key,letters);cur={l}}
    $('hLeft').textContent=left(key);done=false;first=true;
    let others=letters.filter(l=>l!==cur.l&&!(mode==='word'&&l==='x'));if(others.length<3)others=[...others,...shuf(LET.map(x=>x.l).filter(l=>l!==cur.l&&!others.includes(l)&&l!=='x'))].slice(0,3);
    const opts=shuf([cur.l,...shuf(others).slice(0,3)]);
    $('hOpts').innerHTML=opts.map(l=>`<button data-o="${l}" class="en">${mode==='name'?l.toUpperCase()+l:l}</button>`).join('');$('hFb').textContent='';sayCur()};
  $('hOpts').onclick=e=>{const b=e.target.closest('[data-o]');if(!b||done)return;
    if(b.dataset.o===cur.l){b.classList.add('ok');done=true;tot++;if(first)ok++;$('hOk').textContent=ok;$('hTot').textContent=tot;
      if(cur.w){const p=PIC[cur.w];$('hFb').innerHTML=`${picHTML(p)} <span class="en">${hlInit(cur.w,cur.l)}</span> <span class="zh">${esc(ZH[cur.w])}</span>`}else $('hFb').innerHTML=`<span class="en">${cur.l.toUpperCase()}${cur.l}</span>　字母音 /${esc(SND[cur.l])}/`}
    else{first=false;b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}};
  st.querySelectorAll('[data-hm]').forEach(b=>b.onclick=()=>{mode=b.dataset.hm;store.set('hearLMode',mode);setMode();cur=null;$('hOpts').innerHTML='<p class="muted">按「下一題」開始。</p>';$('hFb').textContent=''});
  $('hNext').onclick=next;$('hAgain').onclick=sayCur;setMode();
}

/* ========== 聽音找圖 ========== */
function actHearP(st,L){
  const pool=curWords(L).filter(w=>PIC[w]);
  let ok=0,tot=0,cur=null,done=false,first=true;
  st.innerHTML=`<div class="row">${scoreBar('p',`<span>本輪還有 <span id="pLeft">${pool.length}</span> 題</span>`)}<span class="spacer"></span><button class="pri" id="pNext">下一題</button><button id="pAgain">再唸一次</button></div>
  <p class="muted" style="margin:0">聽一個字，點出對的圖。</p><div class="opts pics" id="pOpts"><p class="muted">按「下一題」開始。</p></div><div id="pFb" class="mid" style="text-align:center;min-height:1.3em"></div>`;
  const next=()=>{const key='hp'+L.n+S.scope;cur=draw(key,pool);$('pLeft').textContent=left(key);done=false;first=true;
    const others=shuf(pool.filter(w=>w!==cur&&PIC[w]!==PIC[cur]));const ch=[];for(const w of others){if(!ch.some(z=>PIC[z]===PIC[w]))ch.push(w);if(ch.length===3)break}
    const opts=shuf([cur,...ch]);$('pOpts').innerHTML=opts.map(w=>`<button data-o="${esc(w)}" aria-label="${esc(ZH[w])}">${picHTML(PIC[w])}</button>`).join('');$('pFb').textContent='';sayW(cur)};
  $('pOpts').onclick=e=>{const b=e.target.closest('[data-o]');if(!b||done)return;
    if(b.dataset.o===cur){b.classList.add('ok');done=true;tot++;if(first)ok++;$('pOk').textContent=ok;$('pTot').textContent=tot;$('pFb').innerHTML=`<span class="en">${esc(cur)}</span> <span class="zh">${esc(ZH[cur])}</span>`}
    else{first=false;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sayW(cur)}};
  $('pNext').onclick=next;$('pAgain').onclick=()=>cur&&sayW(cur);
}

/* ========== 快閃 ========== */
function actFlash(st,L){
  const sightMode=S.a==='sight';const b1=L.b===1&&!sightMode;
  let fm=store.get('flashMode','both');
  const pool=sightMode?SIGHT:b1?curLetters(L):curWords(L);
  let list=shuf(pool),i=0,timer=null,showZh=false;
  st.innerHTML=`<div class="row"><button id="fPrev">上一張</button><button class="pri" id="fNext">下一張</button><button id="fSay">唸</button>${b1?`<select id="fMode" aria-label="顯示"><option value="both">Aa</option><option value="U">只顯示大寫</option><option value="l">只顯示小寫</option></select>`:`<button id="fZh">中文 關</button>`}<span class="spacer"></span><label for="fSec">自動換卡</label><select id="fSec"><option value="0">不自動</option><option value="2">2 秒</option><option value="3" selected>3 秒</option><option value="5">5 秒</option></select><button id="fAuto">開始</button><button id="fShuf">洗牌</button></div>
  <div class="big en" id="fW" style="text-align:center;padding:4vh 0 1vh;${sightMode?'color:var(--sight)':''}"></div><div class="mid" id="fZ" style="text-align:center;min-height:1.2em"></div><p class="muted" style="text-align:center;margin:0" id="fPos"></p>
  ${sightMode?'<p class="muted" style="text-align:center;margin:0">高頻字整字認，不拆音。</p>':''}${b1?'<p class="muted" style="text-align:center;margin:0">學生先說字母名，再說字母音。字母音可按字母卡的「播放字母音」，或由老師示範。</p>':''}`;
  const disp=x=>!b1?x:fm==='U'?x.toUpperCase():fm==='l'?x:x.toUpperCase()+x;
  const show=()=>{$('fW').textContent=disp(list[i]);$('fZ').textContent=showZh&&!b1?(ZH[list[i]]||''):'';$('fPos').textContent=`${i+1} / ${list.length}`};
  const step=d=>{i=(i+d+list.length)%list.length;show()};
  const stop=()=>{clearInterval(timer);timer=null;$('fAuto').textContent='開始'};
  $('fPrev').onclick=()=>step(-1);$('fNext').onclick=()=>step(1);$('fSay').onclick=()=>b1?say(list[i].toUpperCase()+'.'):say(list[i]);
  if(b1){$('fMode').value=fm;$('fMode').onchange=e=>{fm=e.target.value;store.set('flashMode',fm);show()}}else $('fZh').onclick=e=>{showZh=!showZh;e.target.textContent='中文 '+(showZh?'開':'關');show()};
  $('fShuf').onclick=()=>{list=shuf(pool);i=0;show()};
  $('fAuto').onclick=()=>{if(timer)return stop();const sec=+$('fSec').value;if(!sec){toast('先選要幾秒換一張');return}timer=setInterval(()=>{if(!document.body.contains($('fW')))return clearInterval(timer);step(1)},sec*1000);$('fAuto').textContent='暫停'};
  show();
}
