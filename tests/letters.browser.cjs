const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const allowed=/^(?:index\.html|lessons-01-16\.html|js\/lessons-01-16\.js|shared\/(?:style\.css|pictures\.js|beats\.js|sky\.js|lessons\.js|pass-records\.js)|pilot\/(?:letters\.html|letters\.mjs|letters\.css|letters-data\.mjs|letter-cards\.mjs|lesson9\.css|review\.css|points\.mjs))$/;
const server=http.createServer((req,res)=>{const f=new URL(req.url,'http://localhost').pathname.replace(/^\//,'');if(!allowed.test(f))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'});res.end(fs.readFileSync(path.join(root,f)))});
(async()=>{
 const {lessons,alphabet}=await import('../pilot/letters-data.mjs');await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 for(const width of (process.env.WIDTHS||"320,390,1280").split(",").map(Number)){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_EXTRA_ARGS||'').split(' ').filter(Boolean)],headless:true});
 const ctx=await browser.newContext({viewport:{width,height:844}});
 await ctx.addInitScript(()=>{
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-US'}],cancel(){},speak(u){window.utterance=u;setTimeout(()=>{if(window.failAudio){u.onerror?.({error:'synthesis-failed'});return}u.onstart?.();if(!window.holdAudio)setTimeout(()=>u.onend?.(),10)},5)}}});
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
  // No licensed audio is listened to, extracted, analyzed, or downloaded.
  // This stub checks the existing player lifecycle only.
  window.Audio=class{constructor(){window.fakeClip=this}play(){if(window.parent.failClip)return Promise.reject(new Error('blocked'));if(!window.parent.holdClip)setTimeout(()=>this.onended?.(),10);return Promise.resolve()}pause(){this.paused=true}};
 });
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'index.html');
 const link=n=>p.locator('.lc').filter({has:p.locator('b',{hasText:new RegExp('^'+n+'$')})});
 await p.getByRole('button',{name:/上課投影/}).click({force:true});for(let n=1;n<=8;n++)assert.equal(await link(n).getAttribute('href'),'lessons-01-16.html#n='+n);
 await p.getByRole('button',{name:/學生練習/}).click({force:true});for(let n=1;n<=8;n++)assert.equal(await link(n).getAttribute('href'),'pilot/letters.html?n='+n);
 for(const n of (process.env.LESSONS||'1,2,3,4,5,6,7,8').split(',').map(Number)){
  await p.goto(base+'index.html');await p.evaluate(()=>{localStorage.setItem('bhp12-n','12');localStorage.setItem('bhp12-fs','1.25');localStorage.setItem('bhp-passlog','[]')});await link(n).click({force:true});await p.locator('#studyWord').waitFor();await p.waitForFunction(()=>typeof document.querySelector('#soundFrame').contentWindow.playStudentSound==='function');
  assert.equal(await p.locator('#teacherOriginal').getAttribute('href'),'../lessons-01-16.html#n='+n);
  assert.equal(await p.locator('#score').innerText(),'0');
  assert.deepEqual(await p.evaluate(()=>['bhp12-n','bhp12-fs','bhp-passlog'].map(k=>localStorage.getItem(k))),['12','1.25','[]']);
  const study=lessons[n].study;let count=0;
  for(let g=0;g<study.length;g++){
   if(study.length>1)await p.locator('#studySets button').nth(g).click({force:true});
   for(const l of study[g]){
    assert.equal(await p.locator('#studyWord').innerText(),l.toUpperCase()+'\n'+l);
    assert.deepEqual(await p.locator('#studyWords .chip-word').allTextContents(),alphabet[l].words.map(x=>x[0]));
    count+=alphabet[l].words.length;
    if(l!==study[g].at(-1))await p.locator('#nextStudy').click({force:true});
   }
  }
  await p.reload();await p.waitForFunction(()=>typeof document.querySelector('#soundFrame').contentWindow.playStudentSound==='function');
  await p.evaluate(()=>window.scrollTo(0,0));
  const sb=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#startGame').getBoundingClientRect().bottom,n:document.querySelector('#nextStudy').getBoundingClientRect().bottom}));assert.ok(sb.w<=width&&sb.b<=844&&sb.n<=844,JSON.stringify({n,width,sb}));
  if(width===390)await p.screenshot({path:'/tmp/letters-study-'+n+'.png',fullPage:false});
  // The clip button comes first, never calls TTS, and uses the correct letter.
  await p.evaluate(()=>{const f=document.querySelector('#soundFrame').contentWindow;const original=f.playStudentSound;f.playStudentSound=(letter,done)=>{window.clipLetter=letter;return original(letter,done)};window.utterance=null});
  assert.match(await p.locator('#studySound button').first().innerText(),/聽字母音|聽 qu 的音/);
  await p.locator('#studySound button').first().click({force:true});await p.waitForFunction(()=>document.querySelector('#studyStatus').textContent.includes('聽過了'));
  assert.equal(await p.evaluate(()=>window.clipLetter),study[0][0]);assert.equal(await p.evaluate(()=>window.utterance),null);
  await p.getByRole('button',{name:'聽字母名',exact:true}).click({force:true});await p.waitForFunction(()=>document.querySelector('#studyStatus').textContent.includes('聽過了'));assert.equal(await p.evaluate(()=>window.utterance.text),study[0][0].toUpperCase()+'.');
  await p.evaluate(()=>{window.utterance=null;window.failClip=true});
  await p.locator('#studySound button').first().click({force:true});await p.waitForFunction(()=>document.querySelector('#studyStatus').textContent.includes('沒播出來'));assert.equal(await p.evaluate(()=>window.utterance),null);
  await p.evaluate(()=>{window.failClip=false});
  await p.locator('#studyWords button').first().click({force:true});await p.waitForFunction(()=>document.querySelector('#studyStatus').textContent.includes('：'));assert.equal(await p.evaluate(()=>window.utterance.text),alphabet[study[0][0]].words[0][0]);
  await p.locator('#startGame').click({force:true});
  await p.locator('#skip').click({force:true});assert.equal(await p.locator('#score').innerText(),'0');await p.locator('#journey button').first().click({force:true});
  for(let s=0;s<5;s++)for(let q=0;q<4;q++){
   const item=lessons[n].stations[s].items[q],first=p.locator('[data-answer]').first();
   if(item.audio){
    assert.ok(await first.isDisabled());
    if(q===0&&s<=2){
     await p.evaluate(()=>{window.failAudio=true;window.failClip=true});await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('沒播出來'));assert.ok(await first.isDisabled());
     await p.evaluate(()=>{window.failAudio=false;window.failClip=false});
     // A stale completion after skip or after a second playback never enables an unplayed prompt.
     await p.evaluate(()=>{window.holdAudio=true;window.holdClip=true});await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForTimeout(25);
     await p.evaluate(()=>{window.stale=window.utterance;window.staleClip=document.querySelector('#soundFrame').contentWindow.fakeClip});await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});
     await p.evaluate(()=>{window.stale?.onend?.();window.staleClip?.onended?.()});assert.ok(await first.isDisabled());
     await p.evaluate(()=>{window.holdAudio=false;window.holdClip=false});
    }
    await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled);
    if(item.clip){assert.equal(await p.evaluate(()=>window.clipLetter),item.audio)}else assert.equal(await p.evaluate(()=>window.utterance.text),item.audio);
   }else assert.ok(await first.isEnabled());
   const bounds=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#learner .actions').getBoundingClientRect().bottom}));assert.ok(bounds.w<=width&&bounds.b<=844,JSON.stringify({n,width,s,q,bounds}));
   if(width===390&&q===0&&(n===1||n===6||n===8))await p.screenshot({path:'/tmp/letters-'+n+'-'+s+'.png',fullPage:false});
   const right=item.kind==='picture'?p.locator('[data-word="'+item.answer+'"]'):p.getByRole('button',{name:item.answer,exact:true});
   if(q===0){const wrong=item.kind==='picture'?p.locator('[data-word]:not([data-word="'+item.answer+'"])').first():p.getByRole('button',{name:item.choices.find(c=>c!==item.answer),exact:true});await wrong.click({force:true});assert.ok(await p.locator('#next').isDisabled())}
   await right.click({force:true});assert.ok(await p.locator('#next').isEnabled(),JSON.stringify({n,s,q,item}));
   const after=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#learner .actions').getBoundingClientRect().bottom}));assert.ok(after.w<=width&&after.b<=844,JSON.stringify({n,width,s,q,after}));
   await p.locator('#next').click()
  }
  assert.equal(await p.locator('#score').innerText(),'20');assert.ok((await p.locator('#challenge').innerText()).includes('不是老師的過關測驗'));
  await p.reload();assert.equal(await p.locator('#score').innerText(),'20');await p.locator('#startGame').click({force:true});await p.locator('#skip').click({force:true});assert.equal(await p.locator('#score').innerText(),'20');
  await p.locator('#reviewWords').click({force:true});assert.ok(await p.locator('#wordStudy').isVisible());
  assert.deepEqual(errors,[]);console.log('PASS',width,'L'+n,count+' example cards, 20 tasks, name/phoneme/word audio, failure, stale callbacks, cap, reload')
 }
 await browser.close()
 }
 server.close()
})().catch(e=>{console.error(e);server.close();process.exit(1)});
