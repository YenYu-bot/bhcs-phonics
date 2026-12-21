/* 老師端過關紀錄：存進這台電腦、紀錄頁顯示、匯出 Excel 表與備份檔、匯入合併、刪除 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const shared={};/* 同一台電腦：兩頁共用 localStorage */
const prep=win=>{const ls=win.localStorage;for(const k in shared)ls.setItem(k,shared[k]);win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){setTimeout(()=>u.onstart&&u.onstart())}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;win.confirm=()=>true;win.URL.createObjectURL=b=>{win.__blob=b;return 'blob:x'};win.URL.revokeObjectURL=()=>{}};
const save=win=>{const ls=win.localStorage;for(let i=0;i<ls.length;i++){const k=ls.key(i);shared[k]=ls.getItem(k)}};
const open=(file,url)=>new JSDOM(fs.readFileSync(__P.join(__R,file),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url,beforeParse:prep}).window;
const btext=(w,b)=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const bad=[];const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(10);
 let w=open('build/lessons-17-40.html','https://x.test/lessons-17-40.html#n=40');await wait(300);let d=w.document,q=s=>d.querySelector(s);
 q('#acts [data-a="test5"]').click();
 q('#tParts [data-p="sum"]').click();q('#tSave').click();if(JSON.parse(w.localStorage.getItem('bhp-passlog')||'[]').length)bad.push('saved without name');
 q('#tName').value='王小明';q('#tParts [data-p="0"]').click();
 for(let i=0;i<50;i++){q(`[data-dd="r"][data-dv="${i<2?0:1}"]`).click();q(`[data-dd="m"][data-dv="${i===5?0:1}"]`).click()}
 q('#tParts [data-p="1"]').click();q('#tdN').value='28';q('#tdN').dispatchEvent(new w.Event('input',{bubbles:true}));
 q('#tParts [data-p="2"]').click();for(let i=0;i<10;i++)q('[data-r="1"]').click();
 q('#tParts [data-p="sum"]').click();q('#tSave').click();
 let L=JSON.parse(w.localStorage.getItem('bhp-passlog')||'[]');
 if(L.length!==1)bad.push('save count '+L.length);const r=L[0]||{};
 if(r.name!=='王小明'||r.n!==40||!r.done||!r.pass)bad.push('record '+JSON.stringify(r).slice(0,200));
 if(!r.g||r.g.read[0]!==48+10||r.g.mean[0]!==49)bad.push('groups '+JSON.stringify(r.g));
 if(r.missR.length!==2||r.missM.length!==1)bad.push('miss lists');
 if(q('#tSave').textContent!=='更新過關紀錄')bad.push('label after save');
 q('#tSave').click();if(JSON.parse(w.localStorage.getItem('bhp-passlog')).length!==1)bad.push('second save duplicated');
 if(!q('a[href="records.html"]'))bad.push('no records link');
 // 另一份：第 32 堂，另一個學生，沒做完
 q('#lessons [data-n="32"]').click();q('#acts [data-a^="test"]').click();q('#tName').value='陳小華';q('#tParts [data-p="sum"]').click();q('#tSave').click();
 if(!q('#tNames option[value="王小明"]'))bad.push('datalist names');
 save(w);
 // 第 1～16 堂頁看得到同一份紀錄（同一台電腦）
 w=open('build/lessons-01-16.html','https://x.test/lessons-01-16.html#n=8');await wait(300);if(JSON.parse(w.localStorage.getItem('bhp-passlog')||'[]').length!==2)bad.push('shared across pages');
 // 紀錄頁
 w=open('build/records.html','https://x.test/records.html');await wait(100);d=w.document;q=s=>d.querySelector(s);
 if(q('#main').classList.contains('hide'))bad.push('records hidden');
 const over=q('#over').textContent;if(!over.includes('王小明')||!over.includes('過關')||!over.includes('沒做完'))bad.push('overview '+over.slice(0,120));
 if(d.querySelectorAll('#det tbody tr').length!==2)bad.push('detail rows');
 q('#over [data-name="陳小華"]').click();if(d.querySelectorAll('#det tbody tr').length!==1)bad.push('filter by name');
 q('#xCsv').click();const csv=await btext(w,w.__blob);if(!csv.includes('日期,學生')||!csv.includes('王小明')||!csv.includes('58/60'))bad.push('csv '+csv.slice(0,160));
 q('#xJson').click();const bk=await btext(w,w.__blob);const B=JSON.parse(bk);if(B.records.length!==2)bad.push('backup');
 // 刪除一筆，再匯入備份檔 → 回來；重複匯入不會變多
 q('#det [data-del]').click();if(JSON.parse(w.localStorage.getItem('bhp-passlog')).length!==1)bad.push('delete');
 const imp=async txt=>{const inp=q('#xFile');Object.defineProperty(inp,'files',{configurable:true,value:[{text:()=>Promise.resolve(txt)}]});inp.dispatchEvent(new w.Event('change'));await wait(30)};
 await imp(bk);if(JSON.parse(w.localStorage.getItem('bhp-passlog')).length!==2)bad.push('import back');
 await imp(bk);if(JSON.parse(w.localStorage.getItem('bhp-passlog')).length!==2)bad.push('import twice dup');
 await imp('not json');if(!q('#toast').textContent.includes('不是過關紀錄'))bad.push('bad file msg');
 q('#xClear').click();if(JSON.parse(w.localStorage.getItem('bhp-passlog')).length!==0||q('#empty').classList.contains('hide'))bad.push('clear');
 // 首頁有連到紀錄頁
 const h=new JSDOM(fs.readFileSync(__P.join(__R,'index.html'),'utf8')).window.document;if(!h.querySelector('a[href="records.html"]'))bad.push('home link');
 console.log('bad',bad.length,bad.slice(0,12));process.exit(0)})();
