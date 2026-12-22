import { OBJECTIVES,CAP,mergeClaims,lessonPoints,normalizeLessons,lessonKey } from './points.mjs';
import { CLOUD_ENABLED,connectCloud } from './cloud.mjs';
import { SHORT_VOWELS } from './short-vowels-data.mjs?v=1';
const $=id=>document.getElementById(id);
const requested=Number(new URLSearchParams(location.search).get('n'));
const lesson=Object.hasOwn(SHORT_VOWELS,requested)?requested:9;
const config=SHORT_VOWELS[lesson],vowel=config?.vowel||'a',ipa=config?.ipa||'æ',key=lessonKey(lesson);
const names=['聽音辨識','拼讀列車','換音列車','聽音拼寫','單字救援'];
const stationNames=['聽聲音','拼列車','換車廂','聽寫字','救援站'];
const stationGlyphs=['音','拼','換','寫','救'];
const words=config?.words||[
 [{word:'cat',choices:['cat','hat','mat']},{word:'fan',choices:['man','fan','pan']},{word:'map',choices:['cap','tap','map']},{word:'bag',choices:['bag','tag','rag']}],
 ['hat','man','dad','ham'].map(word=>({word,train:true})),
 [{word:'cap',from:'cat'},{word:'map',from:'cap'},{word:'mat',from:'map'},{word:'man',from:'mat'}],
 [{word:'cat'},{word:'man'},{word:'map'},{word:'bag'}],
 [{word:'dam',meaning:'水壩'},{word:'tab',meaning:'標籤片'},{word:'cab',meaning:'計程車'},{word:'lad',meaning:'男孩'}]
];
// A fixed reusable bank, independent of the answer. Letters are reusable (dad).
const bank=(config?.bank||'abcdfghmnpst').split('');
// The formal Lesson 9 training families: 34 known-practice words, excluding transfer words.
const studyFamilies=config?.studyFamilies||[
 ['-at','cat 貓|hat 帽子|mat 墊子|bat 蝙蝠；球棒|sat 坐（過去式）|rat 大老鼠|fat 胖的|pat 輕拍'],
 ['-an','man 男人|fan 扇子|pan 平底鍋|can 罐子；能夠|ran 跑（過去式）|van 廂型車'],
 ['-ap','map 地圖|cap 鴨舌帽|tap 輕敲；水龍頭|nap 小睡|gap 縫隙|lap 膝上'],
 ['-ad','dad 爸爸|pad 墊子；便條本|sad 難過的|bad 壞的|had 有（過去式）|mad 生氣的'],
 ['-ag','bag 包包|tag 標籤|wag 搖（尾巴）|rag 抹布'],
 ['-am','ham 火腿|jam 果醬|ram 公羊|yam 番薯']
].flatMap(([family,list])=>list.split('|').map(entry=>{const [word,...meaning]=entry.split(' ');return {word,family,meaning:meaning.join(' ')}}));
const coreStudy=config?.coreStudy||['cat','hat','man','fan','map','dad','bag','ham'];
const gameStudy=config?.gameStudy||['mat','pan','cap','tap','tag','rag'];
const studySets=[
 {label:'必教字',items:coreStudy.map(w=>studyFamilies.find(x=>x.word===w)),hint:'這 '+coreStudy.length+' 個先認識，練習短 '+vowel+' 的基本拼讀。'},
 {label:'闖關補充',items:gameStudy.map(w=>studyFamilies.find(x=>x.word===w)),hint:'這些字和闖關裡的字相近，注意不同的開頭或字尾。'},
 {label:'延伸字',items:studyFamilies.filter(x=>!coreStudy.includes(x.word)&&!gameStudy.includes(x.word)),hint:'本堂其餘的字，按照字尾排列，不用一次全部學完。'}
];
// New trial namespace; do not erase or import the earlier demo's awarded badges.
const demoKey=lesson===9?'bhp-demo-lesson9-points-v3':'bhp-demo-lesson'+lesson+'-points-v1';
function demoRead(){try{return normalizeLessons(JSON.parse(localStorage.getItem(demoKey)||'{}'))}catch{return {}}}
let saved=demoRead(),pending=[],mode='self',step=0,q=0,answered=false,audioReady=false,promptSerial=0,teacherSlide=0,cloud=null,owner=null,saveBusy=false;
const correct=words.map(()=>new Set());
const needsAudio=()=>true;
const rescueFirst=new Map();
const promptInstruction=()=>step===1?'聽完，選字母裝上三節車廂。':step===2?'比較原字與新字，選一節車廂換音。':step>=3?'聽完，自己拼出三個字母的短 '+vowel+' 單字。':'聽到了嗎？選出你聽到的字。';
const active=()=>words[step][q];
const earned=()=>mergeClaims(saved,lesson,pending).lessons[key]||[];
let finished=false,studying=true,studySet=0,studyIndex=0;
const seenStudy=new Set();
function speak(word,waitForEnd=true){
  const serial=++promptSerial;
  const current=()=>serial===promptSerial&&mode==='self'&&!studying&&!answered;
  if(waitForEnd){audioReady=false;syncAnswerControls();feedback('正在播放，仔細聽！');document.querySelector('#challenge .sound')?.setAttribute('aria-busy','true')}
  try{
    const voices=speechSynthesis.getVoices(),v=voices.find(x=>/^en[-_]US$/i.test(x.lang))||voices.find(x=>/^en/i.test(x.lang));
    if(!v)throw Error('no voice');
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(word);u.voice=v;u.lang=v.lang;u.rate=.8;
    let started=false,settled=false;const timeout=setTimeout(()=>finish(false),15000);
    function finish(ok){if(settled)return;settled=true;clearTimeout(timeout);if(!waitForEnd||!current())return;audioReady=ok;syncAnswerControls();document.querySelector('#challenge .sound')?.setAttribute('aria-busy','false');feedback(ok?promptInstruction():'聲音沒播出來，重播或略過都可以。這題不扣分。',ok?'':'error')}
    u.onstart=()=>started=true;u.onend=()=>finish(started);u.onerror=()=>finish(false);
    speechSynthesis.speak(u);
  }catch{if(waitForEnd&&current()){document.querySelector('#challenge .sound')?.setAttribute('aria-busy','false');feedback('這台裝置沒有可用的英文語音。重播或略過此題，不扣分。','error')}}
}
function points(){
  const projected=lessonPoints(mergeClaims(saved,lesson,pending).lessons,lesson);
  $('score').textContent=projected;
  $('pointNote').textContent=CLOUD_ENABLED&&owner?(pending.length?'待儲存 '+(projected-lessonPoints(saved,lesson))+' 分':'已同步'):'試用・不計正式分數';
  $('milestones').replaceChildren(...names.map((n,i)=>{const li=document.createElement('li');const earned=(saved[key]||[]).includes(OBJECTIVES[i]);li.textContent=n+'：'+(earned?'4 / 4 分':pending.includes(OBJECTIVES[i])?'待存 4 分':'未完成');return li}));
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
  for(const ch of word)out.append(el('span',ch,/[aeiou]/.test(ch)?'phon-vowel':''));
  return out;
}
function stopSpeech(){++promptSerial;try{speechSynthesis.cancel()}catch{};document.querySelectorAll('#wordStudy [aria-busy=true]').forEach(b=>b.setAttribute('aria-busy','false'))}
function studySpeak(item,control=null,status=$('studyAudioStatus')){
  stopSpeech();const serial=promptSerial;
  const valid=()=>serial===promptSerial&&mode==='self'&&studying;
  const button=control||$('studySound').querySelector('button');
  status.textContent=control?'正在播放對比…':'正在播放整字…';button.setAttribute('aria-busy','true');
  try{
    const voices=speechSynthesis.getVoices(),v=voices.find(x=>/^en[-_]US$/i.test(x.lang))||voices.find(x=>/^en/i.test(x.lang));
    if(!v)throw Error('no voice');
    const u=new SpeechSynthesisUtterance(item.word);u.voice=v;u.lang=v.lang;u.rate=.8;
    let started=false,settled=false;const timer=setTimeout(()=>finish(false),15000);
    function finish(ok){if(settled)return;settled=true;clearTimeout(timer);if(!valid())return;button.setAttribute('aria-busy','false');status.textContent=ok?(control?'聽過了，比較中間母音的不同。':'聽過了，試著自己再唸一次。'):'聲音沒播出來，請再試一次，或請老師示範。'}
    u.onstart=()=>started=true;u.onend=()=>finish(started);u.onerror=()=>finish(false);speechSynthesis.speak(u);
  }catch{if(valid()){button.setAttribute('aria-busy','false');status.textContent='目前沒有可用的英文語音，請老師示範。'}}
}
function renderStudy(){
  stopSpeech();
  const group=studySets[studySet],item=group.items[studyIndex];seenStudy.add(item.word);
  $('studyPosition').textContent=(studyIndex+1)+' / '+group.items.length+' 字';
  $('studyWord').replaceChildren(...Array.from(item.word,ch=>el('span',ch,/[aeiou]/.test(ch)?'phon-vowel':'')));
  $('studyMeaning').textContent=item.meaning;
  $('studyTip').textContent=(config?.mouth||'張大嘴、嘴角往兩邊拉。先自己讀，再聽整字確認。')+(item.word.endsWith('x')?' x 寫一個字母，發 /ks/ 兩個音。':'');
  $('studyFamily').textContent=item.family.startsWith('-')&&item.word.length===item.family.length?item.word[0]+' + '+item.family.slice(1)+' → '+item.word+'　（'+item.family+' 字族）':item.word+'　（短 '+vowel+'）';
  $('studySound').replaceChildren(soundButton('聽整字發音',()=>studySpeak(item)));
  $('studyAudioStatus').textContent='可以重播，不用答題。';$('contrastStatus').textContent='先聽，再自己唸。';
  $('studyListHint').textContent=group.hint;
  $('studySets').replaceChildren(...studySets.map((g,i)=>{
    const b=button(g.label+' '+g.items.length,'',()=>{studySet=i;studyIndex=0;renderStudy()});
    b.setAttribute('aria-pressed',String(i===studySet));return b;
  }));
  $('studyWords').replaceChildren(...group.items.map((w,i)=>{
    const b=button('','study-chip',()=>{studyIndex=i;renderStudy()});
    b.setAttribute('aria-pressed',String(i===studyIndex));b.setAttribute('aria-label',w.word+' '+w.meaning);
    b.append(coloredWord(w.word,'chip-word'),el('small',w.meaning),el('small',seenStudy.has(w.word)?'看過':'','seen'));return b;
  }));
  $('prevStudy').disabled=studyIndex===0&&studySet===0;
  $('nextStudy').textContent=studyIndex===group.items.length-1?(studySet===2?'回必教字':'下一組'):'下一個字';
}
$('prevStudy').onclick=()=>{if(studyIndex>0)studyIndex--;else if(studySet>0){studySet--;studyIndex=studySets[studySet].items.length-1}renderStudy()};
$('nextStudy').onclick=()=>{if(studyIndex<studySets[studySet].items.length-1)studyIndex++;else{studySet=(studySet+1)%studySets.length;studyIndex=0}renderStudy()};
function showStudy(){
  if(mode!=='self'||saveBusy)return;
  studying=true;stopSpeech();audioReady=false;syncAnswerControls();
  $('wordStudy').hidden=false;$('learner').hidden=true;$('reviewWords').hidden=true;$('introTagline').hidden=false;renderStudy();window.scrollTo(0,0);$('studyTitle').focus({preventScroll:true});
}
function showGame(){
  if(mode!=='self'||saveBusy)return;
  studying=false;stopSpeech();$('wordStudy').hidden=true;$('learner').hidden=false;$('reviewWords').hidden=false;$('introTagline').hidden=true;window.scrollTo(0,0);
  if(!finished&&!answered)render();
  $('challenge').querySelector('h2')?.focus({preventScroll:true});
}
$('startGame').onclick=showGame;$('reviewWords').onclick=showStudy;
function goStation(i){
  if(mode!=='self'||studying||saveBusy||i<0||i>=words.length)return;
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
  if(mode!=='self'||studying||answered||(needsAudio()&&!audioReady))return;
  const normalized=String(value).trim().toLowerCase();
  if(!normalized||!(/^[a-z]+$/).test(normalized)) {feedback('請先拼出英文單字，再確認。','retry');return}
  const ok=normalized===active().word;
  if(step===4&&!rescueFirst.has(q))rescueFirst.set(q,ok);
  if(!ok){if(control)control.classList.add('wrong');feedback(step===2?'再比較兩個整字的聲音，想想哪個音不同。':'沒關係，重新聽一次，再試試看。','retry');return}
  answered=true;correct[step].add(q);syncAnswerControls();if(control){control.classList.remove('wrong');control.classList.add('correct')}
  drawDots();feedback('好棒！'+active().word+' 有短 '+vowel+' 的聲音。'+(active().word.endsWith('x')?' x 是 /ks/ 兩個音。':''),'success');
  if(step===1||step===2){
    document.querySelector('.train-track')?.classList.add('departed');
    const replay=soundButton('聽正確整字',()=>speak(active().word,false));
    replay.classList.add('reward-replay');$('challenge').append(replay);
  }
  if(step===4)revealRescue(active());
  if(correct[step].size===words[step].length&&!((saved[key]||[]).includes(OBJECTIVES[step])||pending.includes(OBJECTIVES[step]))){
    if(CLOUD_ENABLED&&owner){pending.push(OBJECTIVES[step]);feedback('徽章收集成功！4 分待儲存。','success')}
    else{const res=mergeClaims(saved,lesson,[OBJECTIVES[step]]);try{localStorage.setItem(demoKey,JSON.stringify(res.lessons));saved=res.lessons;feedback('徽章收集成功！獲得 4 分（示範）。','success')}catch{feedback('示範積分未能保存，請確認瀏覽器設定。','error')}}
    points();
  }
  $('next').disabled=false;$('skip').disabled=true;
}
// The source word is visible in the swap exercise, but not the destination.
function trainExercise(item,box){
  const source=item.from||'', letters=source?source.split(''):['','',''];
  let selected=source?-1:0;
  const track=el('div','','train-track');
  const loco=el('div','','locomotive');
  loco.setAttribute('aria-hidden','true');
  loco.innerHTML='<svg viewBox="0 0 64 74"><path d="M5 49h54v9H5z" fill="#44615a"/><path d="M7 27h30v25H7z" fill="#d68a42" stroke="#8d592b" stroke-width="2"/><path d="M36 15h19v37H36z" fill="#427b6a" stroke="#2d594d" stroke-width="2"/><path d="M33 14h25v5H33z" fill="#31574b"/><path d="M40 22h11v13H40z" fill="#f9efc3"/><path d="M11 14h9v15h-9z" fill="#8c5832"/><circle cx="16" cy="60" r="7" fill="#32433e"/><circle cx="45" cy="60" r="7" fill="#32433e"/></svg>';
  track.append(loco);
  const cars=[];
  const labels=['第一節','第二節','第三節'];
  function refresh(){
    cars.forEach((b,i)=>{b.textContent=letters[i]||'？';b.classList.toggle('selected',selected===i);b.classList.toggle('vowel-car',/[aeiou]/.test(letters[i]||''));b.setAttribute('aria-pressed',String(selected===i));b.setAttribute('aria-label',labels[i]+'車廂'+(letters[i]?' '+letters[i]:'，空白'))});
  }
  for(let i=0;i<3;i++){const car=button('','train-car',()=>{if(answered||!audioReady)return;selected=i;refresh()});car.dataset.answer='1';cars.push(car);track.append(car)}
  const board=el('div','','letter-bank');
  board.setAttribute('aria-label','可重複選取的字母');
  for(const letter of bank){
    const tile=button(letter,'letter',()=>{
      if(answered||!audioReady)return;
      if(selected===-1){feedback('先選一節你想換的車廂。');return}
      if(source)letters.splice(0,3,...source);
      letters[selected]=letter;
      if(!source)selected=Math.min(2,selected+1);
      refresh();
    });tile.dataset.answer='1';board.append(tile);
  }
  const controls=el('div','','train-controls');
  const reset=button('重組車廂','quiet',()=>{letters.splice(0,3,...(source?source.split(''):['','','']));selected=source?-1:0;refresh()});
  const confirm=button('讓列車出發','primary',()=>{
    if(letters.some(x=>!x)){feedback('三節車廂都要裝上字母。','retry');return}
    if(source&&letters.join('')===source){feedback('聽聽新字，至少換掉一個音。','retry');return}
    answer(letters.join(''),confirm);
  });
  reset.dataset.answer='1';confirm.dataset.answer='1';controls.append(reset,confirm);refresh();
  box.append(track,board,controls);
}
const rescueArt={
 dam:'<path d="M0 82 38 50 68 82Z" fill="#8faf89"/><path d="M102 80 145 50 180 80Z" fill="#8faf89"/><path d="M0 95h180v45H0z" fill="#7cc9cb"/><path d="M57 60h66l14 66H43z" fill="#b6a899" stroke="#826f5e" stroke-width="3"/><path d="M76 74v34m28-34v34" stroke="#f7f1dd" stroke-width="5"/>',
 tab:'<rect x="41" y="37" width="94" height="94" rx="5" fill="#f5df99" stroke="#a9783a" stroke-width="3"/><path d="M100 37V14h35v40h-35z" fill="#d98b62" stroke="#a9783a" stroke-width="3"/><path d="M54 64h65M54 80h58M54 96h65" stroke="#b29560" stroke-width="4" stroke-linecap="round"/>',
 cab:'<path d="M27 91 45 57h83l22 34h9v27H21V91z" fill="#efb750" stroke="#8c682e" stroke-width="3"/><path d="M50 63h29v25H37zm36 0h37l16 25H86z" fill="#d4e9e5" stroke="#8c682e" stroke-width="2"/><rect x="69" y="42" width="41" height="15" rx="4" fill="#fdf5d7"/><circle cx="47" cy="118" r="13" fill="#374b45"/><circle cx="132" cy="118" r="13" fill="#374b45"/>',
 lad:'<circle cx="90" cy="43" r="25" fill="#edb589" stroke="#986b4e" stroke-width="2"/><path d="M65 38q1-26 25-26t25 26q-22-5-29-18-6 13-21 18" fill="#805437"/><circle cx="81" cy="43" r="2.5" fill="#42382c"/><circle cx="99" cy="43" r="2.5" fill="#42382c"/><path d="M82 54q8 6 16 0" fill="none" stroke="#925c43" stroke-width="2"/><path d="M65 72q25-10 50 0l14 40-20 9-5-24v34H76V97l-5 24-20-9z" fill="#4f9a83" stroke="#376f60" stroke-width="2"/>'
};
function rescueScene(){
  const scene=el('div','','rescue-scene');scene.setAttribute('role','img');scene.setAttribute('aria-label','尚未解鎖的救援寶箱');
  scene.innerHTML='<svg viewBox="0 0 180 140" aria-hidden="true"><ellipse cx="90" cy="129" rx="68" ry="8" fill="#d6cfaf"/><rect x="31" y="46" width="118" height="78" rx="14" fill="#d1a16b" stroke="#8b633e" stroke-width="4"/><path d="M32 70h116M52 47v76m76-76v76" stroke="#a7794b" stroke-width="6"/><rect x="76" y="65" width="28" height="32" rx="5" fill="#f4cb68" stroke="#956d31" stroke-width="3"/><circle cx="90" cy="77" r="4" fill="#956d31"/><path d="M90 79v8" stroke="#956d31" stroke-width="3"/></svg>';
  return scene;
}
function revealRescue(item){
  const scene=document.querySelector('.rescue-scene');
  if(!scene)return;
  scene.classList.add('rescued');scene.setAttribute('aria-label','救援成功：'+item.meaning);
  scene.innerHTML='<svg viewBox="0 0 180 140" aria-hidden="true">'+(rescueArt[item.word]||'<circle cx="90" cy="70" r="51" fill="#f6db85" stroke="#b78a35" stroke-width="5"/><path d="m64 71 18 18 36-39" fill="none" stroke="#38785b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>')+'</svg>';
  const caption=el('p',item.word+' · '+item.meaning,'rescue-caption');
  const replay=soundButton('聽正確整字',()=>speak(item.word,false));replay.classList.add('reward-replay');
  $('challenge').append(caption,replay);
}
function render(){
  ++promptSerial;try{speechSynthesis.cancel()}catch{};finished=false;answered=false;audioReady=false;
  const item=active(), box=$('challenge');box.replaceChildren();
  $('stepTitle').textContent='第 '+(step+1)+' 站';$('stepName').textContent=names[step];$('bar').style.width=(step+1)*20+'%';$('questionCount').textContent=(q+1)+' / 4 題';
  feedback('先按播放題目，耳朵準備好！');drawJourney();drawDots();$('skip').disabled=false;$('back').disabled=step===0;$('next').disabled=true;$('next').textContent=q===3?(step===4?'查看成果':'下一項'):'下一題';
  const title=el('h2',step===0?'聽到哪一個字？':step===1?'裝好字母列車':step===2?'哪一節車廂要換音？':step===3?'聽寫這個字':'聽音解鎖救援寶箱');title.tabIndex=-1;box.append(title);
  // A single scored prompt includes both source and destination in the sound-change station.
  // The destination spelling is not printed until the child commits a correct response.
  box.append(soundButton('播放題目',()=>speak(item.from?item.from+'. '+item.word+'.':item.word)));
  if(item.choices){
    const a=el('div','','answers'),order=item.choices.slice();
    for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
    for(const word of order){const b=button('','',()=>answer(word,b));for(const ch of word)b.append(el('span',ch,/[aeiou]/.test(ch)?'phon-vowel':''));b.dataset.answer='1';a.append(b)}box.append(a);
  }else if(item.train||item.from){
    trainExercise(item,box);
  }else{
    if(step===4)box.append(rescueScene());
    const form=el('form','','spell'),input=document.createElement('input');input.setAttribute('aria-label','輸入聽到的英文');input.autocapitalize='none';input.autocomplete='off';input.spellcheck=false;input.inputMode='text';input.dataset.answer='1';const submit=button(step===4?'解鎖寶箱':'核對','primary',()=>answer(input.value,submit));submit.dataset.answer='1';form.append(input,submit);form.onsubmit=e=>{e.preventDefault();answer(input.value,submit)};box.append(form);
  }
  syncAnswerControls();
}
async function finish(){
  ++promptSerial;finished=true;try{speechSynthesis.cancel()}catch{}
  const count=earned().length,box=$('challenge');const summary=el('div','','summary-badges');
  for(let i=0;i<5;i++)summary.append(el('span',earned().includes(OBJECTIVES[i])?'✓':'○',earned().includes(OBJECTIVES[i])?'collected':''));
  box.replaceChildren(el('h2',count===5?'五枚徽章全收集！':'今天的探險成果'),summary,el('div',lessonPoints(mergeClaims(saved,lesson,pending).lessons,lesson)+' / '+CAP,'word'),el('p',count===5?'太棒了！你已達到本堂積分上限。':'還有 '+(5-count)+' 枚徽章待收集，點上方對應任務繼續練。'));
  const independent=Array.from(rescueFirst.values()).filter(Boolean).length;
  box.append(el('p','本輪救援首次獨立拼對 '+independent+' / '+words[4].length+' 題；已嘗試 '+rescueFirst.size+' 題。補練可得練習徽章，但不算首次答對。','first-check'));
  feedback(count===5?'可以重練，但不會重複加分。':'未完成的題目可以隨時回去補練。',count===5?'success':'');drawJourney();

  if(CLOUD_ENABLED&&owner&&pending.length){const b=button('儲存本次成果','primary',async()=>{if(saveBusy)return;saveBusy=true;b.disabled=true;try{const who=owner,result=await cloud.points.save(who,lesson,pending);if(owner!==who)return;saved=result.lessons;pending=[];points();$('feedback').textContent='積分已儲存。'}catch{$('feedback').textContent='尚未儲存成功，請重試。';b.disabled=false}finally{saveBusy=false}});box.append(b)}
  box.append(button('再練一次','',()=>{step=0;q=0;correct.forEach(x=>x.clear());rescueFirst.clear();render()}));
  $('next').disabled=true;$('skip').disabled=true;$('back').disabled=false;
}
function advance(){if(q<3){q++;render()}else if(step<4){step++;q=0;render()}else finish()}
$('next').onclick=()=>{if(!answered||finished)return;advance()};
$('skip').onclick=()=>{if(answered||finished||saveBusy)return;advance()};
$('back').onclick=()=>{if(step>0)goStation(step-1)};

