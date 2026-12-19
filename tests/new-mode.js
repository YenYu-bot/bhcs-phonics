/* 上課投影／學生練習、現在做什麼／下一步、老師工具 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const open=(file,n,mode)=>new JSDOM(fs.readFileSync(__P.join(__R,file),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html#n='+n,beforeParse(win){if(mode)win.localStorage.setItem('bhp-mode',JSON.stringify(mode));win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){setTimeout(()=>u.onstart&&u.onstart())}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}}).window;
const bad=[];
setTimeout(()=>{
 for(const [f,a,b] of [['build/lessons-01-16.html',1,16],['build/lessons-17-40.html',17,40]]){
  let w=open(f,a);let d=w.document,q=s=>d.querySelector(s);
  // 上課投影：每堂都有主線、現在/下一步能一路走到最後
  for(let n=a;n<=b;n++){q(`#lessons [data-n="${n}"]`).click();const bar=d.getElementById('nowbar');if(n>=38&&n<=40)continue;
    if(bar.classList.contains('hide')){bad.push('no nowbar L'+n);continue}
    const main=[...d.querySelectorAll('#acts > [data-a]')].map(x=>x.dataset.a);let steps=0;
    while(q('#nowGo')&&steps<12){q('#nowGo').click();steps++}
    if(steps+1!==main.length)bad.push(`L${n} steps ${steps+1} main ${main.length}`);
    const notes=d.getElementById('notes');if(notes.previousElementSibling&&!notes.previousElementSibling.classList.contains('headrow'))bad.push('notes not on top L'+n)}
  if(!d.getElementById('tools').classList.contains('hide'))bad.push('tools open');q('#toolsT').click();if(d.getElementById('tools').classList.contains('hide'))bad.push('tools toggle');
  // 學生練習：沒有過關、沒有教師提示
  w=open(f,a===1?8:32,'self');d=w.document;q=s=>d.querySelector(s);
  if(q('#acts [data-a^="test"]'))bad.push('self shows test');if(!d.body.classList.contains('self'))bad.push('body.self');
  if(q('#modeSw [data-mode="self"]').getAttribute('aria-pressed')!=='true')bad.push('mode pressed');
  q('#modeSw [data-mode="class"]').click();if(!q('#acts [data-a^="test"]'))bad.push('class no test');
 }
 const home=new JSDOM(fs.readFileSync(__P.join(__R,'index.html'),'utf8'),{runScripts:'dangerously',url:'https://x.test/'}).window;
 if(!home.document.querySelector('[data-mode]'))bad.push('home no mode choice');
 console.log('bad',bad.length,bad.slice(0,12));process.exit(0)},500);
