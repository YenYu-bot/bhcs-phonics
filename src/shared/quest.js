/* ========== 每堂三層字：必教字、額外練習字、新字遷移 ==========
   必教字：每堂 6～8 個，從每一組拼法輪流挑，有圖的先挑。上課主線只用必教字，其他字放「額外練習」，素材都保留。 */
const HOMOS=typeof HOMO==='object'?HOMO:{};
const CORE_N=8;
const CORE_FIX={};/* 要手動指定某堂的必教字，寫在這裡：{堂次:['字',…]} */
const _core={};
function coreOf(L){if(_core[L.n])return _core[L.n];
  if(CORE_FIX[L.n])return _core[L.n]=CORE_FIX[L.n];
  const fams=(L.fam||[]).map(f=>f[1].filter(w=>ZH[w]&&!HOMOS[w]&&(w.length>=3||L.n===23)));
  const ord=fams.map(ws=>[...ws.filter(w=>PIC[w]),...ws.filter(w=>!PIC[w])]);
  const out=[];let i=0;while(out.length<CORE_N&&ord.some(o=>o.length>i)){for(const o of ord){if(o[i]&&out.length<CORE_N&&!out.includes(o[i]))out.push(o[i])}i++}
  return _core[L.n]=out.length>=6?out:[]}
const hasCore=L=>coreOf(L).length>0;
const extraOf=L=>{const c=coreOf(L);return [...new Set([...teach(L),...(L.sets||[]).flat()])].filter(w=>ZH[w]&&!c.includes(w))};
const newOf=L=>(L.trans||[]).slice(0,3);
/* 回家複習：VocabMaster「匯入單字」的格式是一行一個「英文 | 中文」 */
const vmText=ws=>ws.filter(w=>ZH[w]).map(w=>`${w} | ${ZH[w]}`).join('\n');
function copyText(txt,okMsg){const done=()=>toast(okMsg);
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt).then(done).catch(()=>fallback());else fallback();
  function fallback(){const ta=document.createElement('textarea');ta.value=txt;ta.className='vh';document.body.append(ta);ta.select();try{document.execCommand('copy');done()}catch(e){toast('無法自動複製')}ta.remove()}}
