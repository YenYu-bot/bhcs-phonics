const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const file=process.argv[2],first=+process.argv[3],last=+process.argv[4];
const html=fs.readFileSync(file,'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(win){win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){u&&u.onstart&&setTimeout(u.onstart)},onvoiceschanged:null};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:200,actualBoundingBoxAscent:70}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
const w=dom.window;const errs=[];w.addEventListener('error',e=>errs.push(e.message));
setTimeout(()=>{const d=w.document,q=s=>d.querySelector(s);let cards=0,emo=0,svg=0,zhp=0,blank=0,emptysvg=0;
 for(let n=first;n<=last;n++){q(`[data-n="${n}"]`).click();const tabs=[...d.querySelectorAll('#acts [data-a]')].map(b=>b.dataset.a);
  for(const a of ['cards','sounds']){const b=q(`#acts [data-a="${a}"]`);if(!b)continue;b.click();if(a==='cards'){q('[data-cv="all"]')?.click();q('#scope [data-sc="this"]')?.click()}
   for(const c of d.querySelectorAll('.wc')){cards++;const p=c.querySelector('.pic');if(!p){blank++;continue}
    if(p.classList.contains('zhp')){zhp++;if(!p.textContent.trim())blank++}else if(p.querySelector('svg'))svg++;else if(p.querySelector('.svgp')){emptysvg++}else if(p.textContent.trim())emo++;else blank++}}}
 console.log(file.split('/')[2],{cards,emo,svg,zhp,blank,emptysvg,errs:errs.slice(0,3)});},1500);
