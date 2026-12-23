import {OBJECTIVES,mergeClaims,normalizeLessons,lessonPoints,lessonKey} from './points.mjs';
import {alphabet,lessons,soundDisplay,letterPictures,namePrompt} from './letters-data.mjs?v=2';
const $=id=>document.getElementById(id);
const n=Number(new URLSearchParams(location.search).get('n'));
const lesson=Object.hasOwn(lessons,n)?n:1,cfg=lessons[lesson],key=lessonKey(lesson),store='bhp-demo-lesson'+lesson+'-points-v1';
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const btn=(text,fn,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const sound=(text,fn)=>{const b=btn('',fn,'sound');b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor"/><path d="M21 11c3 3 3 7 0 10m4-14c5 5 5 13 0 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';b.append(el('span',text));return b};
const shuffle=xs=>{const out=[...xs];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
const answers=cfg.stations.map(()=>new Set());
let saved={},storageOK=true,step=0,q=0,answered=false,ready=false,studying=true,finished=false,serial=0,group=0,index=0;
function read(){try{saved=normalizeLessons(JSON.parse(localStorage.getItem(store)||'{}'));storageOK=true}catch{storageOK=false}return storageOK}
function save(){if(!read())return false;try{const res=mergeClaims(saved,lesson,[OBJECTIVES[step]]);localStorage.setItem(store,JSON.stringify(res.lessons));saved=res.lessons;return true}catch{storageOK=false;return false}}
function feedback(text,kind=''){ $('guide').className='guide '+kind;$('feedback').textContent=text }
function stop(){++serial;document.querySelectorAll('[aria-busy="true"]').forEach(b=>b.setAttribute('aria-busy','false'));try{speechSynthesis.cancel()}catch{}try{$('soundFrame').contentWindow.cancelStudentSound?.()}catch{}}
function play(text,control,done,clip=false){stop();const token=serial;control.setAttribute('aria-busy','true');let started=false,settled=false,timer;
 function finish(ok){if(settled)return;settled=true;clearTimeout(timer);if(token!==serial)return;control.setAttribute('aria-busy','false');done(ok)}
 if(clip){try{const frame=$('soundFrame').contentWindow;timer=setTimeout(()=>finish(false),15000);if(!frame.playStudentSound?.(text,finish))finish(false)}catch{finish(false)}return}
 try{const voices=speechSynthesis.getVoices();const voice=voices.find(v=>/^en[-_]US$/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));if(!voice)throw Error('no voice');const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.8;u.onstart=()=>started=true;u.onend=()=>finish(started);u.onerror=()=>finish(false);timer=setTimeout(()=>finish(false),15000);speechSynthesis.speak(u)}catch{finish(false)}
}
function teacher(){stop();try{localStorage.setItem('bhp-mode',JSON.stringify('class'))}catch{}}
$('teacherOriginal').href='../lessons-01-16.html#n='+lesson;$('teacherOriginal').onclick=teacher;
$('brandLesson').textContent='第 '+lesson+' 堂';$('lessonEyebrow').textContent='PHONICS ADVENTURE · '+lesson;$('title').textContent=cfg.title;$('focus').textContent=cfg.focus;document.title=cfg.title+'｜百宏自然拼讀';
const groups=cfg.study.map(s=>[...s]);
const hints={a:'在 apple 裡，a 是短母音 /æ/。',c:'這裡先學 cat 的 /k/，city 的發音之後再學。',e:'egg 的 e 發 /ɛ/；envelope 也有人用 /ɑ/ 開頭。',g:'先學 goat 的 /g/，不是字母名稱。',i:'insect 的 i 短短的，不要拉長。',m:'m 有兩座山，n 只有一座。',n:'n 有一座山，m 有兩座。',q:'q 通常和 u 一起寫成 qu，讀 /kw/。',x:'x 在 fox、box 的字尾有 /k/ 和 /s/ 兩個音，taxi 在中間。',y:'yellow 的 y 不是字母名稱「why」的音。',b:'bed 的 b 在左、d 在右。',d:'bed 的 b 在左、d 在右。',p:'p 和 q 的方向不同。',j:'juice 的 j 是 /dʒ/，不是 yes 的音。'};
const pict=(pic,meaning)=>{
 if(pic.startsWith('svg:')){const node=el('span','','picture-glyph drawn');const svg=letterPictures[pic.slice(4)];if(svg){node.innerHTML=svg;node.setAttribute('aria-hidden','true');return node}return el('span',meaning,'pic-text')}
 return el('span',pic,'picture-glyph')
};
$('studyIntro').textContent='先聽拼讀用的字母音，再認識字母名稱，最後聽例字。';$('studySets').hidden=groups.length===1;
function showStudy(){
 studying=true;ready=false;stop();$('learner').hidden=true;$('wordStudy').hidden=false;$('reviewWords').hidden=true;$('focus').hidden=false;
 const letters=groups[group],l=letters[index],a=alphabet[l];$('studyPosition').textContent=(index+1)+' / '+letters.length;$('studyGroup').textContent='字母 '+a.U;
 $('studyWord').replaceChildren(el('span',a.U),el('span',l,'phon-vowel'));$('studyMeaning').textContent='拼讀音 /'+a.snd+'/ ・ 字母名 /'+a.name+'/';
 $('studyTip').textContent=hints[l]||'先聽拼讀用的字母音，再聽字母名稱。';
 $('studyStatus').textContent='點播放，聽清楚兩種聲音。';
 const playStudy=(label,text,clip=false)=>{const b=sound(label,()=>{$('studyStatus').textContent='播放中…';play(text,b,ok=>{$('studyStatus').textContent=ok?'聽過了，試著自己唸。':'聲音沒播出來，請重播。'},clip)});return b};
 $('studySound').replaceChildren(playStudy(l==='q'?'聽 qu 的音':'聽字母音',l,true),playStudy('聽字母名',namePrompt(l)));
 $('studySets').replaceChildren(...groups.map((xs,i)=>{const b=btn(xs.map(x=>x.toUpperCase()).join(' '),()=>{group=i;index=0;showStudy()});b.setAttribute('aria-pressed',String(i===group));return b}));
 $('studyWords').replaceChildren(...a.words.map(([w,pic,meaning])=>{const b=btn('',()=>{$('studyStatus').textContent='播放 '+w+'…';play(w,b,ok=>{$('studyStatus').textContent=ok?w+'：'+meaning:'聲音沒播出來，請重播。'})},'study-chip');b.append(pict(pic,meaning));const label=el('span','','chip-word');const pos=w.indexOf(l);if(pos>=0){const chunk=l==='q'&&w.slice(pos,pos+2)==='qu'?'qu':l;label.append(el('span',w.slice(0,pos)),el('span',chunk,'phon-vowel'),el('span',w.slice(pos+chunk.length)));}else label.textContent=w;b.append(label,el('small',meaning));return b}));
 $('prevStudy').disabled=index===0&&group===0;$('nextStudy').textContent=index===letters.length-1?(group===groups.length-1?'回第一組':'下一組'):'下一字母';refreshPoints();
}
$('prevStudy').onclick=()=>{if(index>0)index--;else if(group>0){group--;index=groups[group].length-1}showStudy()};
$('nextStudy').onclick=()=>{if(index<groups[group].length-1)index++;else{group=(group+1)%groups.length;index=0}showStudy()};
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
 const item=active(),normal=v=>String(v).trim();
 if(!String(value).trim()){feedback('先完成作答再確認。','retry');return}
 if(normal(value)!==normal(item.answer)){if(control)control.classList.add('wrong');feedback('再聽一次，慢慢試！答案還沒公開。','retry');return}
 answered=true;answers[step].add(q);sync();if(control){control.classList.remove('wrong');control.classList.add('correct')}
 feedback('答對了！'+item.explanation,'success');
 if(answers[step].size===4&&!(saved[key]||[]).includes(OBJECTIVES[step])){if(save())feedback('收集 4 分！'+item.explanation,'success');else feedback('完成練習，但本機積分無法儲存。'+item.explanation,'error')}
 $('next').disabled=false;$('skip').disabled=true;refreshDots();refreshPoints()
}
function answerButton(text,fn,cls=''){const b=btn(text,fn,cls);b.dataset.answer='1';return b}
function refreshDots(){$('dots').replaceChildren(...cfg.stations[step].items.map((_,i)=>el('i','',(answers[step].has(i)?'correct ':'')+(q===i?'current':''))))}
function render(){
 stop();answered=false;ready=false;finished=false;const station=cfg.stations[step],item=active(),box=$('challenge');
 $('next').disabled=true;$('skip').disabled=false;$('back').disabled=step===0;$('stepTitle').textContent='第 '+(step+1)+' 站';$('stepName').textContent=station.name;$('questionCount').textContent=(q+1)+' / 4';refreshDots();refreshPoints();
 const heading=el('h2',item.instruction);heading.tabIndex=-1;box.replaceChildren(heading);
 if(item.context)box.append(el('div',item.context,'letter-target'));
 if(item.audio){feedback('先按播放題目。');const replay=sound('播放題目',()=>{if(!answered){ready=false;sync();feedback('仔細聽…')}play(item.audio,replay,ok=>{if(studying||finished||answered)return;ready=ok;sync();feedback(ok?'聽完了，開始作答。':'聲音沒播出來，請重播或略過；不扣分。',ok?'':'error')},!!item.clip)});box.append(replay)}
 else{ready=true;feedback('看清楚大小寫，再選擇。')}
 const choices=el('div','','review-choices letter-choices'+(item.kind==='picture'?' picture-choices':''));
 choices.append(...shuffle(item.choices).map(c=>{const value=typeof c==='string'?c:c.word;const b=answerButton(typeof c==='string'?c:'',()=>submit(value,b));if(typeof c!=='string'){b.append(pict(c.pic,c.meaning),el('span',c.meaning));b.setAttribute('aria-label',c.meaning);b.dataset.word=c.word}return b}));box.append(choices);sync()
}
function summary(){finished=true;stop();ready=false;const count=answers.flatMap(x=>[...x]).length,box=$('challenge');box.replaceChildren(el('div','★','review-jewel'),el('h2','探險完成'),el('p','這輪答對 '+count+' / 20 題；本堂已收集 '+lessonPoints(saved,lesson)+' / 20 分。'));const note=el('p','這是學生自學練習，不是老師的過關測驗。');box.append(note);if(lesson===8)box.append(el('p','正式過關仍由老師評量大小寫、看字母說音、聽字找開頭字母與紙筆默寫四項。'));box.append(btn('再練一次',()=>{answers.forEach(a=>a.clear());step=0;q=0;render()},'primary'),btn('回課前練習',showStudy,'quiet'));feedback(storageOK?'可以回到未完成的站補練。':'本機積分無法讀取或儲存。','success');$('next').disabled=true;$('skip').disabled=true;refreshPoints()}
function advance(){if(q<3){q++;render()}else if(step<4){step++;q=0;render()}else summary()}
$('next').onclick=()=>{if(answered&&!finished)advance()};$('skip').onclick=()=>{if(!answered&&!finished)advance()};$('back').onclick=()=>goto(step-1);
read();showStudy();if(!storageOK)$('studyStatus').textContent='本機積分無法讀取；練習仍可用，請勿把 0 分當成既有積分。';
