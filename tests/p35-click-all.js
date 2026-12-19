const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.env.P35||__P.join(__R,'build/lessons-17-40.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(win){win.__s=[];win.__a=[];win.Audio=function(s){this.src=s;this.pause=()=>{};this.play=()=>{win.__a.push(s);setTimeout(()=>this.onended&&this.onended(),1);return Promise.resolve()}};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'Samantha'}],cancel(){},speak(u){u&&u.onstart&&setTimeout(u.onstart);win.__s.push(u.text)},onvoiceschanged:null};
 const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:200,actualBoundingBoxAscent:70}):(typeof k==='string'&&/^(fill|stroke|line|font|text|global)/.test(k)&&!/^(fillRect|fillText|strokeRect)$/.test(k)&&!['fill','stroke','lineTo'].includes(k))?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
 win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
const w=dom.window;const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const origErr=w.console.error;w.console.error=(...a)=>errs.push(a.join(' '));
setTimeout(()=>{const d=w.document;
 const LS=w.eval('typeof LS')==='undefined'?null:null;
 const stage=()=>d.getElementById('stage');
 let clicks=0;
 for(let n=17;n<=40;n++){
  d.querySelector(`[data-n="${n}"]`).click();
  const acts=[...d.querySelectorAll('#acts [data-a]')].map(b=>b.dataset.a);
  for(const a of acts){for(const sc of ['this','all']){
    d.querySelector(`#acts [data-a="${a}"]`).click();
    const scb=d.querySelector(`#scope [data-sc="${sc}"]`);if(!d.getElementById('scope').classList.contains('hide'))scb.click();
    for(let rep=0;rep<3;rep++){
     const bs=[...stage().querySelectorAll('button')].filter(b=>!['tNew','tfReset','sFlash'].includes(b.id));
     for(const b of bs){if(!d.body.contains(b))continue;try{b.click();clicks++}catch(e){errs.push(`L${n} ${a} ${b.textContent}: ${e.message}`)}}
    }
    if(!stage().innerHTML.trim())errs.push(`empty stage L${n} ${a}`);
  }}
 }
 console.log('clicks',clicks,'errors',errs.length,errs.slice(0,15));
 process.exit(0)},300);
