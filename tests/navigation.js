const __P=require('path'),__R=__P.join(__dirname,'..');process.env.P12=process.env.P12||__P.join(__R,'build/lessons-01-16.html');process.env.P35=process.env.P35||__P.join(__R,'build/lessons-17-40.html');
const {JSDOM}=require('jsdom');const fs=require('fs');
const run=(file,hash,expect)=>new Promise(res=>{const dom=new JSDOM(fs.readFileSync(file,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html'+hash,beforeParse(win){win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(){};win.speechSynthesis={getVoices:()=>[],cancel(){},speak(){}};win.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):(()=>{})});}});
 const w=dom.window,errs=[];w.addEventListener('error',e=>errs.push(e.message));
 setTimeout(()=>{const d=w.document;const on=d.querySelector('#lessons .on');const ext=d.querySelectorAll('#lessons a.ext').length,btn=d.querySelectorAll('#lessons button[data-n]').length,home=d.querySelector('#lessons a.home')?.getAttribute('href');
  const n0=on&&on.dataset.n;d.querySelector('#lessons button[data-n]:last-of-type').click();const n1=d.querySelector('#lessons .on').dataset.n;
  w.location.hash='#n='+expect;setTimeout(()=>{const n2=d.querySelector('#lessons .on').dataset.n;console.log(file.split('/').pop(),{hashStart:n0,ext,btn,home,afterClick:n1,urlHash:w.location.hash,afterHashChange:n2,errs});res()},200)},800)});
(async()=>{await run(process.env.P12,'#n=5',12);await run(process.env.P35,'#n=30',20);await run(process.env.P35,'',33)})();
