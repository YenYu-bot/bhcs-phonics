/* 網站顯示的切法是唸音切法（和 VocabMaster 一樣）：fa·mi·ly、ba·na·na、ca·mel；畫面上不能再出現 fam·i·ly 這種顯示 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const B=require(__P.join(__R,'src/shared/beats.json'));
const DD=new Function(fs.readFileSync(__P.join(__R,'src/p35/data3.js'),'utf8')+';return {SPLIT,LS3}')();
const w=new JSDOM(fs.readFileSync(__P.join(__R,'build/lessons-17-40.html'),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html#n=37',beforeParse(win){win.Audio=function(){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){setTimeout(()=>u.onstart&&u.onstart())}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}}).window;
const bad=[];const wrongDots=Object.keys(B).filter(x=>B[x].toLowerCase()!==DD.SPLIT[x].toLowerCase().replace(/\|/g,'-')).map(x=>DD.SPLIT[x].replace(/\|/g,'·'));
setTimeout(()=>{const d=w.document,q=s=>d.querySelector(s);let seen=0;
 for(let n=17;n<=40;n++){q(`#lessons [data-n="${n}"]`).click();
  for(const a of ['cards','blend','flash']){const b=q(`#acts [data-a="${a}"]`);if(!b)continue;b.click();if(a==='cards'){q('[data-cv="all"]')?.click();q('#scope [data-sc="this"]')?.click()}
   if(a==='blend'){for(const c of [...d.querySelectorAll('[data-bw]')]){c.click();const word=c.dataset.bw;if(!B[word])continue;seen++;
      const tiles=[...d.querySelectorAll('#bT .tile')].map(t=>t.classList.contains('sep')?'·':t.querySelector('b').textContent).join('');
      const want=B[word].replace(/-/g,'·');if(tiles.toLowerCase()!==want.toLowerCase()&&!(word==='glasses'))bad.push(`blend tiles ${word} ${tiles} ≠ ${want}`)}}
   const txt=d.getElementById('stage').textContent;for(const x of wrongDots)if(txt.includes(x))bad.push(`L${n} ${a} shows ${x}`)}}
 q('#lessons [data-n="37"]').click();q('#acts [data-a="cards"]').click();q('[data-cv="all"]').click();q('#scope [data-sc="this"]').click();
 if(!d.getElementById('stage').textContent.includes('fa·mi·ly'))bad.push('L37 cards no fa·mi·ly');
 console.log('blend words',seen,'bad',bad.length,[...new Set(bad)].slice(0,12));process.exit(0)},400);
