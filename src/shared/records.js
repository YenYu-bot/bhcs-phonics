/* 老師端過關紀錄頁：資料只存在這台電腦的瀏覽器（localStorage bhp-passlog），可匯出 Excel 表、匯出／匯入備份檔 */
(function(){
const K='bhp-passlog',TESTS=[8,16,24,32,40];
const load=()=>{try{const v=JSON.parse(localStorage.getItem(K));return Array.isArray(v)?v:[]}catch(e){return []}};
const store=L=>{try{localStorage.setItem(K,JSON.stringify(L));return true}catch(e){return false}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
let tT;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.remove('hide');clearTimeout(tT);tT=setTimeout(()=>e.classList.add('hide'),3500)};
const g=x=>x&&x[1]?`${x[0]}/${x[1]}`:'';
const res=r=>r.done?(r.pass?'過關':'未過'):'沒做完';
const today=()=>{const d=new Date(),t=x=>String(x).padStart(2,'0');return `${d.getFullYear()}${t(d.getMonth()+1)}${t(d.getDate())}`};
let fName='',fN='';
function render(){
  const L=load().sort((a,b)=>(b.t||0)-(a.t||0));
  const names=[...new Set(L.map(r=>r.name))].sort((a,b)=>a.localeCompare(b,'zh-Hant'));
  if(fName&&!names.includes(fName))fName='';
  $('fName').innerHTML='<option value="">全部學生</option>'+names.map(n=>`<option${n===fName?' selected':''}>${esc(n)}</option>`).join('');
  $('fN').innerHTML='<option value="">全部過關</option>'+TESTS.map(n=>`<option value="${n}"${String(n)===fN?' selected':''}>第 ${n} 堂</option>`).join('');
  $('count').textContent=L.length?`共 ${L.length} 筆、${names.length} 位學生`:'';
  $('empty').classList.toggle('hide',L.length>0);$('main').classList.toggle('hide',!L.length);
  if(!L.length)return;
  /* 每位學生最新一次 */
  $('over').innerHTML=`<thead><tr><th>學生</th>${TESTS.map(n=>`<th>第 ${n} 堂</th>`).join('')}</tr></thead><tbody>${names.map(nm=>`<tr><th><button class="lnk" data-name="${esc(nm)}">${esc(nm)}</button></th>${TESTS.map(n=>{const r=L.find(x=>x.name===nm&&x.n===n);
    return `<td>${r?`<span class="${r.done?(r.pass?'pass':'fail'):'muted'}">${res(r)}</span><small>${esc((r.d||'').slice(5))}</small>`:''}</td>`}).join('')}</tr>`).join('')}</tbody>`;
  /* 明細 */
  const D=L.filter(r=>(!fName||r.name===fName)&&(!fN||String(r.n)===fN));
  $('det').innerHTML=`<thead><tr><th>日期</th><th>學生</th><th>過關</th><th>會拼讀</th><th>會拼寫</th><th>知道中文</th><th>結果</th><th>要補</th><th></th></tr></thead><tbody>${D.map(r=>{
    const need=[r.missR&&r.missR.length?'唸錯：'+r.missR.join(', '):'',r.missM&&r.missM.length?'中文不會：'+r.missM.join(', '):'',r.miss&&r.miss.length?'錯的：'+r.miss.join(', '):''].filter(Boolean).join('；');
    const parts=(r.parts||[]).map(p=>`${p.l} ${p.v??'-'}/${p.m}`).join('；');
    return `<tr><td>${esc(r.d)}</td><td>${esc(r.name)}</td><td>第 ${esc(r.n)} 堂<small>${esc(parts)}</small></td><td>${g(r.g&&r.g.read)}</td><td>${g(r.g&&r.g.spell)}</td><td>${g(r.g&&r.g.mean)}</td><td><span class="${r.done?(r.pass?'pass':'fail'):'muted'}">${res(r)}</span></td><td class="need">${esc(need)}</td><td><button class="del" data-del="${esc(r.id)}" aria-label="刪除這筆">刪除</button></td></tr>`}).join('')}</tbody>`;
}
function csv(){const L=load().sort((a,b)=>(a.name||'').localeCompare(b.name||'','zh-Hant')||(a.n-b.n)||(a.t-b.t));
  const q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const rows=[['日期','學生','堂','測驗','各項','會拼讀','會拼寫','知道中文','字母','結果','唸錯','中文不會','錯的']].concat(L.map(r=>[r.d,r.name,r.n,r.title,(r.parts||[]).map(p=>`${p.l} ${p.v??'-'}/${p.m}`).join('；'),g(r.g&&r.g.read),g(r.g&&r.g.spell),g(r.g&&r.g.mean),g(r.g&&r.g.letter),res(r),(r.missR||[]).join(' '),(r.missM||[]).join(' '),(r.miss||[]).join(' ')]));
  return '\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')}
function down(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function importText(text){let d;try{d=JSON.parse(text)}catch(e){toast('這個檔案不是過關紀錄的備份檔');return}
  const R=Array.isArray(d)?d:d&&Array.isArray(d.records)?d.records:null;if(!R){toast('這個檔案不是過關紀錄的備份檔');return}
  const ok=R.filter(r=>r&&typeof r.id==='string'&&typeof r.name==='string'&&r.name&&Number.isFinite(+r.n));
  const L=load();const m=new Map(L.map(r=>[r.id,r]));let add=0,upd=0;
  ok.forEach(r=>{const o=m.get(r.id);if(!o){m.set(r.id,r);add++}else if((r.t||0)>(o.t||0)){m.set(r.id,r);upd++}});
  if(!store([...m.values()])){toast('存不進去：這台電腦的瀏覽器不讓網頁存資料');return}
  render();toast(`匯入完成：新增 ${add} 筆${upd?`、更新 ${upd} 筆`:''}${ok.length<R.length?`，${R.length-ok.length} 筆格式不對沒匯入`:''}`)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.name!=null){fName=b.dataset.name;render();$('det').scrollIntoView?.({behavior:'smooth',block:'start'})}
  else if(b.dataset.del){const L=load();const r=L.find(x=>x.id===b.dataset.del);if(r&&confirm(`刪除 ${r.name} ${r.d} 第 ${r.n} 堂的紀錄？`)){store(L.filter(x=>x.id!==r.id));render();toast('已刪除')}}
  else if(b.id==='xCsv'){if(!load().length){toast('還沒有紀錄');return}down(`百宏拼讀過關紀錄-${today()}.csv`,csv(),'text/csv;charset=utf-8');toast('已下載 Excel 可開的表')}
  else if(b.id==='xJson'){if(!load().length){toast('還沒有紀錄');return}down(`百宏拼讀過關紀錄備份-${today()}.json`,JSON.stringify({app:'bhcs-phonics-passlog',v:1,exported:new Date().toISOString(),records:load()},null,1),'application/json');toast('已下載備份檔，到另一台電腦用「匯入備份檔」')}
  else if(b.id==='xClear'){if(!load().length)return;if(confirm('清除這台電腦上全部的過關紀錄？清除前建議先「匯出備份檔」。這個動作不能復原。')){store([]);render();toast('已全部清除')}}
});
$('fName').onchange=e=>{fName=e.target.value;render()};$('fN').onchange=e=>{fN=e.target.value;render()};
$('xFile').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(importText);e.target.value=''};
render();
})();
