/* ========== 上課路線：主線活動、更多練習、90 分鐘流程 ==========
   兩個教學頁共用。MAIN 是每堂「上課主線」的活動，照順序做；其他活動收在「更多練習」，素材都保留。 */
const LESSON_MIN=90;
const MAIN={
  32:['sounds','blend','sort','syll','cards','test4']
};
const mainOf=L=>MAIN[L.n]||null;
function actsHTML(L){
  const m=mainOf(L);
  const btn=(a,i)=>`<button role="tab" aria-selected="${a===S.a}" class="${a===S.a?'on':''}" data-a="${a}">${i!=null?`<span class="stepn">${i+1}</span>`:''}${ACTN[a]}</button>`;
  if(!m)return L.acts.map(a=>btn(a)).join('');
  const more=L.acts.filter(a=>!m.includes(a));const open=more.includes(S.a)||!!S.more;
  return `<span class="actlbl">上課主線</span>${m.map((a,i)=>btn(a,i)).join('')}${more.length?`<button class="moreT" id="moreT" aria-expanded="${open}">更多練習（${more.length}）${open?'▲':'▼'}</button>
  <div class="moreacts ${open?'':'hide'}" id="moreActs"><span class="actlbl">更多練習：時間夠、分組或回家再做</span>${more.map(a=>btn(a)).join('')}</div>`:''}`;
}
document.addEventListener('click',e=>{const b=e.target.closest('#moreT');if(!b)return;S.more=!(b.getAttribute('aria-expanded')==='true');$('acts').innerHTML=actsHTML(curL())});
const flowMin=rows=>rows.reduce((s,r)=>s+(parseInt(r[1],10)||0),0);
function flowHTML(rows){const sum=flowMin(rows);
  return `<h4>${LESSON_MIN} 分鐘流程（對應本頁活動）</h4><ol>${rows.map(r=>`<li>${esc(r[0])}　${esc(r[1])}：${esc(r[2])}</li>`).join('')}</ol><p class="muted" style="margin:0 0 8px">合計 ${sum} 分鐘${sum!==LESSON_MIN?`（<b class="fail">和 ${LESSON_MIN} 分鐘不合</b>）`:''}</p>`}
