/* ========== 過關測驗（兩頁共用） ========== */
/* 老師端過關紀錄：只存在這台電腦的瀏覽器（localStorage bhp-passlog），紀錄頁 records.html 可匯出、匯入 */
const passLog=()=>window.PassRecords?.read().rows || [];
function runTest(st,cfg){
  const P=cfg.parts.map(p=>({...p,items:p.gen(),res:[],idx:0,num:null,shown:false,ans:false}));
  let part=0,saved=null;
  st.innerHTML=`<div class="row"><label for="tName">學生姓名</label><input id="tName" list="tNames" autocomplete="off" style="max-width:14em"><datalist id="tNames">${[...new Set(passLog().map(r=>r.name))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist><span class="spacer"></span><button id="tNew">換一份新題目</button></div>
  <div class="passbox"><b>過關標準</b>　${esc(cfg.title)}共 ${P.length} 項，<b>每一項都達到</b>才算過關：<ul>${P.map(p=>`<li>${esc(p.label)}：${p.max} 題答對 ${p.need} 題以上</li>`).join('')}</ul><span class="muted">${esc(cfg.passMsg)}。沒過的學生只重練沒過的項目再考，不卡全班進度。</span></div>
  <div class="acts" id="tParts">${P.map((p,k)=>`<button data-p="${k}">${esc(p.label)}（${p.max} 對 ${p.need}）</button>`).join('')}<button data-p="sum">結果</button></div><div id="tBody"></div>`;
  const val=p=>p.type==='mark'?p.res.filter(Boolean).length:p.type==='dual'?p.res.filter(r=>r&&r.r&&r.m).length:p.num;
  const fin=p=>p.type==='mark'||p.type==='dual'?p.res.length>=p.items.length:p.num!=null;
  /* 結果分開看：會拼讀、會拼寫、知道中文（老師才知道要補哪一種） */
  const kindOf=p=>p.kind||(/中文/.test(p.label)&&p.type!=='dual'?'mean':/聽寫/.test(p.label)?'spell':/看字唸|新字遷移|拆音節/.test(p.label)?'read':'letter');
  const KN={read:'會拼讀（看字唸出來）',spell:'會拼寫（聽音寫出來）',mean:'知道中文意思',letter:'字母與字母音'};
  const groups=()=>{const g={};const add=(k,v,m,lab)=>{g[k]=g[k]||{v:0,m:0,parts:[],done:true};g[k].v+=v;g[k].m+=m;g[k].parts.push(lab)};
    P.forEach(p=>{if(!fin(p)){const k=kindOf(p);g[k]=g[k]||{v:0,m:0,parts:[],done:true};g[k].done=false;if(p.type==='dual'){g.mean=g.mean||{v:0,m:0,parts:[],done:true};g.mean.done=false}return}
      if(p.type==='dual'){add('read',p.res.filter(r=>r.r).length,p.max,p.label+'（唸）');add('mean',p.res.filter(r=>r.m).length,p.max,p.label+'（中文）')}
      else add(kindOf(p),val(p),p.max,p.label)});return g};
  const groupHTML=()=>{const g=groups();const ks=['read','spell','mean','letter'].filter(k=>g[k]);if(!ks.some(k=>k!=='letter'))return '';
    return `<div class="kinds">${ks.map(k=>{const x=g[k];const pc=x.m?Math.round(x.v/x.m*100):0;return `<div class="kind"><b>${KN[k]}</b><span class="n">${x.done?`${x.v} / ${x.m}`:'還沒做完'}</span><span class="muted">${x.done?pc+'%　':''}${esc(x.parts.join('、'))}</span></div>`}).join('')}</div>`};
  const groupText=()=>{const g=groups();return ['read','spell','mean'].filter(k=>g[k]&&g[k].done).map(k=>`${KN[k].replace(/（.*）/,'')} ${g[k].v}/${g[k].m}`).join('；')};
  const show=()=>{st.querySelectorAll('#tParts button').forEach(b=>b.classList.toggle('on',b.dataset.p===String(part)));const B=$('tBody');
    if(part==='sum'){const all=P.every(p=>fin(p)&&val(p)>=p.need);
      B.innerHTML=`<div class="res">${P.map(p=>`<div>${esc(p.label)}：${fin(p)?`${val(p)} / ${p.max}　<span class="${val(p)>=p.need?'pass':'fail'}">${val(p)>=p.need?'過':'未過'}</span>`:'<span class="muted">還沒做完</span>'}</div>`).join('')}
      ${groupHTML()}<p class="mid" style="margin:10px 0 0;font-size:calc(30px*var(--fs))">${P.every(fin)?(all?`<span class="pass">${esc(cfg.passMsg)}</span>`:'<span class="fail">還有項目沒過，只重練沒過的項目再考</span>'):''}</p></div>
      <div class="row" style="margin-top:10px"><button class="pri" id="tSave">${saved?'更新過關紀錄':'存進過關紀錄'}</button><button id="tCopy">複製結果</button><a class="btnlike" href="records.html" target="_blank" rel="noopener">看全部過關紀錄</a></div><p class="muted" style="margin:6px 0 0">過關紀錄只存在這台電腦的瀏覽器；換電腦用紀錄頁的「匯出備份檔」「匯入備份檔」。</p><textarea id="tTxt" class="hide" readonly></textarea>`;return}
    const p=P[part];
    if(p.type==='dual'){if(p.idx>=p.items.length){const r=p.res.filter(x=>x.r).length,m=p.res.filter(x=>x.m).length;B.innerHTML=`<p class="mid" style="text-align:center">這一項完成：唸對 ${r}、中文對 ${m}、兩個都對 ${val(p)} / ${p.items.length}</p><div class="row center"><button data-r="u">上一題重來</button></div>`;return}
      const x=p.items[p.idx];const cur=p.cur||{};
      B.innerHTML=`<p class="muted" style="margin:0;text-align:center">${esc(p.hint)}　第 ${p.idx+1} / ${p.items.length} 題</p><div class="big en" style="text-align:center;padding:2vh 0">${p.show(x)}</div>
       <div class="mid" style="text-align:center;min-height:1.3em;font-size:calc(28px*var(--fs))">${p.ans&&p.answer?p.answer(x):''}</div>
       <div class="row center">${p.sayOf?'<button data-tsay="1">唸（對答案）</button>':''}${p.answer?`<button data-ta="1">${p.ans?'收起答案':'看答案'}</button>`:''}</div>
       <div class="dual"><div class="row center"><b>拼讀</b><button data-dd="r" data-dv="1" class="${cur.r===true?'on':''}">✓ 唸對</button><button data-dd="r" data-dv="0" class="${cur.r===false?'on':''}">✗ 唸錯</button></div>
       <div class="row center"><b>中文</b><button data-dd="m" data-dv="1" class="${cur.m===true?'on':''}">✓ 中文對</button><button data-dd="m" data-dv="0" class="${cur.m===false?'on':''}">✗ 中文不會</button></div>
       <p class="muted" style="margin:0;text-align:center">兩項都按了就換下一題。唸和中文分開記，老師才知道要補拼讀還是補意思。</p></div>
       <div class="row center"><button data-r="u">上一題重來</button></div>`;return}
    if(p.type==='mark'){if(p.idx>=p.items.length){B.innerHTML=`<p class="mid" style="text-align:center">這一項完成：${val(p)} / ${p.items.length}</p><div class="row center"><button data-r="u">上一題重來</button></div>`;return}
      const x=p.items[p.idx];
      B.innerHTML=`<p class="muted" style="margin:0;text-align:center">${esc(p.hint)}　第 ${p.idx+1} / ${p.items.length} 題</p><div class="big en" style="text-align:center;padding:2vh 0">${p.show(x)}</div>
       <div class="mid" style="text-align:center;min-height:1.3em;font-size:calc(28px*var(--fs))">${p.ans&&p.answer?p.answer(x):''}</div>
       <div class="row center">${p.sayOf?`<button data-tsay="1">${p.auto?'再唸一次':'唸（對答案）'}</button>`:''}${p.answer?`<button data-ta="1">${p.ans?'收起答案':'看答案'}</button>`:''}<button class="pri" data-r="1" style="background:var(--ok);min-width:7em">✓ 對</button><button data-r="0" style="background:var(--bad);color:#fff;min-width:7em">✗ 錯</button><button data-r="u">上一題重來</button></div>`;
      if(p.auto&&p.saidAt!==p.idx){p.saidAt=p.idx;setTimeout(()=>say(p.sayOf(x)),150)}}
    else if(p.type==='dict')B.innerHTML=`<p class="muted" style="margin:0">${esc(p.hint)}</p><ol class="dl">${p.items.map(x=>`<li><button data-say="${x}">唸</button><span class="ans">${p.shown?x:''}</span></li>`).join('')}</ol>
      <div class="row"><button id="tdShow">${p.shown?'收起答案':'公布答案'}</button><span class="spacer"></span><label for="tdN">答對個數</label><input id="tdN" type="number" min="0" max="${p.max}" value="${p.num??''}" style="width:5em"></div>`;
    else B.innerHTML=`<p style="margin:0">${esc(p.hint)}</p><div class="row" style="margin-top:12px"><label for="tdN">答對個數</label><input id="tdN" type="number" min="0" max="${p.max}" value="${p.num??''}" style="width:5em"><span class="muted">（滿分 ${p.max}）</span></div>`;
  };
  const resultText=()=>{const dt=new Date();const ds=`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
    const miss=P.filter(p=>p.type==='mark').flatMap(p=>p.items.filter((x,k)=>p.res[k]===false).map(x=>p.word?p.word(x):x));
    const missR=P.filter(p=>p.type==='dual').flatMap(p=>p.items.filter((x,k)=>p.res[k]&&!p.res[k].r));
    const missM=P.filter(p=>p.type==='dual').flatMap(p=>p.items.filter((x,k)=>p.res[k]&&!p.res[k].m));
    const gt=groupText();
    return `${ds}　${$('tName').value||'（未填姓名）'}　${cfg.title}\n${P.map(p=>`${p.label} ${val(p)??'-'}/${p.max}${fin(p)&&val(p)>=p.need?' 過':' 未過'}`).join('；')}${gt?`\n分開看：${gt}`:''}${miss.length?`\n錯的：${miss.join(', ')}`:''}${missR.length?`\n唸錯：${missR.join(', ')}`:''}${missM.length?`\n中文不會：${missM.join(', ')}`:''}`};
  const record=()=>{const g=groups();const dt=new Date();const two=x=>String(x).padStart(2,'0');
    const gv=k=>g[k]&&g[k].done?[g[k].v,g[k].m]:null;
    return {id:saved||('r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)),d:`${dt.getFullYear()}-${two(dt.getMonth()+1)}-${two(dt.getDate())}`,t:Date.now(),
     name:$('tName').value.trim(),n:(typeof S!=='undefined'&&S.n)||0,title:cfg.title,
     parts:P.map(p=>({l:p.label,v:fin(p)?val(p):null,m:p.max,need:p.need})),
     g:{read:gv('read'),spell:gv('spell'),mean:gv('mean'),letter:gv('letter')},
     done:P.every(fin),pass:P.every(p=>fin(p)&&val(p)>=p.need),
     miss:P.filter(p=>p.type==='mark').flatMap(p=>p.items.filter((x,k)=>p.res[k]===false).map(x=>p.word?p.word(x):x)).map(String),
     missR:P.filter(p=>p.type==='dual').flatMap(p=>p.items.filter((x,k)=>p.res[k]&&!p.res[k].r)).map(String),
     missM:P.filter(p=>p.type==='dual').flatMap(p=>p.items.filter((x,k)=>p.res[k]&&!p.res[k].m)).map(String)}};
  $('tParts').onclick=e=>{const b=e.target.closest('[data-p]');if(b){part=b.dataset.p==='sum'?'sum':+b.dataset.p;show()}};
  $('tBody').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=P[part];
    if(b.dataset.dd){p.cur=p.cur||{};p.cur[b.dataset.dd]=b.dataset.dv==='1';if(p.cur.r!=null&&p.cur.m!=null){p.res[p.idx]=p.cur;p.cur=null;p.idx++;p.ans=false}show()}
    else if(b.dataset.r){if(b.dataset.r==='u'){p.cur=null;if(p.idx>0){p.idx--;p.res.length=p.idx}}else{p.res[p.idx]=b.dataset.r==='1';p.idx++}p.ans=false;show()}
    else if(b.dataset.ta){p.ans=!p.ans;show()}
    else if(b.dataset.tsay){say(p.sayOf(p.items[p.idx]))}
    else if(b.id==='tdShow'){p.shown=!p.shown;show()}
    else if(b.id==='tSave'){const nm=$('tName').value.trim();if(!nm){toast('請先在上面填學生姓名');$('tName').focus();return}
      const db=window.PassRecords;if(!db){toast('過關紀錄功能未載入，沒有變更資料。請重新整理後再試。');return}
      const r=record();const out=db.update(rows=>[...rows.filter(x=>x.id!==r.id),r]);if(!out.error){saved=r.id;show();toast(`已存：${nm}　${cfg.title}${r.done?(r.pass?'　過關':'　未過'):'　（還沒做完）'}`)}else toast(db.messages[out.error])}
    else if(b.id==='tCopy'){const txt=resultText();const ta=$('tTxt');ta.value=txt;
      if(navigator.clipboard?.writeText){navigator.clipboard.writeText(txt).then(()=>toast('已複製，可以貼進紀錄表')).catch(()=>{ta.classList.remove('hide');ta.select();toast('無法自動複製，請手動複製下方文字')})}else{ta.classList.remove('hide');ta.select()}}};
  $('tBody').oninput=e=>{if(e.target.id==='tdN'){const p=P[part],v=e.target.value;p.num=v===''?null:Math.max(0,Math.min(p.max,+v))}};
  $('tNew').onclick=()=>{st.innerHTML='';runTest(st,cfg)};
  show();
}
