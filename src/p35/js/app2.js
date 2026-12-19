/* ========== 圖卡 ========== */
function actCards(st,L){
  const words=curWords(L).filter(w=>ZH[w]);
  const withPic=words.filter(w=>PIC[w]),noPic=words.filter(w=>!PIC[w]);const order=[...withPic,...noPic];
  let hide=store.get('cardHide',isSelf()?'none':'zh'),big=null,view=isSelf()?store.get('cardView','all'):store.get('cardView','one');
  st.innerHTML=`<div class="row">${[['one','一次一張'],['all','全部卡片']].map(([k,t])=>`<button data-cv="${k}">${t}</button>`).join('')}<span class="muted">　蓋住：</span>${[['none','都不蓋'],['en','英文'],['zh','中文'],['pic','圖']].map(([k,t])=>`<button data-h="${k}">${t}</button>`).join('')}<span class="spacer"></span><button class="pri" id="cdNext">下一張</button></div>
  <div id="cdBig"></div><div class="wcards" id="cdG"></div><p class="muted" style="margin:0">點卡片會唸出來，並打開蓋住的部分。上課投影預設一次一張、蓋住中文，學生先說再翻開。共 ${order.length} 張${noPic.length?`，其中 ${noPic.length} 張是沒有圖的動詞、形容詞等，只看中文`:''}。</p>`;
  const card=(w,open)=>`<button class="wc ${open?'open':''}" data-w="${esc(w)}">${PIC[w]?`<span class="pic ${hide==='pic'&&!open?'cov':''}">${picHTML(PIC[w])}</span>`:`<span class="pic zhp ${(hide==='pic'||hide==='zh')&&!open?'cov':''}">${esc(ZH[w]||'')}</span>`}<span class="en w ${hide==='en'&&!open?'cov':''}">${esc(spDot(w))}</span>${PIC[w]?`<span class="zh ${hide==='zh'&&!open?'cov':''}">${esc(ZH[w])}</span>`:''}</button>`;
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
  const targets=curWords(L).filter(w=>w.length<=10).map(w=>({t:w,say:w}));
  if(!targets.length){st.innerHTML='<p class="muted">這一堂沒有可以寫的字。</p>';return}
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
  const modes=[['pic','圖 ↔ 英文'],['zh','英文 ↔ 中文']];
  let mode=store.get('matchMode',modes[0][0]);if(!modes.some(m=>m[0]===mode))mode=modes[0][0];
  let pairs=[],sel=null,done=0,miss=0,lines=[];
  st.innerHTML=`<div class="row">${modes.map(([k,t])=>`<button data-mm="${k}">${t}</button>`).join('')}<span class="spacer"></span><div class="score"><span class="g">連對 <span id="mOk">0</span></span><span>連錯 <span id="mMiss">0</span></span></div><button class="pri" id="mNext">下一輪</button></div>
  <div class="mt" id="mt"><div class="mcol" id="mL"></div><svg class="mline" id="mSvg"></svg><div class="mcol" id="mR"></div></div>
  <p class="muted" style="margin:0">先點左邊一個，再點右邊和它配對的。配對成功會畫一條線並唸出來。</p>`;
  function build(){
    const N=6;let items;
    if(mode==='pic'){const pool=curWords(L).filter(w=>PIC[w]);items=drawN('mp'+L.n+S.scope,pool,Math.min(N,pool.length),w=>PIC[w]).map(w=>({a:picHTML(PIC[w]),b:w,say:w,ac:'p',bc:'en',raw:1}))}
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
  st.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{mode=b.dataset.mm;store.set('matchMode',mode);build()});
  $('mNext').onclick=build;
  build();
  const mt=$('mt');const ro=window.ResizeObserver?new ResizeObserver(()=>{if(!document.body.contains(mt))return ro.disconnect();drawLines()}):null;ro?.observe(mt);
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
  const sightMode=S.a==='sight';const b1=false;let dots=false;
  let fm=store.get('flashMode','both');
  const pool=sightMode?sightOf(L):curWords(L);
  let list=shuf(pool),i=0,timer=null,showZh=false;
  st.innerHTML=`<div class="row"><button id="fPrev">上一張</button><button class="pri" id="fNext">下一張</button><button id="fSay">唸</button>${b1?`<select id="fMode" aria-label="顯示"><option value="both">Aa</option><option value="U">只顯示大寫</option><option value="l">只顯示小寫</option></select>`:`<button id="fZh">中文 關</button>${sightMode?'':'<button id="fDot">音節線 關</button>'}`}<span class="spacer"></span><label for="fSec">自動換卡</label><select id="fSec"><option value="0">不自動</option><option value="2">2 秒</option><option value="3" selected>3 秒</option><option value="5">5 秒</option></select><button id="fAuto">開始</button><button id="fShuf">洗牌</button></div>
  <div class="big en" id="fW" style="text-align:center;padding:4vh 0 1vh;${sightMode?'color:var(--sight)':''}"></div><div class="mid" id="fZ" style="text-align:center;min-height:1.2em"></div><p class="muted" style="text-align:center;margin:0" id="fPos"></p>
  ${sightMode?'<p class="muted" style="text-align:center;margin:0">高頻字整字認，不拆音。</p>':''}${b1?'<p class="muted" style="text-align:center;margin:0">學生先說字母名，再說字母音。字母音可按字母卡的「播放字母音」，或由老師示範。</p>':''}`;
  const disp=x=>dots?spDot(x):x;
  const show=()=>{$('fW').textContent=disp(list[i]);$('fZ').textContent=showZh&&!b1?(ZH[list[i]]||''):'';$('fPos').textContent=`${i+1} / ${list.length}`};
  const step=d=>{i=(i+d+list.length)%list.length;show()};
  const stop=()=>{clearInterval(timer);timer=null;$('fAuto').textContent='開始'};
  $('fPrev').onclick=()=>step(-1);$('fNext').onclick=()=>step(1);$('fSay').onclick=()=>b1?say(list[i].toUpperCase()+'.'):say(list[i]);
  if(b1){$('fMode').value=fm;$('fMode').onchange=e=>{fm=e.target.value;store.set('flashMode',fm);show()}}else $('fZh').onclick=e=>{showZh=!showZh;e.target.textContent='中文 '+(showZh?'開':'關');show()};
  if($('fDot'))$('fDot').onclick=e=>{dots=!dots;e.target.textContent='音節線 '+(dots?'開':'關');show()};
  $('fShuf').onclick=()=>{list=shuf(pool);i=0;show()};
  $('fAuto').onclick=()=>{if(timer)return stop();const sec=+$('fSec').value;if(!sec){toast('先選要幾秒換一張');return}timer=setInterval(()=>{if(!document.body.contains($('fW')))return clearInterval(timer);step(1)},sec*1000);$('fAuto').textContent='暫停'};
  show();
}
