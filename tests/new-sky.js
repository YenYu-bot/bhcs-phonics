/* 每堂標上對應 American School Phonics 的課次：首頁 40 堂、每堂標題下都有 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const SKY=JSON.parse(fs.readFileSync(__P.join(__R,'src/shared/skyline.json'),'utf8'));
const open=(file,n)=>new JSDOM(fs.readFileSync(__P.join(__R,file),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html#n='+n,beforeParse(win){win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){setTimeout(()=>u.onstart&&u.onstart())}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}}).window;
const bad=[];
if(Object.keys(SKY).length!==40)bad.push('json not 40');
setTimeout(()=>{
 for(const [f,a,b] of [['build/lessons-01-16.html',1,16],['build/lessons-17-40.html',17,40]]){
  const d=open(f,a).document;
  for(let n=a;n<=b;n++){d.querySelector(`#lessons [data-n="${n}"]`).click();const t=d.getElementById('wasp').textContent;
   if(!t.includes(SKY[n][1]))bad.push('header L'+n)}}
 const h=new JSDOM(fs.readFileSync(__P.join(__R,'index.html'),'utf8')).window.document;
 const cards=[...h.querySelectorAll('a.lc')];if(cards.length!==40)bad.push('home cards '+cards.length);
 cards.forEach(c=>{const n=+c.querySelector('b').textContent;const s=c.querySelector('.asp');if(!s||s.textContent!=='ASP '+SKY[n][0])bad.push('home L'+n)});
 console.log('bad',bad.length,bad.slice(0,12));process.exit(0)},500);
