import {OBJECTIVES,mergeClaims,normalizeLessons,lessonPoints,lessonKey} from './points.mjs';
import {curriculum,lessons,sentenceWords} from './review-data.mjs?v=1';
const $=id=>document.getElementById(id);
const n=Number(new URLSearchParams(location.search).get('n'));
const lesson=Object.hasOwn(lessons,n)?n:14,cfg=lessons[lesson],data=curriculum[lesson],key=lessonKey(lesson),store='bhp-demo-lesson'+lesson+'-points-v1';
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const btn=(text,fn,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const sound=(text,fn)=>{const b=btn('',fn,'sound');b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor"/><path d="M21 11c3 3 3 7 0 10m4-14c5 5 5 13 0 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';b.append(el('span',text));return b};
const shuffle=xs=>{const out=[...xs];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
const answers=cfg.stations.map(()=>new Set());
let saved={},storageOK=true,step=0,q=0,answered=false,ready=false,studying=true,finished=false,serial=0,group=0,index=0;
function read(){try{saved=normalizeLessons(JSON.parse(localStorage.getItem(store)||'{}'));storageOK=true}catch{storageOK=false}return storageOK}
function save(){if(!read())return false;try{const res=mergeClaims(saved,lesson,[OBJECTIVES[step]]);localStorage.setItem(store,JSON.stringify(res.lessons));saved=res.lessons;return true}catch{storageOK=false;return false}}
function feedback(text,kind=''){ $('guide').className='guide '+kind;$('feedback').textContent=text }
function stop(){++serial;try{speechSynthesis.cancel()}catch{}}
function play(text,control,done){stop();const token=serial;control.setAttribute('aria-busy','true');let started=false,settled=false,timer;
 function finish(ok){if(settled)return;settled=true;clearTimeout(timer);if(token!==serial)return;control.setAttribute('aria-busy','false');done(ok)}
 try{const voices=speechSynthesis.getVoices();const voice=voices.find(v=>/^en[-_]US$/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));if(!voice)throw Error('no voice');const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.8;u.onstart=()=>started=true;u.onend=()=>finish(started);u.onerror=()=>finish(false);timer=setTimeout(()=>finish(false),15000);speechSynthesis.speak(u)}catch{finish(false)}
}
function teacher(){stop();try{localStorage.setItem('bhp-mode',JSON.stringify('class'))}catch{}}
$('teacherOriginal').href='../lessons-01-16.html#n='+lesson;$('teacherOriginal').onclick=teacher;
$('brandLesson').textContent='第 '+lesson+' 堂';$('lessonEyebrow').textContent='PHONICS ADVENTURE · '+lesson;$('title').textContent=cfg.title;$('focus').textContent=cfg.focus;document.title=cfg.title+'｜百宏自然拼讀';
const translation16=['那隻貓剛才在床上。','你在一個大盒子裡。','我說：「太陽很熱。」','盒子的頂部是紅色的。','我可以跑向公車。','你在小屋裡嗎？','我剛才生病躺在床上。','你說：「跳到墊子上！」','蟲剛才在杯子裡。','鈴鐺在小山頂上。','你難過嗎？','媽媽說：「上公車！」','鴨子剛才在泥巴裡。','你可以坐在床上。'];
const groups=lesson===16?[{name:'高頻字',items:data.study},{name:'句子練讀',items:data.sents.map((word,i)=>({word,meaning:translation16[i],family:'整句練讀'})),sentence:true}]:[...new Set(data.study.map(w=>w.family))].map(name=>({name,items:data.study.filter(w=>w.family===name)}));
$('studyIntro').textContent=cfg.focus+'。先認識本堂內容，再挑戰五站。';
function showStudy(){
 studying=true;ready=false;stop();$('learner').hidden=true;$('wordStudy').hidden=false;$('reviewWords').hidden=true;$('focus').hidden=false;
 const g=groups[group],item=g.items[index];$('studyPosition').textContent=(index+1)+' / '+g.items.length;$('studyGroup').textContent=g.name;$('studyWord').textContent=item.word;$('studyWord').classList.toggle('sentence',!!g.sentence);$('studyMeaning').textContent=item.meaning;$('studyTip').textContent=cfg.tip;
 if(lesson===14&&!g.sentence){
  if(item.family.startsWith('加 -s')){$('studyWord').replaceChildren(el('span',item.word.slice(0,-1)),el('span','s','phon-vowel'));$('studyTip').textContent=item.family+'；'+item.word.slice(0,-1)+' 表示一個，'+item.word+' 表示多個。'}
  else{$('studyWord').replaceChildren(...[...item.word].map(c=>el('span',c,/[aeiou]/.test(c)?'phon-vowel':'')));$('studyTip').textContent='比較中間的短母音，a、e、i、o、u 各有不同的音。'}
 }
 if(lesson===15){const end=item.word.slice(-2);
  if(item.word==='six'){$('studyWord').replaceChildren(el('span','si'),el('span','x','phon-vowel'));$('studyTip').textContent='six 有 3 個字母、4 個音：/s/ /ɪ/ /k/ /s/。x 表示 /k/ 和 /s/ 兩個音。'}
  else if(['ll','ss','ff','ck'].includes(end)){$('studyWord').replaceChildren(el('span',item.word.slice(0,-2)),el('span',end,'phon-vowel'));$('studyTip').textContent=item.word+' 有 4 個字母、3 個音；'+end+' 兩個字母一起發一個音。'}
  else $('studyTip').textContent='字首 /k/ 在 a、o、u 前常寫 c，在 e、i 前常寫 k；短母音後常寫 ck。';
 }
 $('studyStatus').textContent='按播放，可重聽。';const soundBtn=sound('聽'+(g.sentence?'整句':'整字')+'發音',()=>{$('studyStatus').textContent='播放中…';play(item.word,soundBtn,ok=>{$('studyStatus').textContent=ok?'聽過了，試著自己唸。':'音訊沒播出來，可以重播。'})});$('studySound').replaceChildren(soundBtn);
 $('studySets').replaceChildren(...groups.map((x,i)=>{const b=btn(x.name+' '+x.items.length,()=>{group=i;index=0;showStudy()});b.setAttribute('aria-pressed',String(i===group));return b}));
 $('studyWords').classList.toggle('sentences',!!g.sentence);$('studyWords').replaceChildren(...g.items.map((w,i)=>{const b=btn('',()=>{index=i;showStudy()},'study-chip');b.setAttribute('aria-pressed',String(i===index));b.append(el('span',w.word,'chip-word'),el('small',w.meaning));return b}));
 $('prevStudy').disabled=index===0&&group===0;$('nextStudy').textContent=index===g.items.length-1?(group===groups.length-1?'回第一組':'下一組'):'下一個';refreshPoints();
}
$('prevStudy').onclick=()=>{if(index>0)index--;else if(group>0){group--;index=groups[group].items.length-1}showStudy()};
$('nextStudy').onclick=()=>{if(index<groups[group].items.length-1)index++;else{group=(group+1)%groups.length;index=0}showStudy()};
$('reviewWords').onclick=()=>{showStudy();window.scrollTo(0,0);$('studyTitle').focus({preventScroll:true})};
$('startGame').onclick=()=>{studying=false;finished=false;stop();$('wordStudy').hidden=true;$('learner').hidden=false;$('reviewWords').hidden=false;$('focus').hidden=true;render();window.scrollTo(0,0)};
function refreshPoints(){
 $('score').textContent=lessonPoints(saved,lesson);
 $('journey').replaceChildren(...cfg.stations.map((s,i)=>{const done=(saved[key]||[]).includes(OBJECTIVES[i]);const b=btn('',()=>goto(i),'mission'+(step===i&&!finished?' active':'')+(done?' earned':''));b.setAttribute('aria-label',s.name+(done?'，已獲四分':'，未完成'));if(step===i&&!finished)b.setAttribute('aria-current','step');b.append(el('span',done?'✓':s.glyph,'badge'));const title=el('span',s.name);title.append(el('small',done?'已收集':'4 分'));b.append(title);return b}))
}
function goto(i){if(studying||i<0||i>=5)return;step=i;q=cfg.stations[i].items.findIndex((_,j)=>!answers[i].has(j));if(q<0)q=0;finished=false;render()}
function sync(){document.querySelectorAll('#challenge [data-answer]').forEach(e=>e.disabled=!ready||answered)}
const active=()=>cfg.stations[step].items[q];
function submit(value,control){
 if(!ready||answered||studying||finished)return;
 const item=active(),normal=v=>item.kind==='sentence'?sentenceWords(v).join(' '):String(v).trim().toLowerCase();
 if(!String(value).trim()){feedback('先完成作答再確認。','retry');return}
 if(normal(value)!==normal(item.answer)){if(control&&item.kind==='choice')control.classList.add('wrong');feedback('再聽一次，慢慢試！答案還沒公開。','retry');return}
 answered=true;answers[step].add(q);sync();if(control&&item.kind==='choice'){control.classList.remove('wrong');control.classList.add('correct')}
 feedback('答對了！'+item.explanation,'success');
 if(answers[step].size===4&&!(saved[key]||[]).includes(OBJECTIVES[step])){if(save())feedback('收集 4 分！'+item.explanation,'success');else feedback('完成練習，但本機積分無法儲存。'+item.explanation,'error')}
 $('next').disabled=false;$('skip').disabled=true;refreshDots();refreshPoints()
}
function answerButton(text,fn,cls=''){const b=btn(text,fn,cls);b.dataset.answer='1';return b}
function builder(item){
 const sentence=item.kind==='sentence',tokens=sentence?sentenceWords(item.answer):[...item.answer];
 const box=el('div','','review-builder'),slots=el('div','','review-slots'),bank=el('div','','review-bank'+(sentence?' words':'')),controls=el('div','','review-controls');
 const vals=Array(tokens.length).fill(''),chosen=Array(tokens.length).fill(-1);let selected=0;
 // Letter-mode uses a reusable alphabet bank, independent of the target; sentence mode uses shuffled word cards.
 const choices=sentence?shuffle(tokens.map((t,i)=>({t,i}))):[...(lesson===14?'abdefgiklm noprstu'.replace(/ /g,''):'abcdefhiklmnpstuw')].map((t,i)=>({t,i}));
 const cards=choices.map(({t,i})=>answerButton(t==='i'&&sentence?'I':t,()=>{if(!ready||answered)return;vals[selected]=t;chosen[selected]=i;selected=vals.findIndex((v,k)=>!v&&k>selected);if(selected<0)selected=vals.findIndex(v=>!v);if(selected<0)selected=vals.length-1;draw()}));
 function draw(){slots.replaceChildren(...vals.map((v,i)=>{const b=answerButton(v==='i'&&sentence?'I':v||'？',()=>{if(!ready||answered)return;selected=i;vals[i]='';chosen[i]=-1;draw()},'review-slot');b.setAttribute('aria-label',(sentence?'詞卡':'字母')+' '+(i+1)+(v?' '+v:'，空白'));b.setAttribute('aria-pressed',String(i===selected));return b}));cards.forEach((b,i)=>{b.hidden=sentence&&chosen.includes(choices[i].i);b.disabled=!ready||answered});sync()}
 const reset=answerButton('清空',()=>{vals.fill('');chosen.fill(-1);selected=0;draw()},'quiet');const check=answerButton('確認',()=>{if(vals.some(v=>!v)){feedback('還有空格沒填。','retry');return}submit(vals.join(sentence?' ':''),check)},'primary');controls.append(reset,check);bank.append(...cards);if(sentence)box.append(el('p','只排單字順序，不考大小寫和標點。','study-status'));box.append(slots,bank,controls);draw();return box
}
function refreshDots(){$('dots').replaceChildren(...cfg.stations[step].items.map((_,i)=>el('i','',(answers[step].has(i)?'correct ':'')+(q===i?'current':''))))}
function render(){
 stop();answered=false;ready=false;finished=false;const station=cfg.stations[step],item=active(),box=$('challenge');
 $('next').disabled=true;$('skip').disabled=false;$('back').disabled=step===0;$('stepTitle').textContent='第 '+(step+1)+' 站';$('stepName').textContent=station.name;$('questionCount').textContent=(q+1)+' / 4';refreshDots();refreshPoints();feedback('先按播放題目。');
 const heading=el('h2',station.instruction);heading.tabIndex=-1;box.replaceChildren(heading);
 if(item.context)box.append(el('p',item.context,'review-context'));
 const replay=sound('播放題目',()=>{if(answered){play(item.audio,replay,()=>{});return}ready=false;sync();feedback('仔細聽…');play(item.audio,replay,ok=>{if(studying||finished||answered)return;ready=ok;sync();feedback(ok?'聽完了，開始作答。':'聲音沒播出來，請重播或略過；不扣分。',ok?'':'error')})});
 box.append(replay);
 if(item.kind==='choice'){
  const choices=el('div','','review-choices'+(item.choices.some(c=>c.length>12)?' long':''));
  choices.append(...shuffle(item.choices).map(c=>{const b=answerButton(c,()=>submit(c,b));return b}));box.append(choices)
 }else if(item.kind==='build'||item.kind==='sentence')box.append(builder(item));
 else{const f=el('form','','spell'),input=el('input');input.setAttribute('aria-label','拼寫單字');input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.dataset.answer='1';const check=el('button','核對','primary');check.type='submit';check.dataset.answer='1';f.onsubmit=e=>{e.preventDefault();submit(input.value,check)};f.append(input,check);box.append(f)}
 sync()
}
function summary(){finished=true;stop();ready=false;const count=answers.flatMap(x=>[...x]).length,box=$('challenge');box.replaceChildren(el('div','★','review-jewel'),el('h2','探險完成'),el('p','這輪答對 '+count+' / 20 題；本堂已收集 '+lessonPoints(saved,lesson)+' / 20 分。'));const note=el('p','這是學生自學練習，不是老師的過關測驗。');box.append(note);if(lesson===16)box.append(el('p','正式過關仍由老師依朗讀、聽寫、新字遷移與英翻中四項標準評量。'));box.append(btn('再練一次',()=>{answers.forEach(a=>a.clear());step=0;q=0;render()},'primary'),btn('回課前練習',showStudy,'quiet'));feedback(storageOK?'可以回到未完成的站補練。':'本機積分無法讀取或儲存。','success');$('next').disabled=true;$('skip').disabled=true;refreshPoints()}
function advance(){if(q<3){q++;render()}else if(step<4){step++;q=0;render()}else summary()}
$('next').onclick=()=>{if(answered&&!finished)advance()};$('skip').onclick=()=>{if(!answered&&!finished)advance()};$('back').onclick=()=>goto(step-1);
read();showStudy();if(!storageOK)$('studyStatus').textContent='本機積分無法讀取；練習仍可用，請勿把 0 分當成既有積分。';
