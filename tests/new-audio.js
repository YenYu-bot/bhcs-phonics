/* Current-prompt audio gating in both lesson bundles. Simulated speech and clip events. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const tick=()=>new Promise(r=>setTimeout(r,0));
async function fixture(file,{voices=true,mode='self',read='auto'}={}){
  const pending=[];
  const dom=new JSDOM(fs.readFileSync(file,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://phonics.test/#n='+(file.includes('17-40')?20:9),beforeParse(w){
    w.localStorage.setItem('bhp-mode',JSON.stringify(mode));
    w.localStorage.setItem('bhp-read',JSON.stringify(read));
    w.Audio=function(){this.play=()=>Promise.resolve();this.pause=()=>{}};
    w.SpeechSynthesisUtterance=function(t){this.text=t};
    w.speechSynthesis={getVoices:()=>voices?[{lang:'en-US',name:'Test'}]:[],cancel(){},speak(u){pending.push(u)}};
    w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:1}):()=>{}});
  }});
  await tick();
  const w=dom.window,d=w.document,q=id=>d.getElementById(id);
  const options=()=>[...d.querySelectorAll('#lsOpts button')];
  const last=()=>pending.at(-1);
  const complete=u=>{u.onstart?.();u.onend?.()};
  const blocked=()=>{assert.ok(options().length>1);assert.ok(options().every(b=>b.disabled));assert.equal(q('lTot').textContent,'0')};
  const answer=u=>options().find(b=>b.dataset.o===u.text);
  d.querySelector('#acts [data-a="listen"]').click();
  q('lsNext').click();
  return {w,d,q,pending,options,last,complete,blocked,answer};
}
(async()=>{
  for(const name of ['lessons-01-16.html','lessons-17-40.html']){
    const file=path.join(__dirname,'../build',name);
    {
      const {w,d,q,options,last,complete,blocked,answer}=await fixture(file);
      try{
        const original=last();blocked();
        original.onstart();blocked();
        original.onerror({error:'audio-hardware'});blocked();
        assert.ok(q('sbSkip'));assert.ok(!q('sbRead'));
        answer(original).dispatchEvent(new w.MouseEvent('click',{bubbles:true}));blocked();
        q('sbTest').click();q('sndT1').click();
        assert.equal(last().text,'cat');complete(last());blocked();assert.ok(q('sndBar'));
        q('sndT2').click();await tick();blocked();assert.ok(q('sndBar'));
        q('sbAgain').click();assert.equal(last().text,original.text);
        const prior=last();q('lsNext').click();const current=last();
        assert.notEqual(current.text,prior.text);
        complete(prior);blocked();
        prior.onerror({error:'audio-hardware'});blocked();assert.ok(!q('sndBar'));
        current.onstart();blocked();current.onend();
        assert.ok(options().every(b=>!b.disabled));answer(current).click();
        assert.equal(q('lOk').textContent,'1');assert.equal(q('lTot').textContent,'1');
        q('lsNext').click();const abandoned=last();
        d.querySelector('#modeSw [data-mode="class"]').click();q('lsNext').click();
        abandoned.onerror({error:'audio-hardware'});
        complete(abandoned);blocked();assert.ok(!q('sndBar'));
      } finally{w.close()}
    }
    {
      const {w,q,options,blocked}=await fixture(file,{voices:false,mode:'class'});
      try{
        blocked();assert.ok(!q('readBox'));
        q('sbRead').click();
        assert.ok(q('readBox'));assert.ok(q('rbW').classList.contains('hide'));
        assert.ok(options().every(b=>!b.disabled));
        assert.equal(JSON.parse(w.localStorage.getItem('bhp-read')),'teacher');
      } finally{w.close()}
    }
    {
      const {w,q,last,blocked}=await fixture(file,{mode:'self',read:'teacher'});
      try{
        blocked();assert.ok(last());assert.ok(!q('readBox'));
        last().onerror({error:'canceled'});blocked();
        assert.ok(q('sbAgain'));assert.ok(!q('sbRead'));
        q('sbSkip').click();assert.ok(last());blocked();
      } finally{w.close()}
    }
  }
  console.log('PASS: both lesson bundles, pending/error, two demos, retry, skip, stale callbacks and teacher mode');
})().catch(e=>{console.error(e);process.exitCode=1});
