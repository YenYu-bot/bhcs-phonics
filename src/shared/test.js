/* ========== 過關測驗（兩頁共用） ========== */
function runTest(st,cfg){
  const P=cfg.parts.map(p=>({...p,items:p.gen(),res:[],idx:0,num:null,shown:false,ans:false}));
  let part=0;
  st.innerHTML=`<div class="row"><label for="tName">學生姓名</label><input id="tName" style="max-width:14em"><span class="spacer"></span><button id="tNew">換一份新題目</button></div>
  <div class="passbox"><b>過關標準</b>　${esc(cfg.title)}共 ${P.length} 項，<b>每一項都達到</b>才算過關：<ul>${P.map(p=>`<li>${esc(p.label)}：${p.max} 題答對 ${p.need} 題以上</li>`).join('')}</ul><span class="muted">${esc(cfg.passMsg)}。沒過的學生只重練沒過的項目再考，不卡全班進度。</span></div>
  <div class="acts" id="tParts">${P.map((p,k)=>`<button data-p="${k}">${esc(p.label)}（${p.max} 對 ${p.need}）</button>`).join('')}<button data-p="sum">結果</button></div><div id="tBody"></div>`;
  const val=p=>p.type==='mark'?p.res.filter(Boolean).length:p.num;
  const fin=p=>p.type==='mark'?p.res.length>=p.items.length:p.num!=null;
  const show=()=>{st.querySelectorAll('#tParts button').forEach(b=>b.classList.toggle('on',b.dataset.p===String(part)));const B=$('tBody');
    if(part==='sum'){const all=P.every(p=>fin(p)&&val(p)>=p.need);
      B.innerHTML=`<div class="res">${P.map(p=>`<div>${esc(p.label)}：${fin(p)?`${val(p)} / ${p.max}　<span class="${val(p)>=p.need?'pass':'fail'}">${val(p)>=p.need?'過':'未過'}</span>`:'<span class="muted">還沒做完</span>'}</div>`).join('')}
      <p class="mid" style="margin:10px 0 0;font-size:calc(30px*var(--fs))">${P.every(fin)?(all?`<span class="pass">${esc(cfg.passMsg)}</span>`:'<span class="fail">還有項目沒過，只重練沒過的項目再考</span>'):''}</p></div>
      <div class="row" style="margin-top:10px"><button class="pri" id="tCopy">複製結果</button></div><textarea id="tTxt" class="hide" readonly></textarea>`;return}
    const p=P[part];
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
    return `${ds}　${$('tName').value||'（未填姓名）'}　${cfg.title}\n${P.map(p=>`${p.label} ${val(p)??'-'}/${p.max}${fin(p)&&val(p)>=p.need?' 過':' 未過'}`).join('；')}${miss.length?`\n錯的：${miss.join(', ')}`:''}`};
  $('tParts').onclick=e=>{const b=e.target.closest('[data-p]');if(b){part=b.dataset.p==='sum'?'sum':+b.dataset.p;show()}};
  $('tBody').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=P[part];
    if(b.dataset.r){if(b.dataset.r==='u'){if(p.idx>0){p.idx--;p.res.length=p.idx}}else{p.res[p.idx]=b.dataset.r==='1';p.idx++}p.ans=false;show()}
    else if(b.dataset.ta){p.ans=!p.ans;show()}
    else if(b.dataset.tsay){say(p.sayOf(p.items[p.idx]))}
    else if(b.id==='tdShow'){p.shown=!p.shown;show()}
    else if(b.id==='tCopy'){const txt=resultText();const ta=$('tTxt');ta.value=txt;
      if(navigator.clipboard?.writeText){navigator.clipboard.writeText(txt).then(()=>toast('已複製，可以貼進紀錄表')).catch(()=>{ta.classList.remove('hide');ta.select();toast('無法自動複製，請手動複製下方文字')})}else{ta.classList.remove('hide');ta.select()}}};
  $('tBody').oninput=e=>{if(e.target.id==='tdN'){const p=P[part],v=e.target.value;p.num=v===''?null:Math.max(0,Math.min(p.max,+v))}};
  $('tNew').onclick=()=>{st.innerHTML='';runTest(st,cfg)};
  show();
}
