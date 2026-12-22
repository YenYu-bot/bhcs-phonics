import { OBJECTIVES,CAP,mergeClaims,lessonPoints,normalizeLessons } from './points.mjs';
import { CLOUD_ENABLED,connectCloud } from './cloud.mjs';
const $=id=>document.getElementById(id), lesson=9;
const names=['聽音辨識','拼讀組字','換一個音','聽音拼寫','新字小檢核'];
const stationNames=['聽聲音','拼字母','換個音','聽寫字','新字挑戰'];
const stationGlyphs=['音','拼','換','寫','挑'];
const words=[
 [{word:'cat',choices:['cat','hat','mat']},{word:'fan',choices:['man','fan','pan']},{word:'map',choices:['cap','tap','map']},{word:'bag',choices:['bag','tag','rag']}],
 [{word:'hat',letters:['t','h','a']},{word:'man',letters:['a','n','m']},{word:'dad',letters:['d','a','d']},{word:'ham',letters:['m','a','h']}],
 [{word:'hat',from:'cat',hint:'把開頭 c 改成 h',choices:['hat','had','cat']},{word:'fan',from:'man',hint:'把開頭 m 改成 f',choices:['man','fat','fan']},{word:'cap',from:'map',hint:'把開頭 m 改成 c',choices:['can','cap','map']},{word:'tag',from:'bag',hint:'把開頭 b 改成 t',choices:['tag','bag','tap']}],
 [{word:'cat'},{word:'man'},{word:'map'},{word:'bag'}],
 [{word:'cab',choices:['cab','cap','cat']},{word:'lad',choices:['mad','lad','lap']},{word:'sap',choices:['sat','sap','nap']},{word:'nag',choices:['nag','nap','bag']}]
];
const demoKey='bhp-demo-lesson9-points-v1';
function demoRead(){try{return normalizeLessons(JSON.parse(localStorage.getItem(demoKey)||'{}'))}catch{return {}}}
let saved=demoRead(),pending=[],mode='self',step=0,q=0,answered=false,audioReady=false,promptSerial=0,teacherSlide=0,tiles=[],cloud=null,owner=null,saveBusy=false;
const correct=words.map(()=>new Set());
const needsAudio=()=>step!==2;
const active=()=>words[step][q];
const earned=()=>mergeClaims(saved,lesson,pending).lessons.L09||[];
let finished=false;
function speak(word,waitForEnd=true){
  const serial=++promptSerial;
  const current=()=>serial===promptSerial&&mode==='self'&&!answered;
  if(waitForEnd){audioReady=false;syncAnswerControls();feedback('正在播放，仔細聽！');document.querySelector('#challenge .sound')?.setAttribute('aria-busy','true')}
  try{
    const voices=speechSynthesis.getVoices(),v=voices.find(x=>/^en[-_]US$/i.test(x.lang))||voices.find(x=>/^en/i.test(x.lang));
    if(!v)throw Error('no voice');
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(word);u.voice=v;u.lang=v.lang;u.rate=.8;
    let started=false,settled=false;const timeout=setTimeout(()=>finish(false),15000);
    function finish(ok){if(settled)return;settled=true;clearTimeout(timeout);if(!waitForEnd||!current())return;audioReady=ok;syncAnswerControls();document.querySelector('#challenge .sound')?.setAttribute('aria-busy','false');feedback(ok?'聽到了嗎？選出你聽到的字。':'聲音沒播出來，重播或略過都可以。這題不扣分。',ok?'':'error')}
    u.onstart=()=>started=true;u.onend=()=>finish(started);u.onerror=()=>finish(false);
    speechSynthesis.speak(u);
  }catch{if(waitForEnd&&current()){document.querySelector('#challenge .sound')?.setAttribute('aria-busy','false');feedback('這台裝置沒有可用的英文語音。重播或略過此題，不扣分。','error')}}
}
function points(){
  const projected=lessonPoints(mergeClaims(saved,lesson,pending).lessons,lesson);
  $('score').textContent=projected;
  $('pointNote').textContent=CLOUD_ENABLED&&owner?(pending.length?'待儲存 '+(projected-lessonPoints(saved,lesson))+' 分':'已同步'):'試用・不計正式分數';
  $('milestones').replaceChildren(...names.map((n,i)=>{const li=document.createElement('li');const earned=(saved.L09||[]).includes(OBJECTIVES[i]);li.textContent=n+'：'+(earned?'4 / 4 分':pending.includes(OBJECTIVES[i])?'待存 4 分':'未完成');return li}));
  drawJourney();
}
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function button(label,cls,handler){const b=el('button',label,cls);b.type='button';b.onclick=handler;return b}
function feedback(message,kind=''){
  $('guide').className='guide'+(kind?' '+kind:'');
  $('feedback').textContent=message;
}
function soundButton(label,handler){
  const b=button('', 'sound',handler);
  b.setAttribute('aria-busy','false');
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor"/><path d="M21 11c3 3 3 7 0 10m4-14c5 5 5 13 0 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  b.append(el('span',label));return b;
}
function coloredWord(word,cls='word'){
  const out=el('div','',cls);
  for(const ch of word)out.append(el('span',ch,ch==='a'?'phon-vowel':''));
  return out;
}
function goStation(i){
  if(mode!=='self'||saveBusy||i<0||i>=words.length)return;
  step=i;
  const unfinished=words[i].findIndex((_,j)=>!correct[i].has(j));
  q=unfinished===-1?0:unfinished;
  finished=false;render();document.querySelector('#challenge h2')?.focus({preventScroll:true});
}
function drawJourney(){
  const done=earned();
  $('journey').replaceChildren(...stationNames.map((name,i)=>{
    const isEarned=done.includes(OBJECTIVES[i]);
    const b=button('','mission'+(step===i&&!finished?' active':'')+(isEarned?' earned':''),()=>goStation(i));
    b.setAttribute('aria-label',name+(isEarned?'，已獲得四分':'，尚未完成'));
    if(step===i&&!finished)b.setAttribute('aria-current','step');
    b.append(el('span',isEarned?'✓':stationGlyphs[i],'badge'));
    const txt=el('span',name);txt.append(el('small',isEarned?'已收集':'4 分'));b.append(txt);return b;
  }));
}
function drawDots(){
  $('dots').replaceChildren(...words[step].map((_,i)=>el('i','',(correct[step].has(i)?'correct ':'')+(i===q?'current':''))));
}

