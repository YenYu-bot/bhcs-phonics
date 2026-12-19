/* ========== 上課路線：主線活動、更多練習、90 分鐘流程 ==========
   兩個教學頁共用。MAIN 是每堂「上課主線」的活動，照順序做；其他活動收在「更多練習」，素材都保留。 */
const LESSON_MIN=90;
/* 每堂的上課路線：照 90 分鐘流程排的主線活動。回傳 [[名稱, 'N 分', 說明, 活動], …]；
   活動是 null 的列（例如作業）只出現在流程，不是按鈕。過關堂和總複習堂用各頁自己的流程。 */
const R=(name,min,desc,act)=>[name,min+' 分',desc,act||null];
function routeOf(L){
  const h=a=>L.acts.includes(a)||(a==='quest'&&typeof questOK==='function'&&questOK(L));
  const n=L.n;
  if(n<=7){/* 第 1 段 */
    if(n===7)return [R('字母卡',10,'Y、Z 的大小寫、字母名、字母音','letters'),R('易混字母',10,'b／d、p／q、m／n 這些容易搞混的字母','confuse'),R('圖卡與中文意思',10,'圖卡','cards'),R('口頭合音',10,'只聽音、不看字，說出是什麼字，再揭曉','quest'),R('聽音找字母',10,'聽音找字母','hearL'),R('書寫練習',15,'寫字板：先描再自己寫','write'),R('聽音拼寫',10,'聽字母音，點出字母','spell'),R('遊戲',10,'連連看','match'),R('作業',5,'描寫本堂字母，回家說圖卡字給家人聽')];
    if(!h('quest'))return [R('字母卡',15,'大小寫、字母名、字母音','letters'),R('圖卡與中文意思',15,'圖卡','cards'),R('聽音找字母',15,'聽音找字母','hearL'),R('書寫練習',15,'寫字板：先描再自己寫','write'),R('聽音拼寫',10,'聽字母音，點出字母','spell'),R('遊戲',15,'連連看','match'),R('作業',5,'描寫本堂字母，回家說圖卡字給家人聽')];
    return [R('字母卡',15,'大小寫、字母名、字母音','letters'),R('圖卡與中文意思',15,'圖卡','cards'),R('口頭合音',10,'只聽音、不看字，說出是什麼字，再揭曉','quest'),R('聽音找字母',10,'聽音找字母','hearL'),R('書寫練習',15,'寫字板：先描再自己寫','write'),R('聽音拼寫',10,'聽字母音，點出字母','spell'),R('遊戲',10,'連連看','match'),R('作業',5,'描寫本堂字母，回家說圖卡字給家人聽')];}
  if(n===8)return [R('快閃複習',15,'26 個字母，先說字母名再說字母音','flash'),R('連連看',15,'大寫 ↔ 小寫、字母 ↔ 圖','match'),R('聽音找圖',15,'聽音找圖','hearP'),R('第 1 段過關',45,'過關分頁，一對一和全班一起做','test1')];
  if(n===16)return [R('高頻字',10,'高頻字','sight'),R('句子朗讀',10,'句子朗讀','sents'),R('快閃與連連看',15,'快閃、連連看','flash'),R('聽音選字',10,'聽音選字','listen'),R('第 2 段過關',45,'過關分頁，一對一和全班一起做','test2')];
  if(n===24)return [R('高頻字',15,'高頻字','sight'),R('複習遊戲',15,'圖卡、連連看','cards'),R('聽音拼寫',15,'聽音拼寫','spell'),R('句子與聽寫',15,'句子朗讀、紙筆聽寫','sents'),R('第 3 段過關',30,'第 3 段過關分頁','test3')];
  if(n===32)return [R('新的音：/ə/',10,'聲音卡','sounds'),R('VC|V 翻回',10,'拼讀任務（聽、推在一起讀、揭曉圖和中文、換音、短句、新字）','quest'),R('分類：第一個母音長還是短',10,'分類','sort'),R('拆音節',15,'拆音節（聽音拍節 → 拼字切塊 → 重音）','syll'),R('第 4 段過關',45,'第 4 段過關分頁；拼讀板、高頻字和其他練習放在「更多練習」','test4')];
  if(n>=38||!h('quest'))return null;
  const fresh=h('sounds')?R('新的音',10,'聲音卡：口型、預設音，再看例字','sounds'):R('新規則',10,'拼讀板：一格一格唸，再連起來','blend');
  const quest=R('拼讀任務',n>=33?20:25,'必教字：聽每個音 → 推在一起讀 → 揭曉圖和中文 → 換一個音 → 讀短句 → 試讀新字','quest');
  const warm=R('快閃複習',5,'快閃（範圍選「已學全部」）','flash');
  if(n<=15){const third=n===15?R('c、k、ck',10,'c、k、ck','kspell'):R('換一個字母',10,'換一個字母','ladder');
    return [warm,R('新規則',10,'拼讀板：一格一格唸，再連起來','blend'),quest,third,R('聽音選字',10,'聽音選字（必教字）','listen'),R('聽音拼寫',15,'聽音拼寫，再用紙筆聽寫','spell'),R('書寫練習',15,'寫字板','write')];}
  if(n<=31){const mid=h('syll')&&n>=29?R('拆音節',10,'拆音節','syll'):R('換字',10,'換字','ladder');
    const game=h('sort')?R('分類',10,'分類','sort'):R('聽音選字',10,'聽音選字（必教字）','listen');
    return [warm,fresh,quest,mid,game,R('聽音拼寫',15,'聽音拼寫，再用紙筆聽寫','spell'),R('書寫練習',15,'寫字板','write')];}
  /* 第 33～37 堂：長字 */
  const game=h('sort')?R('分類',10,'分類','sort'):R('聽音選字',10,'聽音選字（必教字）','listen');
  return [warm,fresh,quest,R('拆音節',15,'聽音拍節 → 拼字切塊 → 重音','syll'),game,R('聽音拼寫',15,'聽音拼寫，再用紙筆聽寫','spell'),R('書寫練習',15,'寫字板','write')];
}
const mainOf=L=>{const r=routeOf(L);if(!r)return null;return [...new Set(r.map(x=>x[3]).filter(a=>a&&L.acts.includes(a)))]};
function actsHTML(L){
  const m=mainOf(L);
  const nm=a=>a==='quest'&&L.b===1?'口頭合音':ACTN[a];
  const btn=(a,i)=>`<button role="tab" aria-selected="${a===S.a}" class="${a===S.a?'on':''}" data-a="${a}">${i!=null?`<span class="stepn">${i+1}</span>`:''}${nm(a)}</button>`;
  const acts=isSelf()?L.acts.filter(a=>!/^test/.test(a)):L.acts;/* 學生練習不顯示過關測驗 */
  if(!m)return acts.map(a=>btn(a)).join('');
  const more=acts.filter(a=>!m.includes(a));const open=more.includes(S.a)||!!S.more;
  return `<span class="actlbl">上課主線</span>${m.filter(a=>acts.includes(a)).map((a,i)=>btn(a,i)).join('')}${more.length?`<button class="moreT" id="moreT" aria-expanded="${open}">更多練習（${more.length}）${open?'▲':'▼'}</button>
  <div class="moreacts ${open?'':'hide'}" id="moreActs"><span class="actlbl">更多練習：時間夠、分組或回家再做</span>${more.map(a=>btn(a)).join('')}</div>`:''}`;
}
document.addEventListener('click',e=>{const b=e.target.closest('#moreT');if(!b)return;S.more=!(b.getAttribute('aria-expanded')==='true');$('acts').innerHTML=actsHTML(curL());nowHTML(curL())});
const flowMin=rows=>rows.reduce((s,r)=>s+(parseInt(r[1],10)||0),0);
function flowHTML(rows,L){if(L&&routeOf(L))rows=routeOf(L);const sum=flowMin(rows);const m=L?mainOf(L):null;
  return `<h4>${LESSON_MIN} 分鐘流程（對應本頁活動）</h4><ol>${rows.map(r=>`<li>${esc(r[0])}　${esc(r[1])}：${esc(r[2])}${r[3]&&m&&!m.includes(r[3])?'':''}</li>`).join('')}</ol>${m?'<p class="muted" style="margin:0">「上課主線」的按鈕就是照這個順序排的；其他活動在「更多練習」。</p>':''}<p class="muted" style="margin:0 0 8px">合計 ${sum} 分鐘${sum!==LESSON_MIN?`（<b class="fail">和 ${LESSON_MIN} 分鐘不合</b>）`:''}</p>`}

