const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.env.P35||__P.join(__R,'build/lessons-17-40.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(win){win.__s=[];win.Audio=function(){this.pause=()=>{};this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){u&&u.onstart&&setTimeout(u.onstart);win.__s.push(u.text)},onvoiceschanged:null};
 const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:200,actualBoundingBoxAscent:70}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
const w=dom.window;
setTimeout(()=>{const d=w.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];const out=[];
 for(const [n,a] of [[24,'test3'],[32,'test4'],[40,'test5']]){q(`[data-n="${n}"]`).click();q(`#acts [data-a="${a}"]`).click();
  out.push(n+' '+qa('#tParts button').map(b=>b.textContent).join(' / '));
  qa('#tParts [data-p]').forEach(b=>{if(b.dataset.p==='sum')return;b.click();const t=q('#tBody').textContent.replace(/\s+/g,' ').slice(0,140);out.push('  '+t)});
 }
 // 每一堂：連看 20 題聽音選字，一輪內不重複
 const dup=[];for(let n=17;n<=39;n++){q(`[data-n="${n}"]`).click();const ab=q('#acts [data-a="listen"]');if(!ab)continue;ab.click();q('#scope [data-sc="this"]')?.click();
  const left=+q('#lLeft').textContent;const seen=[];for(let r=0;r<left;r++){q('#lsNext').click();seen.push(w.__s[w.__s.length-1])}if(new Set(seen).size!==seen.length)dup.push(n)}
 out.push('dup rounds '+dup);
 q('[data-n="31"]').click();q('#acts [data-a="blend"]').click();q('[data-bw="cookie"]')?.click();out.push(q('#bT').textContent.replace(/\s+/g,' ')+' | '+q('#bZ').textContent);
 q('[data-n="36"]').click();q('#acts [data-a="blend"]').click();const b1=qa('[data-bw]')[3];b1.click();out.push(q('#bT').textContent.replace(/\s+/g,' ')+' | '+q('#bZ').textContent);
 q('[data-n="17"]').click();q('#acts [data-a="sounds"]').click();out.push(q('#sdCard').textContent.replace(/\s+/g,' ').slice(0,300));
 console.log(out.join('\n'));process.exit(0)},300);