function syncAnswerControls(){
  for(const b of document.querySelectorAll('#challenge [data-answer]'))b.disabled=answered||(!audioReady&&needsAudio());
}
function answer(value,control){
  if(mode!=='self'||answered||(needsAudio()&&!audioReady))return;
  if(String(value).trim().toLowerCase()!==active().word){if(control)control.classList.add('wrong');feedback(step===2?'仔細比對第一個字母，再試一次！':'沒關係，重新聽一次，再試試看。','retry');return}
  answered=true;correct[step].add(q);syncAnswerControls();if(control){control.classList.remove('wrong');control.classList.add('correct')}
  drawDots();feedback('好棒！'+active().word+' 有短 a 的聲音。','success');
  if(correct[step].size===words[step].length&&!((saved.L09||[]).includes(OBJECTIVES[step])||pending.includes(OBJECTIVES[step]))){
    if(CLOUD_ENABLED&&owner){pending.push(OBJECTIVES[step]);feedback('徽章收集成功！4 分待儲存。','success')}
    else{const res=mergeClaims(saved,lesson,[OBJECTIVES[step]]);try{localStorage.setItem(demoKey,JSON.stringify(res.lessons));saved=res.lessons;feedback('徽章收集成功！獲得 4 分（示範）。','success')}catch{feedback('示範積分未能保存，請確認瀏覽器設定。','error')}}
    points();
  }
  $('next').disabled=false;$('skip').disabled=true;
}
function render(){
  ++promptSerial;try{speechSynthesis.cancel()}catch{};finished=false;answered=false;audioReady=!needsAudio();tiles=[];
  const item=active(), box=$('challenge');box.replaceChildren();
  $('stepTitle').textContent='第 '+(step+1)+' 站';$('stepName').textContent=names[step];$('bar').style.width=(step+1)*20+'%';$('questionCount').textContent=(q+1)+' / 4 題';
  feedback(needsAudio()?'先按播放題目，耳朵準備好！':'試著換掉一個子音。');drawJourney();drawDots();$('skip').disabled=false;$('back').disabled=step===0;$('next').disabled=true;$('next').textContent=q===3?(step===4?'查看成果':'下一項'):'下一題';
  const title=el('h2',step===0?'聽到哪一個字？':step===1?'聽一聽，組成這個字':step===2?'換一個音，變成什麼字？':step===3?'聽寫這個字':'挑戰沒教過的新字');title.tabIndex=-1;box.append(title);
  if(needsAudio())box.append(soundButton('播放題目',()=>speak(item.word)));
  if(step===2){
    const w=coloredWord(item.from);box.append(w,el('p',item.hint));
  }
  if(item.choices){
    const a=el('div','','answers');
    const order=item.choices;
    for(const word of order){const b=button('','',()=>answer(word,b));for(const ch of word)b.append(el('span',ch,ch==='a'?'phon-vowel':''));b.dataset.answer='1';a.append(b)}box.append(a);
  }else if(item.letters){
    const out=el('div','＿ ＿ ＿','word');out.setAttribute('aria-live','polite');
    const row=el('div','','tiles');item.letters.forEach((letter,index)=>{const b=button(letter,'',()=>{if(answered||!audioReady||tiles.some(x=>x.index===index))return;tiles.push({letter,index});b.hidden=true;out.replaceChildren(...tiles.map(x=>el('span',x.letter,x.letter==='a'?'phon-vowel':'')));if(tiles.length===3)answer(tiles.map(x=>x.letter).join(''),null)});b.dataset.answer='1';row.append(b)});
    const reset=button('重新拼','',()=>{if(answered)return;tiles=[];for(const b of row.children)b.hidden=false;out.textContent='＿ ＿ ＿'});reset.dataset.answer='1';
    box.append(out,row,reset);
  }else{
    const form=el('form','','spell'),input=document.createElement('input');input.setAttribute('aria-label','輸入聽到的英文');input.autocapitalize='none';input.autocomplete='off';input.spellcheck=false;input.dataset.answer='1';const submit=button('核對','primary',()=>answer(input.value,submit));submit.dataset.answer='1';form.append(input,submit);form.onsubmit=e=>{e.preventDefault();answer(input.value,submit)};box.append(form);
  }
  syncAnswerControls();
}
async function finish(){
  ++promptSerial;finished=true;try{speechSynthesis.cancel()}catch{}
  const count=earned().length,box=$('challenge');const summary=el('div','','summary-badges');
  for(let i=0;i<5;i++)summary.append(el('span',earned().includes(OBJECTIVES[i])?'✓':'○',earned().includes(OBJECTIVES[i])?'collected':''));
  box.replaceChildren(el('h2',count===5?'五枚徽章全收集！':'今天的探險成果'),summary,el('div',lessonPoints(mergeClaims(saved,lesson,pending).lessons,lesson)+' / '+CAP,'word'),el('p',count===5?'太棒了！你已達到本堂積分上限。':'還有 '+(5-count)+' 枚徽章待收集，點上方對應任務繼續練。'));
  feedback(count===5?'可以重練，但不會重複加分。':'未完成的題目可以隨時回去補練。',count===5?'success':'');drawJourney();

  if(CLOUD_ENABLED&&owner&&pending.length){const b=button('儲存本次成果','primary',async()=>{if(saveBusy)return;saveBusy=true;b.disabled=true;try{const who=owner,result=await cloud.points.save(who,lesson,pending);if(owner!==who)return;saved=result.lessons;pending=[];points();$('feedback').textContent='積分已儲存。'}catch{$('feedback').textContent='尚未儲存成功，請重試。';b.disabled=false}finally{saveBusy=false}});box.append(b)}
  box.append(button('再練一次','',()=>{step=0;q=0;correct.forEach(x=>x.clear());render()}));
  $('next').disabled=true;$('skip').disabled=true;$('back').disabled=false;
}
function advance(){if(q<3){q++;render()}else if(step<4){step++;q=0;render()}else finish()}
$('next').onclick=()=>{if(!answered||finished)return;advance()};
$('skip').onclick=()=>{if(answered||finished||saveBusy)return;advance()};
$('back').onclick=()=>{if(step>0)goStation(step-1)};

