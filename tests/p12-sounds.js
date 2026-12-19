const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.env.P12||__P.join(__R,'build/lessons-01-16.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(win){win.__a=[];win.__t=[];win.Audio=function(s){this.src=s;this.play=()=>{win.__a.push(s);return Promise.resolve()}};
 win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'S'}],cancel(){},speak(u){u&&u.onstart&&setTimeout(u.onstart)},onvoiceschanged:null};
 const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:200,actualBoundingBoxAscent:70}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
const w=dom.window;const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const __SFX=JSON.parse(fs.readFileSync(__P.join(__R,'js/lessons-01-16.js'),'utf8').match(/const SFXD=(\{.*?\});\n/s)[1]);const __clip=f=>Buffer.from(__SFX[f].split(',')[1],'base64');
const crypto=require('crypto');const md5=b=>crypto.createHash('md5').update(b).digest('hex');
const exp={};for(const l of 'abcdefghijklmnopqrstuvwxyz'){const f=l==='q'?'qu':l==='k'?'c':l;exp[l]=md5(__clip(f))}
setTimeout(()=>{const d=w.document,q=s=>d.querySelector(s);const bad=[];
 const go=(n,a)=>{q(`[data-n="${n}"]`).click();q(`#acts [data-a="${a}"]`).click()};
 go(7,'letters');
 for(const l of 'abcdefghijklmnopqrstuvwxyz'){q(`#lg [data-l="${l}"]`).click();
  if(!q('#recPlay').textContent.includes('預設音'))bad.push('label '+l);if(!q('.mouth')||q('.mouth').textContent.length<15)bad.push('mouth '+l);
  q('#recPlay').click();const s=w.__a.at(-1);const b=Buffer.from(s.split(',')[1],'base64');if(md5(b)!==exp[l])bad.push('wrong '+l);}
 // teacher override
 w.localStorage.setItem('bhp12-rec-b',JSON.stringify('data:audio/webm;base64,AAAA'));
 q('#lg [data-l="a"]').click();q('#lg [data-l="b"]').click();
 if(!q('#recPlay').textContent.includes('老師錄音'))bad.push('teacher label '+q('#recPlay').textContent);
 q('#recPlay').click();if(!w.__a.at(-1).startsWith('data:audio/webm'))bad.push('override '+w.__a.at(-1).slice(0,30));
 if(!q('#defPlay'))bad.push('no defPlay');else{q('#defPlay').click();if(md5(Buffer.from(w.__a.at(-1).split(',')[1],'base64'))!==exp.b)bad.push('defPlay')}
 if(!d.querySelector('footer.credit')||!d.querySelector('footer.credit').textContent.includes('Phonicademy'))bad.push('credit');
 console.log('bad',bad.length,bad,'errs',errs,'plays',w.__a.length);
},300);
