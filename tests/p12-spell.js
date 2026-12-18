const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(__P.join(__R,'src/p12/d.json'),'utf8'));
const html=fs.readFileSync(process.env.P12||__P.join(__R,'build/lessons-01-16.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(win){win.__s=[];win.__a=[];win.Audio=function(s){this.play=()=>{win.__a.push(s);return Promise.resolve()}};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){win.__s.push(u.text)},onvoiceschanged:null};
 const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:200,actualBoundingBoxAscent:70}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
const w=dom.window;const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const crypto=require('crypto');const md5=b=>crypto.createHash('md5').update(b).digest('hex');
const snd={};for(const l of 'abcdefghijklmnopqrstuvwxyz'){const f=l==='q'?'qu':l==='k'?'c':l;snd[md5(fs.readFileSync((process.env.AUDIO_DIR||__P.join(__R,'../phonicademy/phonemes'))+'/'+f+'.mp3'))]=snd[md5(fs.readFileSync((process.env.AUDIO_DIR||__P.join(__R,'../phonicademy/phonemes'))+'/'+f+'.mp3'))]||[];snd[md5(fs.readFileSync((process.env.AUDIO_DIR||__P.join(__R,'../phonicademy/phonemes'))+'/'+f+'.mp3'))].push(l)}
const key=k=>w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true}));
setTimeout(()=>{const d=w.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];const bad=[];let n0=0;
 const go=(n,a,sc)=>{q(`[data-n="${n}"]`).click();const b=q(`#acts [data-a="${a}"]`);if(!b){bad.push('no tab L'+n);return false}b.click();if(sc&&!q('#scope').classList.contains('hide'))q(`#scope [data-sc="${sc}"]`).click();return true};
 for(let n=1;n<=16;n++)for(const sc of ['this','all']){if(!go(n,'spell',sc))continue;
  const modes=n<=8?[null]:['word','snd'];
  for(const m of modes){if(m)q(`[data-sm="${m}"]`).click();const seen=[];
   const rounds=+(n<=8?40:60);
   for(let r=0;r<rounds;r++){q('#spNext').click();n0++;
    if(m==='word'||(!m&&false)){const said=w.__s.at(-1);const word=said.replace(' ','-');
      if(!/^[a-z]+$/.test(word))bad.push('word? '+said);if(D.ZH[word]==null)bad.push('noZH '+word);
      seen.push(word);
      const slots=qa('#spSlots .slot');if(slots.length!==word.length)bad.push('slots '+word);
      const tl=qa('#spTiles [data-t]').map(b=>b.textContent);for(const ch of word){const i=tl.indexOf(ch);if(i<0)bad.push('tile miss '+word)}
      // wrong attempt first on some rounds via keyboard
      if(r%3===0){const wrong=tl.find(t=>t!==word[0]);const i=tl.indexOf(wrong);q(`#spTiles [data-t="${i}"]`).click();for(let k=1;k<word.length;k++){const used=new Set();}
        // fill rest
        while(qa('#spSlots .slot').some(s=>!s.textContent)){const free=qa('#spTiles [data-t]:not([disabled])');free[0].click()}
        if(!qa('#spSlots .slot.no').length && wrong!==word[0])bad.push('no red '+word);
        key('Backspace');// clear all
        while(qa('#spSlots .slot').some(s=>s.textContent))key('Backspace');}
      for(const ch of word)key(ch);
      if(qa('#spSlots .slot.ok').length!==word.length)bad.push('not ok '+word+' '+qa('#spSlots .slot').map(s=>s.textContent).join(''));
      if(!q('#spFb').textContent.includes(word))bad.push('fb '+word);
    }else{const s=w.__a.at(-1);const h=md5(Buffer.from(s.split(',')[1],'base64'));const ls=snd[h];
      const tiles=qa('#spTiles [data-t]').map(b=>b.textContent);const right=tiles.find(t=>ls.includes(t));
      if(!right){bad.push(`L${n} ${sc} no right tile ${ls} [${tiles}]`);continue}
      if(n<=8){const allowed=n<=7&&sc==='this'?LSL(n):null;}
      seen.push(right);
      const wrong=tiles.find(t=>!ls.includes(t));if(wrong){q(`#spTiles [data-t="${tiles.indexOf(wrong)}"]`).click();if(q('#spFb').textContent)bad.push('fb after wrong')}
      q(`#spTiles [data-t="${tiles.indexOf(right)}"]`).click();if(!q('#spTiles .ok'))bad.push('snd ok L'+n)}
   }
   // no repeat check: first pool-size draws distinct
   const pool=+q('#spLeft').textContent;
   if(n===9&&m==='word'&&sc==='this'){const first=seen.slice(0,10);if(new Set(first).size!==first.length)bad.push('repeat '+first)}
  }
 }
 function LSL(n){return null}
 // block1 tiles only taught letters
 go(1,'spell','this');q('#spNext').click();const t1=qa('#spTiles [data-t]').map(b=>b.textContent).join('');if(t1!=='abcd')bad.push('L1 tiles '+t1);
 // show answer
 go(10,'spell','this');q('[data-sm="word"]').click();q('#spNext').click();q('#spShow').click();if(!qa('#spSlots .slot.ok').length)bad.push('show');
 // L16 pool no sight
 console.log('rounds',n0,'bad',bad.length,bad.slice(0,15),'errs',errs);
},300);