const slides=[
 {title:'複習已學的字母音',word:'c a t',desc:'先讀每個音，再把三個音連起來。今天學短 a。',say:'cat'},
 {title:'短 a 的新規則',word:'cat',desc:'母音夾在兩個子音中間，通常唸短音 /æ/。嘴巴張大，嘴角往兩邊拉。',say:'cat'},
 {title:'合音拼讀',word:'man',desc:'指著 m、a、n 各讀一音，再連起來唸。先讓孩子嘗試，再聽整字。',say:'man'},
 {title:'換一個音',word:'cat → hat',desc:'只改開頭子音，母音和字尾保持不變。請學生讀出新字。',say:'hat'},
 {title:'句子朗讀',word:'The cat is sad.',desc:'讓孩子先自己讀，再按整句示範。',say:'The cat is sad.'},
 {title:'紙筆聽寫與回顧',word:'cat   man   map   bag',desc:'請老師讀字，學生紙筆寫。可回到原版完整工具，進行 90 分鐘正式課程。',say:'cat, man, map, bag'}
];
function teacherRender(){
  const d=slides[teacherSlide],p=$('slide'),word=coloredWord(d.word);p.replaceChildren(el('h2',d.title),word,el('p',d.desc),soundButton('播放整字示範',()=>speak(d.say,false)));$('teachNav').replaceChildren(...slides.map((s,i)=>{const b=button('','',()=>{teacherSlide=i;teacherRender()});if(i===teacherSlide)b.setAttribute('aria-current','step');b.append(el('span',String(i+1),'slide-no'),el('span',s.title));return b}));$('teacherStep').textContent='教學 '+(teacherSlide+1)+' / '+slides.length;$('slideBack').disabled=teacherSlide===0;$('slideNext').disabled=teacherSlide===slides.length-1;
}
function setMode(next){if(next===mode)return;mode=next;document.body.classList.toggle('teaching',mode==='class');$('intro').hidden=mode==='class';++promptSerial;try{speechSynthesis.cancel()}catch{};$('teacher').setAttribute('aria-pressed',String(mode==='class'));$('student').setAttribute('aria-pressed',String(mode==='self'));$('learner').hidden=mode!=='self';$('projector').hidden=mode!=='class';$('points').hidden=mode==='class';$('accountPanel').hidden=!CLOUD_ENABLED||mode==='class';if(mode==='class')teacherRender();else render()}
$('fullscreen').hidden=!document.fullscreenEnabled;$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('projector').requestFullscreen()}catch{$('fullscreen').textContent='無法切換全螢幕'}};document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'退出全螢幕':'全螢幕'});
$('teacher').onclick=()=>setMode('class');$('student').onclick=()=>setMode('self');$('slideBack').onclick=()=>{if(teacherSlide>0){teacherSlide--;teacherRender()}};$('slideNext').onclick=()=>{if(teacherSlide<slides.length-1){teacherSlide++;teacherRender()}};
points();render();
if(CLOUD_ENABLED){
 $('accountPanel').hidden=false;
 const loginForm=$('loginForm'),logout=$('logout'),msg=$('accountStatus');
 let loginBusy=false;
 function resetPractice(){step=0;q=0;pending=[];correct.forEach(x=>x.clear());if(mode==='self')render();points()}
 async function setAccount(who){
   const fresh=await cloud.points.load(who);
   owner=who;saved=fresh;resetPractice();loginForm.hidden=true;logout.hidden=false;msg.textContent=who.name+'，積分已同步';
 }
 loginForm.onsubmit=async e=>{
   e.preventDefault();if(loginBusy)return;loginBusy=true;loginForm.querySelector('button').disabled=true;
   const password=$('password').value;$('password').value='';
   msg.textContent='正在登入及讀取積分';
   try{cloud=cloud||await connectCloud();const who=await cloud.login($('studentId').value,password);await setAccount(who)}
   catch{owner=null;saved=demoRead();pending=[];resetPractice();if(cloud)await cloud.logout().catch(()=>{});msg.textContent='登入或積分讀取失敗，未寫入資料。請先到 VocabMaster 確認帳號。';}
   finally{loginBusy=false;loginForm.querySelector('button').disabled=false}
 };
 logout.onclick=async()=>{
   if(saveBusy||loginBusy)return;
   if(pending.length&&!confirm('還有未儲存的積分，確定登出？'))return;
   owner=null;pending=[];saved=demoRead();resetPractice();logout.hidden=true;loginForm.hidden=false;await cloud.logout().catch(()=>{});msg.textContent='已登出。登入才能同步正式積分。';
 };
}