const slides=config?.slides||[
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
function setMode(next){if(next===mode)return;mode=next;document.body.classList.toggle('teaching',mode==='class');$('intro').hidden=mode==='class';++promptSerial;try{speechSynthesis.cancel()}catch{};$('teacher').setAttribute('aria-pressed',String(mode==='class'));$('student').setAttribute('aria-pressed',String(mode==='self'));$('learner').hidden=mode!=='self';$('projector').hidden=mode!=='class';$('points').hidden=mode==='class';$('accountPanel').hidden=!CLOUD_ENABLED||mode==='class';$('wordStudy').hidden=mode==='class'||!studying;$('learner').hidden=mode==='class'||studying;if(mode==='class')teacherRender();else if(studying)showStudy();else showGame()}
$('fullscreen').hidden=!document.fullscreenEnabled;$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('projector').requestFullscreen()}catch{$('fullscreen').textContent='無法切換全螢幕'}};document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'退出全螢幕':'全螢幕'});
$('teacher').onclick=()=>setMode('class');$('student').onclick=()=>setMode('self');$('slideBack').onclick=()=>{if(teacherSlide>0){teacherSlide--;teacherRender()}};$('slideNext').onclick=()=>{if(teacherSlide<slides.length-1){teacherSlide++;teacherRender()}};
function initLesson(){
  document.title='短 '+vowel+' · 拼讀探險｜百宏文教';
  $('brandLesson').textContent='第 '+lesson+' 堂・短 '+vowel;
  $('lessonEyebrow').textContent='PHONICS ADVENTURE · '+String(lesson).padStart(2,'0');
  $('lessonVowel').textContent=vowel;
  $('studyIntro').textContent='本堂短 '+vowel+' 共 '+studyFamilies.length+' 個練習字。先學必教字，再認識闖關補充字；延伸字可之後練。';
  $('studyPhoneme').textContent='短 '+vowel+' /'+ipa+'/';
  $('teacherEyebrow').textContent='CLASSROOM · LESSON '+String(lesson).padStart(2,'0');
  $('teacherTitle').textContent='短 '+vowel+' · 課堂投影';
  $('teacherCore').textContent='必教字 '+coreStudy.join('、')+'。紙筆聽寫、計時器與原版聲音卡仍保留。';
  $('teacherOriginal').href='../lessons-01-16.html#n='+lesson;
  $('teacherOriginal').textContent='開啟原本第 '+lesson+' 堂';$('teacherOriginal').onclick=()=>{try{localStorage.setItem('bhp-mode',JSON.stringify('class'))}catch{}};
  if(config){
    $('contrastBox').hidden=false;
    $('contrastFocus').textContent=config.focus;
    // Before any scored prompt, model the previous sound and the target sound.
    $('contrastPairs').replaceChildren(...config.contrasts.map(([from,to])=>{
      const b=button('','contrast-pair',()=>studySpeak({word:from+'. '+to+'.'},b,$('contrastStatus')));
      b.append(coloredWord(from,'chip-word'),el('span',' → '),coloredWord(to,'chip-word'),el('small',' 聽對比'));
      b.setAttribute('aria-label','聽 '+from+' 和 '+to+' 的對比');return b;
    }));
  }
}
initLesson();points();renderStudy();
if(CLOUD_ENABLED){
 $('accountPanel').hidden=false;
 const loginForm=$('loginForm'),logout=$('logout'),msg=$('accountStatus');
 let loginBusy=false;
 function resetPractice(){step=0;q=0;pending=[];finished=false;answered=false;studying=true;studySet=0;studyIndex=0;seenStudy.clear();correct.forEach(x=>x.clear());rescueFirst.clear();if(mode==='self')showStudy();points()}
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

