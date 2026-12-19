/* 拆音節：聽音拍節 → 拼字切塊；切成唸音切法不算錯；切錯時說出哪裡錯 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const DD=new Function(fs.readFileSync(__P.join(__R,'src/p35/data3.js'),'utf8')+';return {SYL3,SPLIT,SEG3}')();const BEATS=require(__P.join(__R,'src/shared/beats.json'));
const dom=new JSDOM(fs.readFileSync(__P.join(__R,'build/lessons-17-40.html'),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html#n=37',beforeParse(win){win.__s=[];win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){win.__s.push(u.text);setTimeout(()=>u.onstart&&u.onstart())}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
const w=dom.window;const bad=[];
setTimeout(()=>{const d=w.document,q=s=>d.querySelector(s);
 const notes=d.getElementById('notesBody').textContent;if(/母音數\s*=\s*音節數/.test(notes))bad.push('old rule still in L37 notes');if(!notes.includes('rain'))bad.push('rain example missing');
 q('#acts [data-a="syll"]').click();let seen=0,spoken=0,inside=0;
 for(let r=0;r<60;r++){q('#syNext').click();const t=w.__s.at(-1);const n=DD.SYL3[t].p.length;
  // 拍錯 → 不前進
  q(`#syBeats [data-b="${n===4?3:n+1}"]`).click();if(!q('#syGo').classList.contains('hide'))bad.push('wrong beat advanced '+t);
  q(`#syBeats [data-b="${n}"]`).click();
  // 切在一個拼法單位中間 → 說出那個單位
  const units=(DD.SEG3[t]||[]).filter(x=>x[2]!=='b'&&x[0].replace(/_/g,'').length>=2);let k=0,cutIn=null;for(const x of (DD.SEG3[t]||[]).filter(x=>x[2]!=='b')){const s=x[0].replace(/_/g,'');if(s.length>=2&&k>0){cutIn=[k+1,s];break}k+=s.length}
  if(cutIn){q(`[data-g="${cutIn[0]}"]`).click();q('#syGo').click();const fb=q('#syFb').textContent;if(!fb.includes(cutIn[1])&&!fb.includes('刀'))bad.push('inside msg '+t+' '+fb);else inside++;if(!q('.gap.bad')&&fb.includes(cutIn[1]))bad.push('no red gap '+t);q(`[data-g="${cutIn[0]}"]`).click()}
  // 切成唸音切法 → 對；拼讀規則的切法也接受（上面）
  const bt=BEATS[t];let p0=0;for(const p of bt.split('-').slice(0,-1)){p0+=p.length;q(`[data-g="${p0}"]`).click()}q('#syGo').click();
  if(!q('#syW [data-k]'))bad.push('not accepted '+t+' '+bt);if(bt.replace(/-/g,'|').toLowerCase()!==DD.SPLIT[t].toLowerCase()){spoken++}
  q(`#syW [data-k="${DD.SYL3[t].s}"]`).click();{const fb=q('#syFb').textContent.toLowerCase();if(!fb.includes(bt)&&!fb.includes(bt.replace(/-/g,'·')))bad.push('finish no beat '+t)}
  if(t==='family'&&!/fa-mi-ly/.test(q('#syFb').textContent))bad.push('family not fa-mi-ly');seen++}
 // 切成拼讀規則的切法（fam|i|ly）也算對，並說明唸音切法
 for(let r=0;r<40;r++){q('#syNext').click();const t=w.__s.at(-1);const n=DD.SYL3[t].p.length;q(`#syBeats [data-b="${n}"]`).click();
  const wr=DD.SPLIT[t];if(wr.replace(/\|/g,'-').toLowerCase()===BEATS[t].toLowerCase())continue;let k=0;for(const p of wr.split('|').slice(0,-1)){k+=p.length;q(`[data-g="${k}"]`).click()}q('#syGo').click();
  if(!q('#syW [data-k]'))bad.push('written not accepted '+t);if(!q('#syFb').textContent.includes('拼讀規則')||!q('#syFb').textContent.includes(BEATS[t]))bad.push('written msg '+t)}
 console.log('rounds',seen,'spoken-diff',spoken,'inside-checked',inside,'bad',bad.length,bad.slice(0,10));process.exit(0)},400);
