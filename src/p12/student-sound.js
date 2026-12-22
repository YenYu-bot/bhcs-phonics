// Runs only in the same-origin student lesson iframe; no teacher boot,
// records, tool initialization or preference writes. Licensed clips remain
// inside the original lesson bundle and never leave the original player.
let studentSoundMode=false;
try{studentSoundMode=location.hash==='#student-sound'&&window.parent!==window&&window.parent.location.origin===location.origin&&window.parent.location.pathname.endsWith('/pilot/letters.html')}catch{}
if(studentSoundMode){
let studentSound=null;
function cancelStudentSound(){
 if(studentSound){const last=studentSound;studentSound=null;last.cancel()}
}
function playStudentSound(letter,done){
 cancelStudentSound();
 if(!/^[a-z]$/.test(letter)||typeof done!=='function')return false;
 let custom=null;
 try{custom=JSON.parse(localStorage.getItem('bhp12-rec-'+letter)||'null')}catch{}
 const clip=(typeof custom==='string'&&custom.startsWith('data:audio/')?custom:null)||sfxOf(letter);
 if(!clip)return false;
 try{
  const a=new Audio(clip);let settled=false,timer;
  const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);if(studentSound?.a===a)studentSound=null;if(!ok)a.pause();done(ok)};
  studentSound={a,cancel:()=>finish(false)};
  a.onended=()=>finish(true);a.onerror=()=>finish(false);
  timer=setTimeout(()=>finish(false),12000);
  Promise.resolve(a.play()).catch(()=>finish(false));return true;
 }catch{return false}
}
window.playStudentSound=playStudentSound;window.cancelStudentSound=cancelStudentSound;
}
