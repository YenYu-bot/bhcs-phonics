import {OBJECTIVES,mergeClaims,normalizeLessons,lessonPoints,lessonKey} from './points.mjs';
import {curriculum,lessons,sentenceWords,studyGroups,words,audioWord} from './advanced-data.mjs?v=1';
const $=id=>document.getElementById(id);
const n=Number(new URLSearchParams(location.search).get('n'));
const lesson=Object.hasOwn(lessons,n)?n:25,cfg=lessons[lesson],key=lessonKey(lesson),store='bhp-demo-lesson'+lesson+'-points-v1';
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const btn=(text,fn,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const sound=(text,fn)=>{const b=btn('',fn,'sound');b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor"/><path d="M21 11c3 3 3 7 0 10m4-14c5 5 5 13 0 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';b.append(el('span',text));return b};
const shuffle=xs=>{const out=[...xs];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
const answers=cfg.stations.map(()=>new Set());
let saved={},storageOK=true,step=0,q=0,answered=false,ready=false,studying=true,finished=false,serial=0,group=0,index=0;
function read(){try{saved=normalizeLessons(JSON.parse(localStorage.getItem(store)||'{}'));storageOK=true}catch{storageOK=false}return storageOK}
function save(){if(!read())return false;try{const res=mergeClaims(saved,lesson,[OBJECTIVES[step]]);localStorage.setItem(store,JSON.stringify(res.lessons));saved=res.lessons;return true}catch{storageOK=false;return false}}
function feedback(text,kind=''){ $('guide').className='guide '+kind;$('feedback').textContent=text }
function stop(){++serial;document.querySelectorAll('[aria-busy=true]').forEach(b=>b.setAttribute('aria-busy','false'));try{speechSynthesis.cancel()}catch{}}
function play(text,control,done){stop();const token=serial;control.setAttribute('aria-busy','true');let started=false,settled=false,timer;
 function finish(ok){if(settled)return;settled=true;clearTimeout(timer);if(token!==serial)return;control.setAttribute('aria-busy','false');done(ok)}
 try{const voices=speechSynthesis.getVoices();const voice=voices.find(v=>/^en[-_]US$/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));if(!voice)throw Error('no voice');const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.8;u.onstart=()=>started=true;u.onend=()=>finish(started);u.onerror=()=>finish(false);timer=setTimeout(()=>finish(false),15000);speechSynthesis.speak(u)}catch{finish(false)}
}
function teacher(){stop();try{localStorage.setItem('bhp-mode',JSON.stringify('class'))}catch{}}
$('teacherOriginal').href='../lessons-17-40.html#n='+lesson;$('teacherOriginal').onclick=teacher;
$('brandLesson').textContent='第 '+lesson+' 堂';$('lessonEyebrow').textContent='PHONICS ADVENTURE · '+lesson;$('title').textContent=cfg.title;$('focus').textContent=cfg.focus;document.title=cfg.title+'｜百宏自然拼讀';
const groups=studyGroups(lesson);
$('studyIntro').textContent='先看拼讀規則和單字，再挑戰五站。';
function topicOf(item){return Number(item.family.match(/^第 (\d+) 堂複習$/)?.[1]||lesson)}
function highlight(item){
 const box=$('studyWord'),info=words[item.word],topic=topicOf(item),word=item.word;
 box.textContent=word;if(!info?.segments?.length)return;
 const decorate=(from,to)=>box.replaceChildren(el('span',word.slice(0,from)),el('span',word.slice(from,to),'phon-vowel'),el('span',word.slice(to)));
 if(topic===25&&/^(?:bl|cl|fl|gl|pl|sl|br|cr|dr|fr|gr|pr|tr)/.test(word)){decorate(0,2);return}
 if(topic===26){if(/^(?:st|sp|sk|sn|sw|sm)/.test(word)){decorate(0,2);return}if(/(?:nd|nt|mp|st|ft|lt|sk|lp|lk)$/.test(word)){decorate(word.length-2,word.length);return}}
 if(topic===28&&/(?:ang|ing|ung|ank|ink|unk)$/.test(word)){decorate(word.length-3,word.length);return}
 if(topic===29&&word.endsWith('le')&&info.split){decorate(info.split.indexOf('|'),word.length);return}
 const segments=info.segments.filter(x=>x[2]!=='b');if(segments.map(x=>x[0]).join('')!==word)return;
 let firstVowel=false;
 box.replaceChildren(...segments.map(([letters,ipa,type,k])=>{
  let cls='';
  if(topic===27&&['sh','ch','tch','th','th2','wh'].includes(k))cls='phon-vowel';
  if(topic===29&&['all','ild','ind','old','ost','dge','le','gj'].includes(k))cls='phon-vowel';
  if(topic===30&&type==='r')cls=ipa==='ɚ'?'weak-vowel':'phon-vowel';
  if(topic===31&&['oo','oo2','ou','ow','ow2','oi','oy','au','aw'].includes(k))cls='phon-vowel';
  if(topic===32&&(type==='v'||type==='vl')){if(ipa==='ə')cls='weak-vowel';else if(!firstVowel)cls='phon-vowel';firstVowel=true}
  return el('span',letters,cls);
 }));
}
function tipFor(item){
 const topic=topicOf(item),info=words[item.word];let tip=lessons[topic].tip;
 if(item.family==='高頻字'){
  const notes={could:'could、would、should 的 l 不發音。',would:'could、would、should 的 l 不發音。',should:'could、would、should 的 l 不發音。',friend:'friend 的 ie 發短 e /ɛ/，不是長 e。',people:'people 的 eo 發長 e /iː/。',eye:'eye（眼睛）與 I（我）同音。'};
  return notes[item.word]||'高頻字的拼法不一定照常見規則，整個字的意思和發音一起記。';
 }
 if(!info)return tip;
 if(topic===27){
  if(item.word==='with')tip='with 的字尾 th 在不同口音可用 /θ/ 或 /ð/；本課不以 with 判斷震動。';
  else if(info.segments.some(x=>x[3]==='th2'))tip='橘色 th 發 /ð/；舌尖輕碰牙齒，聲帶震動。';
  else if(info.segments.some(x=>x[3]==='th'))tip='橘色 th 發 /θ/；舌尖輕碰牙齒，吹氣不震動。';
  else if(info.segments.some(x=>x[3]==='tch'))tip='tch 是三個字母、一個音 /tʃ/；短母音後常用 tch。';
  else if(['rich','much','such'].includes(item.word))tip='rich、much、such 是常見例外，短母音後仍寫 ch。';
 }
 if(topic===28&&item.word.endsWith('ng'))tip='橘色字尾含 ng 的鼻音 /ŋ/，ng 不再加 /g/。';
 if(topic===28&&item.word.endsWith('nk'))tip='橘色字尾含 nk：/ŋ/ 接 /k/，最後要保留 k。';
 if(topic===29&&info.split)tip='教材拼讀分塊：'+info.split.replaceAll('|',' · ')+'。子音＋le 結尾整塊讀；這不是要求口語節拍完全相同。';
 if(topic===30&&info.segments.some(x=>x[1]==='ɚ'))tip='虛線 er 位在不重讀的音節，輕短 /ɚ/。先聽完整單字。';
 if(topic===32&&info.split){tip='拼讀分塊：'+info.split.replaceAll('|',' · ')+'。';if(info.segments.some(x=>x[1]==='ə'))tip+='虛線母音弱讀 /ə/。';tip+='分塊是拼讀策略，不是口語拍音節。'}
 const hs=info.homo.filter(x=>words[x]?.meaning);if(hs.length)tip+=' 同音異拼：'+hs.map(x=>x+'（'+words[x].meaning+'）').join('、')+'。';
 if(audioWord(item.word)!==item.word)tip+=' 聽例句：'+audioWord(item.word);
 return tip
}
function showStudy(){
 document.body.classList.remove('playing');$('title').textContent=cfg.title;
 studying=true;ready=false;stop();$('learner').hidden=true;$('wordStudy').hidden=false;$('reviewWords').hidden=true;$('focus').hidden=false;
 const g=groups[group],item=g.items[index],info=words[item.word];
 $('studyPosition').textContent=(index+1)+' / '+g.items.length;$('studyGroup').textContent=g.sentence?'句子練讀':'單字練習';
 $('studyWord').classList.toggle('sentence',!!g.sentence);if(g.sentence)$('studyWord').textContent=item.word;else highlight(item);
 $('studyMeaning').textContent=item.meaning;$('studyTip').textContent=g.sentence?'先聽整句，再試著跟讀。':tipFor(item);
 $('studyStatus').textContent='按播放，可重聽。';
 const audio=g.sentence?item.word:audioWord(item.word);const soundBtn=sound('聽'+(g.sentence||audio!==item.word?'整句':'整字')+'發音',()=>{$('studyStatus').textContent='播放中…';play(audio,soundBtn,ok=>{$('studyStatus').textContent=ok?'聽過了，試著自己唸。':'音訊沒播出來，可以重播。'})});$('studySound').replaceChildren(soundBtn);
 const label=el('label','選擇練習組','study-select-label'),select=el('select');select.id='studyGroupSelect';select.setAttribute('aria-label','選擇練習組');groups.forEach((g,i)=>{const o=el('option',g.name+'（'+g.items.length+'）');o.value=i;select.append(o)});select.value=group;select.onchange=()=>{group=Number(select.value);index=0;showStudy();$('studyGroupSelect').focus({preventScroll:true})};label.append(select);$('studySets').replaceChildren(label);
 $('studyWords').classList.toggle('sentences',!!g.sentence);$('studyWords').replaceChildren(...g.items.map((w,i)=>{const b=btn('',()=>{index=i;showStudy();$('studyWords').children[i]?.focus({preventScroll:true})},'study-chip');b.setAttribute('aria-pressed',String(i===index));b.append(el('span',w.word,'chip-word'),el('small',w.meaning));return b}));
 $('prevStudy').disabled=index===0&&group===0;$('nextStudy').textContent=index===g.items.length-1?(group===groups.length-1?'回第一組':'下一組'):'下一個';refreshPoints();
}
$('prevStudy').onclick=()=>{if(index>0)index--;else if(group>0){group--;index=groups[group].items.length-1}showStudy()};
$('nextStudy').onclick=()=>{if(index<groups[group].items.length-1)index++;else{group=(group+1)%groups.length;index=0}showStudy()};
$('reviewWords').onclick=()=>{showStudy();window.scrollTo(0,0);$('studyTitle').focus({preventScroll:true})};
const shortTitles={25:'l、r 開頭連綴',26:'s 與字尾連綴',27:'雙字母音與 th',28:'ng 與 nk',29:'特殊字尾與分塊',30:'r 控制母音',31:'進階母音組合',32:'拼讀分塊與弱讀'};
$('startGame').onclick=()=>{document.body.classList.add('playing');$('title').textContent=shortTitles[lesson];studying=false;finished=false;stop();$('wordStudy').hidden=true;$('learner').hidden=false;$('reviewWords').hidden=false;$('focus').hidden=true;render();window.scrollTo(0,0)};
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
 if(normal(value)!==normal(item.answer)){if(control&&item.kind==='choice')control.classList.add('wrong');feedback(item.audio?'再聽一次，慢慢試！':'再看一次規則，慢慢試！','retry');return}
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
 const choices=sentence?shuffle(tokens.map((t,i)=>({t,i}))):[...'abcdefghijklmnopqrstuvwxyz'].map((t,i)=>({t,i}));
 const cards=choices.map(({t,i})=>answerButton(t==='i'&&sentence?'I':t,()=>{if(!ready||answered)return;vals[selected]=t;chosen[selected]=i;selected=vals.findIndex((v,k)=>!v&&k>selected);if(selected<0)selected=vals.findIndex(v=>!v);if(selected<0)selected=vals.length-1;draw()}));
 function draw(){slots.replaceChildren(...vals.map((v,i)=>{const b=answerButton(v==='i'&&sentence?'I':v||'？',()=>{if(!ready||answered)return;selected=i;vals[i]='';chosen[i]=-1;draw()},'review-slot');b.setAttribute('aria-label',(sentence?'詞卡':'字母')+' '+(i+1)+(v?' '+v:'，空白'));b.setAttribute('aria-pressed',String(i===selected));return b}));cards.forEach((b,i)=>{b.hidden=sentence&&chosen.includes(choices[i].i);b.disabled=!ready||answered});sync()}
 const reset=answerButton('清空',()=>{vals.fill('');chosen.fill(-1);selected=0;draw()},'quiet');const check=answerButton('確認',()=>{if(vals.some(v=>!v)){feedback('還有空格沒填。','retry');return}submit(vals.join(sentence?' ':''),check)},'primary');controls.append(reset,check);bank.append(...cards);if(sentence)box.append(el('p','只排單字順序，不考大小寫和標點。','study-status'));box.append(slots,bank,controls);draw();return box
}
function chunkBuilder(item){
 const box=el('div','','chunk-builder'),line=el('div','','chunk-line'),slot=answerButton('？',()=>{if(ready&&!answered){selected=null;draw()}},'chunk-slot'),bank=el('div','','chunk-bank'),controls=el('div','','review-controls');
 let selected=null;
 slot.setAttribute('aria-label','拼字塊位置');
 if(item.prefix)line.append(el('span',item.prefix,'fixed-chunk'));line.append(slot);if(item.suffix)line.append(el('span',item.suffix,'fixed-chunk'));
 const cards=item.choices.map(x=>{const b=answerButton(x||'不加 e',()=>{if(ready&&!answered){selected=x;draw()}});b.dataset.chunk=x;b.setAttribute('aria-label',x||'不加 e');return b});
 bank.append(...shuffle(cards));
 const reset=answerButton('重選',()=>{selected=null;draw()},'quiet'),check=answerButton('確認拼字',()=>{if(selected===null){feedback('先選一個拼字塊。','retry');return}submit(item.prefix+selected+item.suffix,check)},'primary');
 function draw(){slot.textContent=selected===null?'？':selected===''?'∅':selected;slot.classList.toggle('filled',selected!==null);cards.forEach(b=>b.setAttribute('aria-pressed',String(selected!==null&&b.dataset.chunk===selected)));sync()}
 controls.append(reset,check);box.append(line,bank,controls);return box
}
function splitBuilder(item){
 const letters=[...item.word],box=el('div','','split-builder'),row=el('div','','split-letters'),seams=el('div','','split-seams'),preview=el('div','先選字母中間的切點。','split-preview'),controls=el('div','','review-controls');
 let cut=null;
 row.style.gridTemplateColumns='repeat('+letters.length+',minmax(0,1fr))';
 seams.style.gridTemplateColumns='repeat('+(letters.length-1)+',minmax(0,1fr))';seams.style.width=(100*(letters.length-1)/letters.length)+'%';
 row.append(...letters.map(l=>el('span',l)));
 const cards=letters.slice(1).map((_,index)=>{const i=index+1,b=answerButton('│',()=>{if(ready&&!answered){cut=i;draw()}},'split-seam');b.dataset.cut=i;b.setAttribute('aria-label','在 '+letters[i-1]+' 與 '+letters[i]+' 之間切，第 '+i+' 個切點');return b});seams.append(...cards);
 const reset=answerButton('重選',()=>{cut=null;draw()},'quiet'),check=answerButton('確認分塊',()=>{if(cut===null){feedback('先選一個切點。','retry');return}submit(item.word.slice(0,cut)+'|'+item.word.slice(cut),check)},'primary');
 function draw(){preview.replaceChildren();if(cut===null)preview.textContent='先選字母中間的切點。';else preview.append(el('span',item.word.slice(0,cut),'split-part'),el('span','｜','split-divider'),el('span',item.word.slice(cut),'split-part'));cards.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.cut)===cut)));sync()}
 controls.append(reset,check);box.append(row,seams,preview,controls);return box
}
function refreshDots(){$('dots').replaceChildren(...cfg.stations[step].items.map((_,i)=>el('i','',(answers[step].has(i)?'correct ':'')+(q===i?'current':''))))}
function render(){
 stop();answered=false;ready=false;finished=false;const station=cfg.stations[step],item=active(),box=$('challenge');
 $('next').disabled=true;$('skip').disabled=false;$('back').disabled=step===0;$('stepTitle').textContent='第 '+(step+1)+' 站';$('stepName').textContent=station.name;$('questionCount').textContent=(q+1)+' / 4';refreshDots();refreshPoints();
 const heading=el('h2',item.instruction);heading.tabIndex=-1;box.replaceChildren(heading);
 if(item.context)box.append(el('p',item.context,'review-context'));
 if(item.cue)box.append(el('p','意思：'+item.cue,'meaning-cue'));
 if(item.audio){
  feedback('先按播放題目。');
  const replay=sound('播放題目',()=>{if(answered){play(item.audio,replay,()=>{});return}ready=false;sync();feedback('仔細聽…');play(item.audio,replay,ok=>{if(studying||finished||answered)return;ready=ok;sync();feedback(ok?'聽完了，開始作答。':'聲音沒播出來，請重播或略過；不扣分。',ok?'':'error')})});
  box.append(replay);
 }else{ready=true;feedback('先看清楚字母或意思，再選擇。')}
 if(item.kind==='choice'){
  const choices=el('div','','review-choices'+(item.choices.some(c=>c.length>12)?' long':''));
  choices.append(...shuffle(item.choices).map(c=>{const b=answerButton(c,()=>submit(c,b));return b}));box.append(choices)
 }else if(item.kind==='chunk')box.append(chunkBuilder(item));
 else if(item.kind==='split')box.append(splitBuilder(item));
 else if(item.kind==='build'||item.kind==='sentence')box.append(builder(item));
 sync()
}
function summary(){finished=true;stop();ready=false;const count=answers.flatMap(x=>[...x]).length,box=$('challenge');box.replaceChildren(el('div','★','review-jewel'),el('h2','探險完成'),el('p','這輪答對 '+count+' / 20 題；本堂已收集 '+lessonPoints(saved,lesson)+' / 20 分。'));const note=el('p','這是學生自學練習，不是老師的過關測驗。');box.append(note);if(lesson===32)box.append(el('p','正式過關仍由老師依朗讀 8/10、聽寫 7/10、新字遷移 3/5、英翻中 16/20、拆音節 4/5 五項標準評量。'));box.append(btn('再練一次',()=>{answers.forEach(a=>a.clear());step=0;q=0;render()},'primary'),btn('回課前練習',showStudy,'quiet'));feedback(storageOK?'可以回到未完成的站補練。':'本機積分無法讀取或儲存。','success');$('next').disabled=true;$('skip').disabled=true;refreshPoints()}
function advance(){if(q<3){q++;render()}else if(step<4){step++;q=0;render()}else summary()}
$('next').onclick=()=>{if(answered&&!finished)advance()};$('skip').onclick=()=>{if(!answered&&!finished)advance()};$('back').onclick=()=>goto(step-1);
read();showStudy();if(!storageOK)$('studyStatus').textContent='本機積分無法讀取；練習仍可用，請勿把 0 分當成既有積分。';
