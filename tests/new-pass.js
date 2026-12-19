/* 過關標準、90 分鐘、第 32 堂主線：首頁表格和各段過關頁要一致，每堂流程合計 90 分鐘 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const open=(file,n)=>new JSDOM(fs.readFileSync(__P.join(__R,file),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html#n='+n,beforeParse(win){win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){setTimeout(()=>u.onstart&&u.onstart())}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}}).window;
const bad=[];const home=new JSDOM(fs.readFileSync(__P.join(__R,'index.html'),'utf8')).window.document;
const rows=[...home.querySelectorAll('.passt tr')].map(tr=>tr.querySelector('td').textContent);
if(rows.length!==5)bad.push('home pass rows '+rows.length);
if(!home.body.textContent.includes('每堂 90 分鐘'))bad.push('home 90');
setTimeout(()=>{
 const T={8:'build/lessons-01-16.html',16:'build/lessons-01-16.html',24:'build/lessons-17-40.html',32:'build/lessons-17-40.html',40:'build/lessons-17-40.html'};
 Object.entries(T).forEach(([n,f],k)=>{const w=open(f,n);const d=w.document;
   const ta=[...d.querySelectorAll('#acts [data-a]')].find(b=>/^test/.test(b.dataset.a));ta.click();
   const tabs=[...d.querySelectorAll('#tParts [data-p]')].filter(b=>b.dataset.p!=='sum').map(b=>b.textContent.replace(/（(\d+) 對 (\d+)）/,' $1 題對 $2 題'));
   if(tabs.join('；')!==rows[k])bad.push(`L${n} tabs「${tabs.join('；')}」≠ home「${rows[k]}」`);
   if(!d.querySelector('.passbox'))bad.push('no passbox L'+n);});
 for(const [f,a,b] of [['build/lessons-01-16.html',1,16],['build/lessons-17-40.html',17,40]]){const w=open(f,a);const d=w.document;
   for(let n=a;n<=b;n++){d.querySelector(`#lessons [data-n="${n}"]`).click();const t=d.getElementById('notesBody').textContent;if(!t.includes('合計 90 分鐘')||t.includes('不合'))bad.push('flow L'+n+' '+(t.match(/合計[^）]*/)||[''])[0])}
   if(a===17){d.querySelector('#lessons [data-n="32"]').click();const main=[...d.querySelectorAll('#acts > [data-a]')].length,more=[...d.querySelectorAll('#moreActs [data-a]')].length;
     if(main>5||more<8)bad.push(`L32 main ${main} more ${more}`);if(!d.getElementById('moreActs').classList.contains('hide'))bad.push('more open by default');
     d.getElementById('moreT').click();if(d.getElementById('moreActs').classList.contains('hide'))bad.push('more toggle');}}
 console.log('bad',bad.length,bad);process.exit(0)},500);
