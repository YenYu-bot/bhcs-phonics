const __P=require('path'),__R=__P.join(__dirname,'..');
const {JSDOM}=require('jsdom');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(__P.join(__R,'src/p12/d.json'),'utf8'));
const html=fs.readFileSync(process.env.P12||__P.join(__R,'build/lessons-01-16.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(win){win.__s=[];win.SpeechSynthesisUtterance=function(t){this.text=t};win.speechSynthesis={getVoices:()=>[{lang:'en-US',name:'Samantha'}],cancel(){},speak(u){u&&u.onstart&&setTimeout(u.onstart);win.__s.push(u.text)},onvoiceschanged:null};
 const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:200,actualBoundingBoxAscent:70}):k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
 win.HTMLCanvasElement.prototype.getContext=()=>ctx;}});
const w=dom.window;const errs=[];w.addEventListener('error',e=>errs.push(e.message));
setTimeout(()=>{const d=w.document;const q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];
 const go=(n,a,sc)=>{q(`[data-n="${n}"]`).click();q(`#acts [data-a="${a}"]`).click();if(sc&&!q('#scope').classList.contains('hide'))q(`#scope [data-sc="${sc}"]`).click()};
 const zhOf=w=>D.ZH[w];const picOf=w=>D.PIC[w];
 const bad=[];
 // match
 for(const [n,modes] of [[1,['case','picL','zh']],[7,['case','picL','zh']],[8,['case','picL','zh']],[9,['pic','zh']],[14,['pic','zh']],[16,['pic','zh']]]){
  for(const m of modes){go(n,'match','all');const mb=q(`[data-mm="${m}"]`);mb.click();
   for(let round=0;round<4;round++){
    const L=qa('[data-ml]');const R=qa('[data-mr]');
    if(L.length<4)bad.push(`match small L${n} ${m} ${L.length}`);
    const rt=R.map(b=>b.textContent);if(new Set(rt).size!==rt.length)bad.push(`dup right L${n} ${m} ${rt}`);
    const lt=L.map(b=>b.innerHTML);if(new Set(lt).size!==lt.length)bad.push(`dup left L${n} ${m}`);
    for(const l of L){const id=l.dataset.ml;const r=q(`[data-mr="${id}"]`);const a=l.textContent,b=r.textContent;
      if(m==='case'&&a.toLowerCase()!==b)bad.push(`case ${a} ${b}`);
      if(m==='zh'&&zhOf(a)!==b)bad.push(`zh ${a} ${b}`);
      if(m==='pic'&&picOf(b)&&!picOf(b).startsWith('svg')&&a!==picOf(b))bad.push(`pic ${a} ${b}`);
      if(m==='picL'){const word=Object.values(D.B1W).flat().find(x=>x[1]===a);if(word&&word[0][0]!==b)bad.push(`picL ${a} ${b}`)}
      l.click();r.click();}
    const ok=+q('#mOk').textContent;if(qa('.mcol button.ok').length!==L.length*2)bad.push(`match ok count L${n} ${m}`);
    q('#mNext').click();}
  }
 }
 // hearL & hearP
 for(const [n,a] of [[1,'hearL'],[6,'hearL'],[8,'hearL'],[3,'hearP'],[12,'hearP'],[15,'hearP']]){go(n,a,'this');
  for(const mode of (a==='hearL'?['word','name']:['x'])){if(a==='hearL')q(`[data-hm="${mode}"]`).click();
  for(let i=0;i<30;i++){(q('#hNext')||q('#pNext')).click();const said=w.__s.at(-1);const os=qa('[data-o]');
    if(new Set(os.map(o=>o.dataset.o)).size!==os.length)bad.push(`dup opts L${n}`);
    let right;
    if(a==='hearL'){right=mode==='word'?said.replace(' ','-')[0].toLowerCase():said[0].toLowerCase();if(mode==='word'&&said[0]==='y'&&said.startsWith('yo yo'))right='y'}
    else right=os.find(o=>o.dataset.o.replace('-',' ')===said)?.dataset.o;
    const ro=os.find(o=>o.dataset.o===right);if(!ro){bad.push(`no right L${n} ${a} ${mode} ${said} [${os.map(o=>o.dataset.o)}]`);continue}
    ro.click();if(!ro.classList.contains('ok'))bad.push(`not ok ${said}`);}
  }}
 // listen L14 sets
 go(14,'listen','this');for(let i=0;i<20;i++){q('#lsNext').click();const said=w.__s.at(-1);const os=qa('[data-o]').map(o=>o.dataset.o);if(!os.includes(said))bad.push(`listen ${said} ${os}`)}
 // letters speech
 go(1,'letters');w.__s.length=0;q('#lc [data-say]').click();q('#lc .wc').click();console.log('letter said',w.__s);
 q('#recPlay').click();console.log('toast',q('#toast').textContent);
 q('#recGo').click();
 // test1
 go(8,'test1');for(let p=0;p<3;p++){q(`#tParts [data-p="${p}"]`).click();for(let i=0;i<26;i++){const b=q('#tBody [data-r="1"]');if(b)b.click()}}
 q('#tParts [data-p="3"]').click();const inp=q('#tdN');inp.value='25';inp.dispatchEvent(new w.Event('input',{bubbles:true}));
 q('#tParts [data-p="sum"]').click();console.log('test1',q('#tBody .res').textContent);
 go(16,'test2');q('#tParts [data-p="0"]').click();for(let i=0;i<10;i++)q(`#tBody [data-r="${i<7?1:0}"]`).click();q('#tParts [data-p="sum"]').click();console.log('test2',q('#tBody .res').textContent);
 // sents the/a
 go(9,'sents');w.__s.length=0;qa('#sn button').forEach(b=>b.click());console.log('sent',w.__s);
 // cards
 go(9,'cards');console.log('cards L9',qa('#cdG .wc').length,'nopic',qa('#cdG .wc').filter(c=>!c.querySelector('.pic')).length);
 go(1,'cards');console.log('cards L1',qa('#cdG .wc').length);

 go(4,'write');console.log('write targets L4',qa('#wT button').map(b=>b.textContent).join(' '));
 go(11,'write');console.log('write targets L11',qa('#wT button').length);
 console.log('bad',bad.length,bad.slice(0,20),'errs',errs);process.exit(0)},300);
