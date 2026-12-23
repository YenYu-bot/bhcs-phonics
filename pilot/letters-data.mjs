import {letters, firstLessons, letterPictures} from './letter-cards.mjs?v=1';
export {letters,firstLessons,letterPictures};
export const alphabet=Object.fromEntries(letters.map(x=>[x.l,x]));
const chars=s=>[...s],unique=xs=>[...new Set(xs)];
const rot=(xs,k)=>xs.slice(k%xs.length).concat(xs.slice(0,k%xs.length));
const groups=['abcd','efgh','ijkl','mnop','qrst','uvwx','yz'];
const soundDisplay=l=>l==='q'?'qu':l;
const soundValue=l=>alphabet[l].snd;
// Match the original teacher player: ask TTS for the isolated uppercase
// letter name. The phoneme task always uses the original clip, never TTS.
const namePrompt=l=>alphabet[l].U+'.';
const confusion={b:'d',d:'b',p:'q',q:'p',m:'n',n:'m',g:'j',j:'g'};
function options(target,pool,i,sound=false,review=false){
 const available=unique([...pool]).filter(c=>c!==target&&(!sound||soundValue(c)!==soundValue(target)));
 const priority=review&&available.includes(confusion[target])?[confusion[target]]:[];
 const ds=unique([...priority,...rot(available,i)]);
 return [target,...ds.slice(0,3)];
}
const lessons={};
for(const lesson of firstLessons){
 const n=lesson.n,newLetters=chars(lesson.letters),learned=chars(groups.slice(0,Math.min(n,7)).join(''));
 const pool=n===8?chars(groups.join('')):learned;
 // New letters appear in each exercise; cumulative reviews deliberately mix
 // visually similar characters and earlier sounds, without claiming to test all 26.
 const targets=n<=6?Array(5).fill(newLetters):n===7?['yzbd','yzpq','yzgj','yzmn','yzbd'].map(chars):
 ['bdpq','mngj','aeiu','ckwx','orfz'].map(chars);
 function make(kind,ls,station){
  return ls.map((l,i)=>{
   const a=alphabet[l],pick=options(l,n===8?pool:newLetters.length>=4?newLetters:pool,i,kind==='phoneme'||kind==='wordSound',n>=7);
   const word=a.words[(i+station)%a.words.length],first=word[0];
   if(kind==='case'){
    const upper=i%2===0,answer=upper?l:a.U;
    return {kind,answer,context:upper?a.U:l,choices:pick.map(c=>upper?c:c.toUpperCase()),instruction:upper?'找到這個大寫字母的小寫':'找到這個小寫字母的大寫',explanation:a.U+' 和 '+l+' 是同一個字母。'};
   }
   if(kind==='name')return {kind,answer:l,audio:namePrompt(l),choices:pick,instruction:'聽字母名稱，選正確字母',explanation:a.U+' 是這個字母的名稱，不是拼讀時的字母音。'};
   if(kind==='phoneme')return {kind,answer:soundDisplay(l),audio:l,clip:true,choices:pick.map(soundDisplay),instruction:'聽字母音，找到字母',explanation:l==='x'?'x 在 fox、box 裡有 /k/ 和 /s/ 兩個音。':l==='q'?'q 通常和 u 一起寫成 qu，發 /kw/。':a.U+' 在 '+a.kw+' 裡發 /'+a.snd+'/。'};
   if(kind==='wordSound'){
    // Avoid variable vowel pronunciation of envelope and use fox for x at
    // the end rather than implying x commonly starts words with /ks/.
    const w=l==='x'?'fox':l==='e'?'egg':first;
    const candidates=options(l,pool,i,true,n>=7);
    return {kind,answer:soundDisplay(l),audio:w,choices:candidates.map(soundDisplay),instruction:l==='x'?'聽整字，找最後的字母':'聽整字，找開頭的字母',explanation:w+' '+(l==='x'?'最後':'開頭')+'是 '+soundDisplay(l)+'。'};
   }
   const distractors=rot(unique(pool.filter(x=>x!==l)),i).slice(0,3).map(x=>alphabet[x].words[i%alphabet[x].words.length]);
   return {kind:'picture',answer:first,audio:first,choices:[word,...distractors].map(([w,pic,meaning])=>({word:w,pic,meaning})),instruction:'聽單字，找到對的圖卡',explanation:first+' 是「'+word[2]+'」。'};
  })
 }
 const def=[['大小寫','Aa','case'],['聽字母名','♪','name'],['聽字母音','◉','phoneme'],['找音的位置','→','wordSound'],['圖卡救援','◆','picture']];
 const study=n===7?['yz','bdpq','mngj','acef','hikl','orst','uvwx']:n===8?groups:[lesson.letters];
 lessons[n]={title:lesson.t,study,focus:n===8?'複習 26 個字母；這是自主練習，不是老師正式過關。':n===7?'學 Y、Z，再分辨容易寫反或唸錯的字母。':'認識大小寫、字母名、字母音與圖卡字。',stations:def.map(([name,glyph,kind],s)=>({name,glyph,items:make(kind,targets[s],s)}))};
}
export {lessons,soundDisplay,namePrompt};
