/* 聲音備援：沒有英文語音、語音沒開始播、學生練習時鎖住選項 */
const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const mk=(file,{voices,starts=true,mode,read})=>{const dom=new JSDOM(fs.readFileSync(file,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/p.html#n='+(file.includes('17-40')?20:9),beforeParse(win){
  if(mode)win.localStorage.setItem('bhp-mode',JSON.stringify(mode));if(read)win.localStorage.setItem('bhp-read',JSON.stringify(read));
  win.__s=[];win.Audio=function(s){this.play=()=>Promise.resolve()};win.SpeechSynthesisUtterance=function(t){this.text=t};
  win.speechSynthesis={getVoices:()=>voices?[{lang:'en-US',name:'S'}]:[],cancel(){},speaking:false,speak(u){win.__s.push(u.text);if(starts)setTimeout(()=>u.onstart&&u.onstart())},onvoiceschanged:null};
  const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:1}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
  return dom.window};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const bad=[];
(async()=>{
 for(const file of [__P.join(__R,'build/lessons-01-16.html'),__P.join(__R,'build/lessons-17-40.html')]){const tag=file.split('/').pop();
  // 1 上課投影、沒有英文語音 → 自動改老師朗讀，選項可以按
  let w=mk(file,{voices:false});await wait(300);let d=w.document;d.querySelector('#acts [data-a="listen"]').click();d.getElementById('lsNext').click();await wait(50);
  if(!d.getElementById('readBox'))bad.push(tag+' no readBox');if(d.getElementById('stage').classList.contains('nosnd'))bad.push(tag+' class locked');
  if(JSON.parse(w.localStorage.getItem('bhp-read'))!=='teacher')bad.push(tag+' read not saved');
  const rb=d.getElementById('rbW');if(!rb||!rb.classList.contains('hide'))bad.push(tag+' answer visible');d.getElementById('rbShow').click();if(rb.classList.contains('hide'))bad.push(tag+' rbShow');
  // 2 學生練習、沒有語音 → 鎖住、有換一題
  w=mk(file,{voices:false,mode:'self'});await wait(300);d=w.document;d.querySelector('#acts [data-a="listen"]').click();d.getElementById('lsNext').click();await wait(50);
  if(!d.getElementById('stage').classList.contains('nosnd'))bad.push(tag+' self not locked');if(!d.getElementById('sbSkip'))bad.push(tag+' no skip');if(d.getElementById('sbRead'))bad.push(tag+' self has teacher button');
  const first=[...d.querySelectorAll('#lsOpts [data-o]')].map(b=>b.dataset.o).join();d.getElementById('sbSkip').click();await wait(50);
  // 換一題後會再播一次（仍失敗），題目要換
  const second=[...d.querySelectorAll('#lsOpts [data-o]')].map(b=>b.dataset.o).join();if(first===second)bad.push(tag+' skip same');
  // 3 有語音但沒開始播 → 2.5 秒後鎖住；上課投影有「改成老師朗讀」
  w=mk(file,{voices:true,starts:false});await wait(300);d=w.document;d.querySelector('#acts [data-a="listen"]').click();d.getElementById('lsNext').click();await wait(2700);
  if(!d.getElementById('stage').classList.contains('nosnd'))bad.push(tag+' silent not locked');if(!d.getElementById('sbRead'))bad.push(tag+' no read btn');
  d.getElementById('sbRead').click();await wait(20);if(d.getElementById('stage').classList.contains('nosnd')||!d.getElementById('readBox'))bad.push(tag+' sbRead');
  // 4 正常 → 不鎖、沒有提示框
  w=mk(file,{voices:true});await wait(300);d=w.document;d.querySelector('#acts [data-a="listen"]').click();d.getElementById('lsNext').click();await wait(2700);
  if(d.getElementById('stage').classList.contains('nosnd')||d.getElementById('sndBar')||d.getElementById('readBox'))bad.push(tag+' ok but locked');
  if(!d.getElementById('sndTip'))bad.push(tag+' no tip');d.getElementById('tipGo').click();if(d.getElementById('fSnd').classList.contains('hide'))bad.push(tag+' panel');
 }
 console.log('bad',bad.length,bad);process.exit(0)})();
