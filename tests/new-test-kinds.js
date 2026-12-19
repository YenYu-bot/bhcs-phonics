/* 過關結果分兩項記：會拼讀、知道中文；期末的「看字唸並說中文」唸和中文分開按 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const w=new JSDOM(fs.readFileSync(__P.join(__R,'build/lessons-17-40.html'),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html#n=40',beforeParse(win){win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){setTimeout(()=>u.onstart&&u.onstart())}};win.navigator.clipboard={writeText:t=>{win.__clip=t;return Promise.resolve()}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}}).window;
const bad=[];
setTimeout(async()=>{const d=w.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];
 q('#acts [data-a="test5"]').click();q('#tParts [data-p="0"]').click();
 // 50 題：前 3 題唸錯、第 4～6 題中文不會，其餘都對 → 兩個都對 44 題，未過
 for(let i=0;i<50;i++){q(`[data-dd="r"][data-dv="${i<3?0:1}"]`).click();if(q('#tBody').textContent.includes(`第 ${i+2} / 50`))bad.push('advanced after one mark '+i);q(`[data-dd="m"][data-dv="${i>=3&&i<6?0:1}"]`).click()}
 const done=q('#tBody').textContent;if(!/唸對 47、中文對 47、兩個都對 44/.test(done))bad.push('dual done '+done.slice(0,80));
 q('#tParts [data-p="1"]').click();q('#tdN').value='26';q('#tdN').dispatchEvent(new w.Event('input',{bubbles:true}));
 q('#tParts [data-p="2"]').click();for(let i=0;i<10;i++)q('[data-r="1"]').click();
 q('#tParts [data-p="sum"]').click();const s=q('#tBody').textContent;
 if(!s.includes('會拼讀')||!s.includes('知道中文意思')||!s.includes('會拼寫'))bad.push('no kinds '+s.slice(0,200));
 if(!s.includes('未過'))bad.push('should fail 44<45');
 if(!/57 \/ 60/.test(s))bad.push('read group 47+10 '+s.match(/會拼讀[^知]*/));
 q('#tCopy').click();await new Promise(r=>setTimeout(r,20));const c=w.__clip||'';
 if(!c.includes('唸錯：')||!c.includes('中文不會：')||!c.includes('分開看：'))bad.push('copy '+c);
 // 第 24 堂：四項分組
 q('#lessons [data-n="24"]').click();q('#acts [data-a="test3"]').click();q('#tParts [data-p="sum"]').click();if(!q('.kinds'))bad.push('L24 kinds');
 console.log('bad',bad.length,bad);process.exit(0)},400);