function tierHTML(L){const box=$('tier');if(!box)return;
  if(!hasCore(L)){box.classList.add('hide');box.innerHTML='';return}
  const c=coreOf(L),x=extraOf(L),nw=newOf(L);
  box.classList.remove('hide');
  box.innerHTML=`<summary><b>本堂的字</b>　必教 ${c.length} 字：<span class="en">${c.map(esc).join('、')}</span>　｜　額外練習 ${x.length} 字　｜　新字遷移 ${nw.length} 字</summary>
  <div class="tierb"><div><b>必教字</b>（上課主線和「必教字」範圍只用這些）<div class="chips">${c.map(w=>`<button class="en" data-say="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>
  <div><b>額外練習字</b>（範圍選「本堂全部」時出現；時間夠、分組或回家練）<p class="en" style="margin:4px 0">${x.map(esc).join('、')||'—'}</p></div>
  <div><b>新字遷移</b>（沒教過的字，看學生會不會自己唸）<p class="en" style="margin:4px 0">${nw.map(esc).join('、')||'—'}</p></div>
  <div class="vm"><b>回家複習（VocabMaster）</b><p class="muted" style="margin:2px 0 6px">在 VocabMaster 建一個課程，例如「百宏拼讀第 ${L.n} 堂」，指派給班級。到「單字 → 匯入單字」選這個課程，貼上下面複製的字表（一行一個「英文 | 中文」）。學生每天回家做 10 分鐘每日任務。這裡只複製文字，不會改到 VocabMaster。</p>
  <div class="row"><button class="pri" id="vmCore">複製必教字（${c.length}）</button><button id="vmAll">複製本堂全部（${c.length+x.length}）</button></div></div></div>`;
  $('vmCore').onclick=()=>copyText(vmText(c),'已複製必教字，貼到 VocabMaster 的「匯入單字」');
  $('vmAll').onclick=()=>copyText(vmText([...c,...x]),'已複製本堂全部的字，貼到 VocabMaster 的「匯入單字」');
}

/* ========== 拼讀任務：把活動串成一個任務 ==========
   聽每個音 → 推在一起讀 → 揭曉圖和中文 → 換一個音 → 讀短句 → 試讀沒教過的新字。
   第 1 段：認得幾個字母音以後，就做「口頭合音」：只聽音、不看字，說出是什麼字，再揭曉。 */
const IPA2C={t:'t',n:'n',l:'l',s:'s',p:'p',k:'c',m:'m','ɪ':'i',d:'d','eɪ':'ai',b:'b','æ':'a',r:'r',i:'ee','ɛ':'e','oʊ':'oa','aɪ':'igh','ʌ':'u',f:'f',h:'h','ɑ':'o',g:'g',w:'w','dʒ':'j','tʃ':'ch','ʃ':'sh','ɚ':'ur',u:'oo','ŋ':'ng',v:'v','aʊ':'ow','ɝ':'ur','ɑr':'ar',z:'z','ɔr':'or','ŋk':'nk','θ':'th','ʊ':'oo-book','ɔɪ':'oi',ju:'u-e','ɔ':'aw',ks:'x','ð':'th-voiced',j:'y',kw:'qu'};
const IPAKEYS=Object.keys(IPA2C).sort((a,b)=>b.length-a.length);
function ipaClips(ipa){const out=[];let s=ipa;while(s){const k=IPAKEYS.find(k=>s.startsWith(k));if(!k)return null;out.push(IPA2C[k]);s=s.slice(k.length)}return out}
const P12C={ck:'c',ll:'l',ss:'s',ff:'f',zz:'z',qu:'qu'};
/* 一個字的聲音格：[{t:拼法, clips:[預設音], ipa}]；不發音的字母不算一格 */
function qUnits(w){
  if(typeof SEG3==='object'&&SEG3[w])return SEG3[w].filter(x=>x[2]!=='b'&&x[2]!=='x').map(x=>({t:x[0],ipa:x[1],clips:ipaClips(x[1])}));
  return seg(w).map(g=>({t:g,ipa:(typeof IPA==='object'&&IPA[g])||'',clips:[P12C[g]||g].filter(k=>sfxOf(k))}));
}
const isLong=w=>typeof SYL3==='object'&&!!SYL3[w];
/* 換一個音：同一堂或已學的字裡，只差第一格的字；找不到就用換字的下一個字 */
function swapOf(w,L){const U=qUnits(w).map(u=>u.t+'/'+u.ipa);const pool=[...new Set([...coreOf(L),...extraOf(L),...(typeof taughtTo==='function'?taughtTo(L.n):[])])].filter(x=>x!==w&&ZH[x]);
  const same=x=>{const V=qUnits(x).map(u=>u.t+'/'+u.ipa);return V.length===U.length&&V.slice(1).join()===U.slice(1).join()&&V[0]!==U[0]};
  const a=pool.filter(same);if(a.length)return pick(a);
  /* 換字梯的下一個字（只差一格的才用） */
  for(const lad of (L.ladders||[])){const i=lad.indexOf(w);const x=i>=0?lad[i+1]:null;if(x&&ZH[x]){const V=qUnits(x).map(u=>u.t+'/'+u.ipa);if(V.length===U.length&&V.filter((v,j)=>v!==U[j]).length===1)return x}}
  return null}
function sentFor(L,ws){const S_=L.sents||[];const has=s=>ws.some(w=>new RegExp('\\b'+w+'\\b','i').test(s));return S_.find(has)||S_[0]||null}
/* 口頭合音用的字：只用已學的字母、子音-短母音-子音，字尾不是 r、w、y（car、cow、key 不是短母音），美式 o 唸 /ɔ/ 的字也不用 */
const ORAL_NO=['dog','log','fog','hog','jog'];
function oralPool(L){const ls=lettersTo(L.n);return Object.keys(ZH).filter(w=>/^[a-z]{3}$/.test(w)&&[...w].every(c=>ls.includes(c))&&'aeiou'.includes(w[1])&&!'aeiouy'.includes(w[0])&&!'aeiouwrxy'.includes(w[2])&&!ORAL_NO.includes(w)&&PIC[w])}
const questOK=L=>L.b===1?L.n<8&&oralPool(L).length>=3:hasCore(L);
function actQuest(st,L){
  const oral=L.b===1;
  const pool=oral?oralPool(L):coreOf(L);
  if(!pool.length){st.innerHTML='<p class="muted">這一堂沒有拼讀任務。</p>';return}
  const STEPS=oral?['聽音','說出是什麼字','揭曉']:['聽每個音','推在一起讀','揭曉圖和中文','換一個音','讀短句','試讀新字'];
  let w=null,k=0,heard=-1,swap=null,sent=null,nw=null,shown={};
  st.innerHTML=`<div class="row"><b>${oral?'口頭合音':'拼讀任務'}</b><span class="muted" id="qPos"></span><span class="spacer"></span><button id="qWord">換一個字</button></div>
  <ol class="steps" id="qSteps">${STEPS.map((s,i)=>`<li data-st="${i}">${s}</li>`).join('')}</ol>
  <p style="margin:0;font-weight:700" id="qHint"></p><div id="qBody" class="qbody"></div>
  <div class="row center"><button id="qPrev">上一步</button><button class="pri" id="qNext">下一步</button></div>`;
  const key='q'+L.n;
  const playUnit=(u,i)=>{heard=i;paint();if(u.clips&&u.clips.length){typeof playClips==='function'?playClips(u.clips):playSrc(sfxOf(u.clips[0]))}else toast(`這一格請老師示範 /${u.ipa}/`)};
  const playAll=()=>{const U=qUnits(w);let i=0;const go=()=>{if(i>=U.length){heard=-1;paint();return}const u=U[i];heard=i;paint();
      const L2=(u.clips||[]).map(sfxOf).filter(Boolean);if(!L2.length){toast(`這一格請老師示範 /${u.ipa}/`);i++;setTimeout(go,900);return}
      let j=0;const nx=()=>{if(j<L2.length)playSrc(L2[j++],nx,1);else{i++;setTimeout(go,350)}};AUD.replay=playAll;nx()};go()};
  const boxes=(ws,reveal)=>`<div class="tiles qtiles">${qUnits(ws).map((u,i)=>`<button class="tile ${heard===i?'hl':''}" data-u="${i}" aria-label="第 ${i+1} 個音"><b>${reveal?esc(u.t):'？'}</b><i>${reveal&&u.ipa?'/'+esc(u.ipa)+'/':''}</i></button>`).join('')}</div>`;
  const reveal=x=>`<div class="mid" style="text-align:center">${picHTML(PIC[x]||'')} <span class="zh">${esc(ZH[x]||'')}</span></div>`;
  function paint(){const B=$('qBody');if(!B)return;
    st.querySelectorAll('#qSteps li').forEach(li=>{const i=+li.dataset.st;li.classList.toggle('on',i===k);li.classList.toggle('done',i<k)});
    $('qPrev').disabled=k===0;$('qNext').textContent=k===STEPS.length-1?'下一個字':'下一步';
    const H=$('qHint');
    if(oral){
      if(k===0){H.textContent='只聽，不看字：按「播放每個音」，學生跟著說出每個音。';B.innerHTML=`${boxes(w,false)}<div class="row center"><button class="pri" id="qPlay">播放每個音</button></div>`}
      else if(k===1){H.textContent='學生把聽到的音連起來，說出是什麼字。說完再按「下一步」揭曉。';B.innerHTML=`${boxes(w,false)}<div class="row center"><button id="qPlay">再聽一次</button></div>`}
      else{H.textContent='揭曉：看字、看圖，全班一起唸。';B.innerHTML=`<div class="big en" style="text-align:center">${esc(w)}</div>${reveal(w)}`;if(!shown[k]){shown[k]=1;say(w)}}
    }else if(k===0){
      if(isLong(w)){H.textContent='先聽整個字，跟著拍手：拍幾拍？（聽音拍節）';B.innerHTML=`<div class="big" style="text-align:center">${Array.from({length:SYL3[w].p.length},()=>'👏').join(' ')}</div><div class="row center"><button class="pri" id="qSay">聽這個字</button></div><p class="muted" style="text-align:center;margin:0">${SYL3[w].p.length} 拍；聽音拍節 <span class="en">${esc(beatOf(w))}</span>（按「下一步」才看到字）</p>`}
      else{H.textContent='不看字，先聽每個音。按每一格聽一個音，或按「播放每個音」。學生跟著說。';B.innerHTML=`${boxes(w,false)}<div class="row center"><button class="pri" id="qPlay">播放每個音</button></div>`}}
    else if(k===1){
      if(isLong(w)){H.textContent='拼字切塊：一塊一塊讀，再連起來讀。學生先讀，老師再按「核對」。';B.innerHTML=`<div class="big en" style="text-align:center">${esc(spDot(w))}</div><div class="row center"><button class="pri" id="qSay">核對（唸整個字）</button></div>`}
      else{H.textContent='看格子，把音推在一起讀出整個字。學生先讀，老師再按「核對」。';B.innerHTML=`${boxes(w,true)}<div class="row center"><button class="pri" id="qJoin">推在一起・核對</button></div>`}}
    else if(k===2){H.textContent='學生讀過了，揭曉圖和中文。';B.innerHTML=`<div class="big en" style="text-align:center">${esc(w)}</div>${reveal(w)}`;if(!shown[k]){shown[k]=1;sayW(w)}}
    else if(k===3){if(!swap){H.textContent='這個字沒有適合換音的字，直接下一步。';B.innerHTML='';return}
      const A=qUnits(w),Bu=qUnits(swap);
      H.textContent='換一個音：看哪一格變了，讀出新字，再按「核對」。';B.innerHTML=`<div class="row center en mid">${esc(w)} →</div><div class="tiles qtiles">${Bu.map((u,i)=>`<div class="tile ${A[i]&&A[i].t===u.t?'':'chg'}"><b>${esc(u.t)}</b><i></i></div>`).join('')}</div><div class="row center"><button class="pri" id="qSwap">核對</button></div><div id="qSwapA"></div>`}
    else if(k===4){if(!sent){H.textContent='這一堂沒有句子，直接下一步。';B.innerHTML='';return}
      H.textContent='讀短句：學生先讀，點一個字可以聽那個字，最後按「整句唸」。';B.innerHTML=`<div class="sent">${sentHTML(sent,L.n)}</div><div class="row center"><button class="pri" id="qSent">整句唸</button></div>`}
    else if(k===5){if(!nw){H.textContent='這一堂沒有新字，按「下一個字」。';B.innerHTML='';return}
      H.textContent='這個字上課沒教過：學生自己試讀，再按「核對」。';B.innerHTML=`<div class="big en" style="text-align:center">${esc(nw)}</div><div class="row center"><button class="pri" id="qNew">核對</button></div><div id="qNewA" class="mid en" style="text-align:center;min-height:1.2em"></div>`}
  }
  const start=()=>{w=draw(key,pool);k=0;heard=-1;shown={};
    if(!oral){swap=swapOf(w,L);sent=sentFor(L,[w,swap].filter(Boolean));const T=(L.trans||[]);nw=T.length?draw(key+'n',T):null}
    $('qPos').textContent=`本輪還有 ${left(key)} 個字`;paint()};
  st.onclick=e=>{const b=e.target.closest('button');if(!b||!st.contains(b))return;
    if(b.id==='qPlay')playAll();
    else if(b.dataset.u!=null&&!oral&&k===0||b.dataset.u!=null&&oral&&k<2){const u=qUnits(w)[+b.dataset.u];playUnit(u,+b.dataset.u)}
    else if(b.id==='qSay')sayW(w);
    else if(b.id==='qJoin'){st.querySelector('.qtiles')?.classList.add('joined');sayW(w)}
    else if(b.id==='qSwap'){sayW(swap);$('qSwapA').innerHTML=reveal(swap)}
    else if(b.id==='qSent')say(sent);
    else if(b.id==='qNew'){say(nw);$('qNewA').textContent=(typeof SPLIT==='object'&&SPLIT[nw]?spDot(nw):nw)+(typeof WIPA==='object'&&WIPA[nw]?'　/'+WIPA[nw]+'/':'')}
    else if(b.id==='qWord')start();
    else if(b.id==='qPrev'){if(k>0){k--;paint()}}
    else if(b.id==='qNext'){if(k<STEPS.length-1){k++;paint()}else start()}};
  start();
}

/* 有拼讀任務的堂，把它放在活動最前面 */
ACTN.quest='拼讀任務';
LS.forEach(L=>{L.acts=[...L.acts];/* 有幾堂共用同一個活動陣列，先各自複製 */if(questOK(L))L.acts.unshift('quest')});
/* 有上課主線的堂：主線活動排在最前面，打開這一堂就從主線第 1 步開始 */
LS.forEach(L=>{const m=mainOf(L);if(m)L.acts=[...m,...L.acts.filter(a=>!m.includes(a))]});
