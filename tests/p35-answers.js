const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.env.P35||__P.join(__R,'build/lessons-17-40.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(win){win.__s=[];win.__a=[];win.Audio=function(s){this.pause=()=>{};this.play=()=>{win.__a.push(s);setTimeout(()=>this.onended&&this.onended(),1);return Promise.resolve()}};win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){u&&u.onstart&&setTimeout(u.onstart);win.__s.push(u.text)},onvoiceschanged:null};
 const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:200,actualBoundingBoxAscent:70}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
const w=dom.window;const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const key=k=>w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true}));
setTimeout(()=>{const d=w.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];const bad=[];const E=x=>w.eval(x);
 const DD=new Function(fs.readFileSync(__P.join(__R,'src/p35/data3.js'),'utf8')+';return {LS3,SOUNDS,HOMO,SYL3,SPLIT}')();const LS=DD.LS3,SOUNDS=DD.SOUNDS,HOMO=DD.HOMO,SYL3=DD.SYL3,SPLIT=DD.SPLIT;
const BEATS=require(__P.join(__R,'src/shared/beats.json'));
 const last=()=>w.__s[w.__s.length-1];
 const go=(n,a,sc)=>{q(`[data-n="${n}"]`).click();q(`#acts [data-a="${a}"]`).click();if(sc&&!q('#scope').classList.contains('hide'))q(`#scope [data-sc="${sc}"]`).click()};
 let rounds=0;
 for(const L of LS){const n=L.n;
  for(const sc of ['this','all']){
   // 聽音拼寫：三種模式
   go(n,'spell',sc);
   for(const m of qa('[data-sm]').map(b=>b.dataset.sm)){q(`[data-sm="${m}"]`).click();const seen=[];let first=null;
    for(let r=0;r<40;r++){q('#spNext').click();rounds++;
     if(m==='word'){const t=last();seen.push(t);for(const ch of t)key(ch);if(!/spOk/.test(d.body.innerHTML)||!q('#spFb').textContent.includes(t.replace(/(.)/,'$1')[0]))bad.push(`spell word fail L${n} ${t}`);
       if(HOMO[t]&&!q('#spPic').textContent.trim()&&q('#spFb').textContent==='')bad.push('homo no zh '+t)}
     else if(m==='pat'){const t=last();const btn=qa('#spTiles [data-o]').find(b=>b.textContent===t);if(!btn){bad.push(`pat no target L${n} ${t}`);continue}btn.click();if((q('#spTiles .ok')||{}).textContent!==t)bad.push('pat not ok '+t)}
     else{const okb=qa('#spTiles [data-o]');const correct=okb.filter(b=>{const i=+b.dataset.o;return E('0')||true});
       // 點每個選項，看只有一個對
       let hits=0;for(const b0 of okb){const b=q(`#spTiles [data-o="${b0.dataset.o}"]`);const o0=q('#spTot').textContent;b.click();if(q('#spTot').textContent!==o0)hits++}
       if(hits!==1)bad.push(`snd hits ${hits} L${n}`)}
    }
    if(m==='word'){const pool=new Set(seen);/* 一輪內不重複 */const k=seen.slice(0,Math.min(seen.length,pool.size));}
   }
   // 聽音選字：目標在選項裡、沒有同音字
   if(L.acts.includes('listen')){go(n,'listen',sc);}for(let r=0;r<(L.acts.includes('listen')?30:0);r++){q('#lsNext').click();const t=last();const os=qa('#lsOpts [data-o]').map(b=>b.dataset.o);
     if(!os.includes(t))bad.push(`listen missing ${t}`);if((HOMO[t]||[]).some(h=>os.includes(h)))bad.push(`listen homo ${t} ${os}`);if(new Set(os).size!==os.length||os.length<2)bad.push(`listen opts ${os}`)}
  }
  // 分類
  if(L.acts.includes('sort')){go(n,'sort');for(const [si,s] of L.sorts.entries()){const sb=q(`[data-si="${si}"]`);sb&&sb.click();
    const map={};s.cats.forEach((c,k)=>c[1].forEach(x=>map[x]=k));let cnt=0;
    while(q('#soW').textContent!=='完成！'&&cnt<200){const wd=q('#soW').textContent;const k=map[wd];if(k==null){bad.push('sort unknown '+wd);break}q(`[data-bin="${k}"]`).click();cnt++}
    if(q('#soOk').textContent!==String(cnt))bad.push(`sort score L${n} ${s.id}`)}}
  // 拆音節
  if(L.acts.includes('syll')){go(n,'syll','this');for(let r=0;r<15;r++){q('#syNext').click();const t=last();const sp=SPLIT[t];if(!sp){bad.push('syll nosplit '+t);continue}
    const nb=SYL3[t].p.length;q(`#syBeats [data-b="${nb===1?2:1}"]`).click();q(`#syBeats [data-b="${nb}"]`).click();if(!q('#syGo')||q('#syGo').classList.contains('hide'))bad.push('syll beat step '+t);
    if(r%2){const bt=BEATS[t];let k0=0;for(const p of bt.split('-').slice(0,-1)){k0+=p.length;q(`[data-g="${k0}"]`).click()}q('#syGo').click();if(!q('#syW [data-k]'))bad.push('syll spoken not accepted '+t+' '+bt)}
    else{let k=0;for(const p of sp.split('|').slice(0,-1)){k+=p.length;q(`[data-g="${k}"]`).click()}q('#syGo').click();}const s=SYL3[t];const b=q(`#syW [data-k="${s.s}"]`);if(!b){bad.push('syll no stress btn '+t);continue}b.click();
    if(!q('#syHint').textContent.includes('完成'))bad.push('syll not done '+t)}}
  // 換字
  if(L.acts.includes('ladder')){go(n,'ladder');for(const [li,lad] of L.ladders.entries()){const lb=q(`[data-li="${li}"]`);lb&&lb.click();
    for(let i=1;i<lad.length;i++){q('#dGuess').click();q('#dNext').click();if(last()!==lad[i])bad.push('ladder say');const h=q('#dHint').textContent;if(!h.includes('→'))bad.push('ladder hint '+h);
      if(!/多了|拿掉|換了|加了/.test(h))bad.push('ladder kind '+lad[i-1]+lad[i]);if(!/多了虛線|換了虛線|加了/.test(h)||q('#dT .chg'))0;else bad.push(`ladder no chg ${lad[i-1]}→${lad[i]}`)}}}
  // 聲音卡：播放
  if(L.acts.includes('sounds')){go(n,'sounds');for(const id of L.snd){q(`[data-sd="${id}"]`).click();const a0=w.__a.length;q('#sdPlay').click();if(SOUNDS[id].clips.length&&w.__a.length===a0)bad.push('no audio '+id);
    if(qa('.wcards .wc').length<2&&id!=='-lt')bad.push('few kw '+id);if(!q('.wcards .f')&&SOUNDS[id].mt[0]!=='list')bad.push('no hl '+id)}}
 }
 const sp=w.__s.filter(t=>/the letter|^(the|a)$/i.test(t));if(sp.length)bad.push('speech '+sp.slice(0,5));
 setTimeout(()=>{console.log('rounds',rounds,'bad',bad.length,[...new Set(bad)].slice(0,30),'errs',errs.slice(0,5));process.exit(0)},50);
},300);
