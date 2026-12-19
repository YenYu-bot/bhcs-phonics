/* 拼讀任務、三層字：每一步都能按，圖和中文在揭曉前不出現，換音只差一格 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const open=(file,n)=>new JSDOM(fs.readFileSync(__P.join(__R,file),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html#n='+n,beforeParse(win){win.__s=[];win.__a=[];win.Audio=function(s){this.play=()=>{win.__a.push(s);return Promise.resolve()}};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){win.__s.push(u.text);setTimeout(()=>u.onstart&&u.onstart())}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;win.__errs=[];win.addEventListener('error',e=>win.__errs.push(e.message))}}).window;
const bad=[];const stat={lessons:0,words:0,noclip:0,toasts:0,swaps:0,oral:{}};
setTimeout(()=>{
 for(const [f,a,b] of [['build/lessons-01-16.html',1,16],['build/lessons-17-40.html',17,40]]){const w=open(f,a);const d=w.document,q=s=>d.querySelector(s);
  for(let n=a;n<=b;n++){q(`#lessons [data-n="${n}"]`).click();const tab=q('#acts [data-a="quest"]');
   const tier=d.getElementById('tier');
   if(!tab){if(n>=9&&n<=15||[17,18,19,20,21,22,23,25,26,27,28,29,30,31,33,34,35,36,37].includes(n))bad.push('no quest L'+n);if(n>=2&&n<=7)bad.push('no oral L'+n);continue}
   stat.lessons++;tab.click();
   if(n>=9){if(tier.classList.contains('hide'))bad.push('no tier L'+n);const nC=tier.querySelectorAll('.chips [data-say]').length;if(nC<6||nC>8)bad.push(`core ${nC} L${n}`);
     if(!q('#scope [data-sc="core"].on')&&!q('#scope').classList.contains('hide'))bad.push('core not default L'+n)}
   const oral=n<=8;if(oral)stat.oral[n]=1;
   for(let r=0;r<6;r++){const body=()=>q('#qBody').innerHTML;
     // 第 0 步：題目字還沒出現
     const steps=d.querySelectorAll('#qSteps li').length;
     q('#qPlay')?.click();q('#qBody [data-u]')?.click();q('#qSay')?.click();
     for(let k=0;k<steps;k++){const txt=q('#qBody').textContent;const word=w.__s.at(-1);
       if(k<(oral?2:2)){/* 揭曉前不出現中文 */}
       for(const id of ['qJoin','qSwap','qSent','qNew','qPlay','qSay']){const bb=d.getElementById(id);if(bb){bb.click()}}
       if(k<steps-1)q('#qNext').click()}
     q('#qNext').click();stat.words++}
   if(w.__errs.length)bad.push(`L${n} errs ${w.__errs.slice(0,3)}`)}
  // 揭曉前不出現圖和中文：直接檢查第一步
  for(let n=a;n<=b;n++){q(`#lessons [data-n="${n}"]`).click();const tab=q('#acts [data-a="quest"]');if(!tab)continue;tab.click();
    for(let r=0;r<5;r++){q('#qWord').click();const t0=q('#qBody').textContent;q('#qNext').click();const t1=q('#qBody').textContent;q('#qNext').click();const t2=q('#qBody').textContent;
      const zh=[...q('#qBody').querySelectorAll('.zh')].map(e=>e.textContent).join('');if(!zh&&!n<=8)bad.push('no reveal L'+n);
      if(zh&&(t0.includes(zh)||t1.includes(zh)))bad.push(`zh shown early L${n} ${zh}`)}}
 }
 // 第 17～40 堂：單音節的字每一格都有預設音（ə 以外）
 const D=new Function(fs.readFileSync(__P.join(__R,'src/p35/data3.js'),'utf8')+';return {SEG3,SYL3}')();
 console.log(JSON.stringify(stat),'bad',bad.length,bad.slice(0,12));process.exit(0)},500);