/* ========== 現在做什麼／下一步 ========== */
function nowHTML(L){const bar=$('nowbar');if(!bar)return;const r=routeOf(L);const m=mainOf(L);
  if(!r||!m||(isSelf()&&/^test/.test(S.a))){bar.classList.add('hide');bar.innerHTML='';return}
  const rows=r.filter(x=>x[3]&&L.acts.includes(x[3])&&!(isSelf()&&/^test/.test(x[3])));
  const i=rows.findIndex(x=>x[3]===S.a);bar.classList.remove('hide');
  if(i<0){bar.innerHTML=`<span class="muted">這是「更多練習」的活動。</span><button id="nowBack">回到上課主線</button>`;return}
  const cur=rows[i],nx=rows[i+1],pv=rows[i-1];
  bar.innerHTML=`<div class="now"><span class="lbl">現在 ${i+1}/${rows.length}</span><b>${esc(cur[0])}</b>${isSelf()?'':`<span class="muted">${esc(cur[1])}</span>`}<span class="muted desc">${esc(cur[2])}</span></div>
   <div class="row">${pv?`<button id="nowPrev" data-go="${pv[3]}">← ${esc(pv[0])}</button>`:''}${nx?`<button class="pri" id="nowGo" data-go="${nx[3]}">下一步：${esc(nx[0])} →</button>`:'<span class="muted">這是最後一步</span>'}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('#nowGo,#nowPrev,#nowBack');if(!b)return;window.speechSynthesis?.cancel?.();
  S.a=b.id==='nowBack'?mainOf(curL())[0]:b.dataset.go;render();document.getElementById('nowbar')?.scrollIntoView?.({block:'nearest'})});

/* ========== 上課投影／學生練習 ========== */
function setMode(m){UI.mode=m;gstore.set('mode',m);document.body.classList.toggle('self',m==='self');
  document.querySelectorAll('#modeSw [data-mode]').forEach(b=>{b.classList.toggle('on',b.dataset.mode===m);b.setAttribute('aria-pressed',String(b.dataset.mode===m))});
  const notes=$('notes'),head=document.querySelector('.headrow');if(notes&&head){if(m==='class')head.after(notes)}
  if(m==='self')document.getElementById('sndTip')?.remove();
  if(typeof curL==='function'&&S.n)render()}
(function(){
  const top=document.querySelector('header .top');
  if(top&&!$('modeSw')){const sw=document.createElement('div');sw.id='modeSw';sw.className='modesw';sw.setAttribute('role','group');sw.setAttribute('aria-label','使用方式');
    sw.innerHTML='<button data-mode="class">上課投影</button><button data-mode="self">學生練習</button>';top.append(sw);
    sw.onclick=e=>{const b=e.target.closest('[data-mode]');if(b)setMode(b.dataset.mode)}}
  const st=$('stage');if(st&&!$('nowbar')){const n=document.createElement('div');n.id='nowbar';n.className='nowbar hide';n.setAttribute('aria-live','polite');st.before(n)}
  const notes=$('notes');if(notes){notes.querySelector('summary').textContent='教師提示與 90 分鐘流程（按這裡展開）'}
  $('toolsT')?.addEventListener('click',e=>{const t=$('tools');const open=t.classList.toggle('hide');e.currentTarget.setAttribute('aria-expanded',String(!open));e.currentTarget.classList.toggle('on',!open)});
  const rec=!!gstore.get('rec',false);document.body.classList.toggle('showrec',rec);
  $('recT')?.addEventListener('click',e=>{const on=!document.body.classList.contains('showrec');document.body.classList.toggle('showrec',on);gstore.set('rec',on);e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.classList.toggle('on',on);toast(on?'字母卡、聲音卡會顯示錄音按鈕':'錄音按鈕收起來了（錄好的聲音照樣會播）')});
  if($('recT')){$('recT').setAttribute('aria-pressed',String(rec));$('recT').classList.toggle('on',rec)}
  document.body.classList.toggle('self',isSelf());
  document.querySelectorAll('#modeSw [data-mode]').forEach(b=>{b.classList.toggle('on',b.dataset.mode===UI.mode);b.setAttribute('aria-pressed',String(b.dataset.mode===UI.mode))});
  const head=document.querySelector('.headrow');if(notes&&head&&!isSelf())head.after(notes);
})();
