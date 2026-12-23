import {OBJECTIVES,mergeClaims,normalizeLessons,lessonPoints,lessonKey} from './points.mjs';
import {curriculum,lessons,sentenceWords,studyGroups,words,audioWord} from './final-review-data.mjs?v=1';
const $=id=>document.getElementById(id);
const n=Number(new URLSearchParams(location.search).get('n'));
const lesson=Object.hasOwn(lessons,n)?n:33,cfg=lessons[lesson],key=lessonKey(lesson),store='bhp-demo-lesson'+lesson+'-points-v1';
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
 box.textContent=word;if(!info)return;
 if(topic===34&&/(?:ing|ed|es|s)$/.test(word)){
  const suffix=word.match(/(?:ing|ed|es|s)$/)[0];box.replaceChildren(el('span',word.slice(0,-suffix.length)),el('span',suffix,'phon-vowel'));return;
 }
 if(info.split){
  const parts=info.split.split('|');if(parts.join('').toLowerCase()!==word.toLowerCase())return;
  let offset=0;box.replaceChildren(...parts.map((p,i)=>{const piece=word.slice(offset,offset+p.length);offset+=p.length;return el('span',piece,i%2===0?'block-first':'block-second')}));
  return;
 }
 const segments=info.segments.filter(x=>x[2]!=='b');if(segments.map(x=>x[0]).join('')!==word)return;
 box.replaceChildren(...segments.map(([letters,ipa,type,k])=>el('span',letters,type==='vl'||type==='r'||['sh','ch','th','th2','wh','tch','ng','nk','all','ild','ind','old','ost','dge'].includes(k)?'phon-vowel':k==='e_'?'silent-e':'')));
}
function tipFor(item){
 const topic=topicOf(item),info=words[item.word];let tip=lessons[topic]?.tip||'先看已學的拼讀規則，再聽完整單字。';
 if(!info)return tip;
 if(item.family==='高頻字'){
  const notes={answer:'answer 的 w 不發音。',often:'often 的 t 有發音與不發音兩種常見唸法。',women:'women 是女人的複數，第一個母音發 /ɪ/。',busy:'busy 的 u 發 /ɪ/。',build:'build 的 ui 發 /ɪ/。',once:'once 以 /w/ 音開頭。',eight:'eight 的 gh 不發音。',laugh:'laugh 的 gh 發 /f/。',enough:'enough 的 gh 發 /f/。',different:'different 的自然連讀可有兩或三拍；整字記，不固定判拍數。'};
  return notes[item.word]||'高頻字的拼法、字義與聲音一起記。'
 }
 if(topic===34){
  if(item.family.includes('-s')&&wordEnds(item.word,'es'))tip='-es 常接 s、x、sh、ch 等尾音，多一個輕短音節 /ɪz/。';
  else if(item.family.includes('-s'))tip=info.ipa.endsWith('z')?'這個字尾 -s 發 /z/，聲帶震動。':'這個字尾 -s 發 /s/，聲帶不震動。';
  else if(item.family.startsWith('-ed'))tip='這個字的 '+item.family+'。'+(item.family.includes('ɪd')?'在 t、d 後，多一個音節。':'不另外多一拍。');
  else if(['hopping','swimming'].includes(item.word))tip='短母音＋單子音，雙寫最後子音再加 ing。';
  else if(['hoping','making','riding'].includes(item.word))tip='去掉字尾不發音的 e，再加 ing。';
  else if(item.family==='-ing')tip='直接加 ing，讀完整單字。';
 }
 if(info.split){
  tip+=' 拼讀分塊：'+info.split.replaceAll('|',' · ')+'。';
  if(info.beats&&topic>=33){tip+=' 口語拍節示意：'+info.beats+'。';if(topic===37&&['family','Saturday'].includes(item.word))tip+=' 自然連讀拍數可能改變，不固定評分。';else if(topic===37&&info.stress!==null)tip+=' 主要重音在第 '+(info.stress+1)+' 拍。';}
 }
 const hs=info.homo.filter(x=>words[x]?.meaning);if(hs.length)tip+=' 同音異拼：'+hs.map(x=>x+'（'+words[x].meaning+'）').join('、')+'。';
 if(audioWord(item.word)!==item.word)tip+=' 聽例句：'+audioWord(item.word);
 return tip
}
const wordEnds=(word,tail)=>word.toLowerCase().endsWith(tail);
function showStudy(){
 document.body.classList.remove('playing');$('title').textContent=lesson===40?'期末過關・自主暖身':cfg.title;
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
const shortTitles={33:'雙子音分塊',34:'字尾變化',35:'雙音節長字',36:'組合字',37:'三音節長字',38:'單音節總複習',39:'長字聽寫',40:'期末自主練習'};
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
 if(normal(value)!==normal(item.answer)){if(control&&item.kind==='choice')control.classList.add('wrong');feedback(item.kind==='split'?'再看字母組合和母音規則，調整切點。':item.audio?'再聽一次，慢慢試！':'再看一次規則，慢慢試！','retry');return}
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
 const letters=[...item.word],multi=item.correctCuts.length>1,wide=letters.length>7,box=el('div','','split-builder'+(wide?' wide-split':'')),row=el('div','','split-letters'),seams=el('div','','split-seams'),preview=el('div','','split-preview'),controls=el('div','','review-controls');
 const cuts=new Set(),required=item.correctCuts.length;
 row.style.gridTemplateColumns='repeat('+letters.length+',minmax(0,1fr))';
 if(!wide){seams.style.gridTemplateColumns='repeat('+(letters.length-1)+',minmax(0,1fr))';seams.style.width=(100*(letters.length-1)/letters.length)+'%'}
 row.append(...letters.map(l=>el('span',l)));preview.setAttribute('aria-live','polite');
 const cards=letters.slice(1).map((_,index)=>{const i=index+1,b=answerButton(wide?letters[i-1]+'│':'│',()=>{if(!ready||answered)return;
   if(cuts.has(i))cuts.delete(i);else{if(!multi)cuts.clear();else if(cuts.size===required){feedback('本題要切 '+required+' 處，先取消一個切點。','retry');return}cuts.add(i)}draw()
 },'split-seam');b.dataset.cut=i;b.setAttribute('aria-label','在 '+letters[i-1]+' 與 '+letters[i]+' 之間切，第 '+i+' 個切點');return b});seams.append(...cards);
 const value=()=>{let last=0;return [...cuts].sort((a,b)=>a-b).concat(letters.length).map(i=>{const part=item.word.slice(last,i);last=i;return part}).join('|')};
 const reset=answerButton('重選',()=>{cuts.clear();draw()},'quiet'),check=answerButton('確認分塊',()=>{if(cuts.size!==required){feedback('這題請選 '+required+' 個切點。','retry');return}submit(value(),check)},'primary');
 function draw(){preview.replaceChildren();if(!cuts.size)preview.textContent='選 '+required+' 個字母中間的切點。';else value().split('|').forEach((p,i)=>{if(i)preview.append(el('span','｜','split-divider'));preview.append(el('span',p,'split-part'))});cards.forEach(b=>b.setAttribute('aria-pressed',String(cuts.has(Number(b.dataset.cut)))));sync()}
 controls.append(reset,check);box.append(row,seams,preview,controls);return box
}
function dictationBuilder(item){
 const box=el('div','','dictation-builder'),form=el('form','','dict-form'),input=el('input'),check=answerButton('確認單字',()=>submit(input.value,check),'primary');
 input.type='text';input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.setAttribute('autocorrect','off');input.setAttribute('aria-label','輸入聽到的完整單字');input.placeholder='拼出完整單字';input.dataset.answer='1';input.maxLength=40;
 form.onsubmit=e=>{e.preventDefault();submit(input.value,check)};
 const keyBank=el('div','','dict-keys');keyBank.hidden=true;
 const toggle=answerButton('顯示字母鍵盤',()=>{keyBank.hidden=!keyBank.hidden;toggle.textContent=keyBank.hidden?'顯示字母鍵盤':'收起字母鍵盤';toggle.setAttribute('aria-expanded',String(!keyBank.hidden))},'quiet');toggle.setAttribute('aria-expanded','false');
 for(const letter of 'abcdefghijklmnopqrstuvwxyz')keyBank.append(answerButton(letter,()=>{if(ready&&!answered&&input.value.length<40)input.value+=letter}));keyBank.append(answerButton('⌫',()=>{if(ready&&!answered)input.value=input.value.slice(0,-1)}));
 const controls=el('div','','dict-controls');controls.append(toggle,answerButton('清空',()=>{input.value=''},'quiet'),check);
 form.append(input,keyBank,controls);box.append(form);return box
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
 else if(item.kind==='dictation')box.append(dictationBuilder(item));
 else if(item.kind==='build'||item.kind==='sentence')box.append(builder(item));
 sync()
}
function summary(){finished=true;stop();ready=false;const count=answers.flatMap(x=>[...x]).length,box=$('challenge');box.replaceChildren(el('div','★','review-jewel'),el('h2','探險完成'),el('p','這輪答對 '+count+' / 20 題；本堂已收集 '+lessonPoints(saved,lesson)+' / 20 分。'));const note=el('p','這是學生自學練習，不是老師的過關測驗。');box.append(note);if(lesson===40)box.append(el('p','老師正式期末：看字唸並說中文 45/50、聽寫 24/30、拆音節 8/10。此練習不等於正式成績，也不展示老師保留的考題。'));box.append(btn('再練一次',()=>{answers.forEach(a=>a.clear());step=0;q=0;render()},'primary'),btn('回課前練習',showStudy,'quiet'));feedback(storageOK?'可以回到未完成的站補練。':'本機積分無法讀取或儲存。','success');$('next').disabled=true;$('skip').disabled=true;refreshPoints()}
function advance(){if(q<3){q++;render()}else if(step<4){step++;q=0;render()}else summary()}
$('next').onclick=()=>{if(answered&&!finished)advance()};$('skip').onclick=()=>{if(!answered&&!finished)advance()};$('back').onclick=()=>goto(step-1);
read();showStudy();if(!storageOK)$('studyStatus').textContent='本機積分無法讀取；練習仍可用，請勿把 0 分當成既有積分。';
