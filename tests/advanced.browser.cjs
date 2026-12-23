// Chromium acceptance: synthetic speech lifecycle, no Firebase or real learner data.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const allowed=new Set(['index.html','shared/style.css','pilot/advanced.html','pilot/advanced.mjs','pilot/long-vowels.css','pilot/advanced.css','pilot/advanced-data.mjs','pilot/advanced-cards.mjs','pilot/lesson9.css','pilot/review.css','pilot/points.mjs']);
const server=http.createServer((req,res)=>{const f=new URL(req.url,'http://localhost').pathname.replace(/^\//,'');if(!allowed.has(f))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'});res.end(fs.readFileSync(path.join(root,f)))});
(async()=>{
 const {lessons,studyGroups,audioWord,sentenceWords}=await import('../pilot/advanced-data.mjs');
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 for(const width of (process.env.WIDTHS||'320,390,1280').split(',').map(Number)){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_EXTRA_ARGS||'').split(' ').filter(Boolean)],headless:true});
 const ctx=await browser.newContext({viewport:{width,height:844}});
 await ctx.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-US'}],cancel(){},speak(u){window.utterance=u;setTimeout(()=>{if(window.failAudio){u.onerror?.({error:'synthesis-failed'});return}u.onstart?.();if(!window.holdAudio)setTimeout(()=>u.onend?.(),10)},5)}}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'index.html');
 const link=n=>p.locator('.lc').filter({has:p.locator('b',{hasText:new RegExp('^'+n+'$')})});
 await p.getByRole('button',{name:/上課投影/}).click({force:true});for(let n=25;n<=32;n++)assert.equal(await link(n).getAttribute('href'),'lessons-17-40.html#n='+n);
 await p.getByRole('button',{name:/學生練習/}).click({force:true});for(let n=25;n<=32;n++)assert.equal(await link(n).getAttribute('href'),'pilot/advanced.html?n='+n);
 assert.equal(await link(24).getAttribute('href'),'pilot/long-vowels.html?n=24');assert.equal(await link(33).getAttribute('href'),'pilot/final-review.html?n=33');
 for(const n of (process.env.LESSONS||'25,26,27,28,29,30,31,32').split(',').map(Number)){
  await p.goto(base+'index.html');await p.evaluate(()=>{localStorage.setItem('bhp-passlog','[]');localStorage.setItem('bhp35-n','28')});await link(n).click({force:true});await p.locator('#studyWord').waitFor();
  assert.equal(await p.locator('#teacherOriginal').getAttribute('href'),'../lessons-17-40.html#n='+n);assert.equal(await p.locator('#score').innerText(),'0');
  const groups=studyGroups(n);assert.equal(await p.locator('#studyGroupSelect option').count(),groups.length);
  let count=0;
  for(let g=0;g<groups.length;g++){await p.locator('#studyGroupSelect').selectOption(String(g));assert.deepEqual(await p.locator('#studyWords .chip-word').allTextContents(),groups[g].items.map(x=>x.word));count+=groups[g].items.length}
  await p.locator('#studyGroupSelect').selectOption('0');await p.evaluate(()=>window.scrollTo(0,0));
  const bounds=()=>p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#learner .actions').getBoundingClientRect().bottom}));
  const sb=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#startGame').getBoundingClientRect().bottom,n:document.querySelector('#nextStudy').getBoundingClientRect().bottom}));assert.ok(sb.w<=width&&sb.b<=844&&sb.n<=844,JSON.stringify({n,width,sb}));
  if(width===390)await p.screenshot({path:'/tmp/advanced-study-'+n+'.png'});
  await p.locator('#studySound button').click({force:true});await p.waitForFunction(()=>document.querySelector('#studyStatus').textContent.includes('聽過了'));assert.equal(await p.evaluate(()=>window.utterance.text),audioWord(groups[0].items[0].word));
  if(n===31){const g=groups.findIndex(x=>x.items.some(w=>w.word==='row'));await p.locator('#studyGroupSelect').selectOption(String(g));await p.locator('#studyWords .study-chip').filter({has:p.getByText('row',{exact:true})}).click({force:true});await p.locator('#studySound button').click({force:true});await p.waitForFunction(()=>document.querySelector('#studyStatus').textContent.includes('聽過了'));assert.equal(await p.evaluate(()=>window.utterance.text),'Mike can row the boat.')}
  if(n===32){const g=groups.findIndex(x=>x.items.some(w=>w.word==='lemon'));await p.locator('#studyGroupSelect').selectOption(String(g));await p.locator('#studyWords .study-chip').filter({has:p.getByText('lemon',{exact:true})}).click({force:true});assert.ok((await p.locator('#studyTip').innerText()).includes('lem · on'));assert.ok((await p.locator('#studyTip').innerText()).includes('/ə/'));assert.ok((await p.locator('#studyTip').innerText()).includes('不是口語拍音節'))}
  await p.locator('#studyGroupSelect').selectOption('0');
  await p.evaluate(()=>window.holdAudio=true);await p.locator('#studySound button').click({force:true});await p.waitForTimeout(15);await p.locator('#startGame').click({force:true});await p.evaluate(()=>{window.utterance?.onend?.();window.holdAudio=false});assert.ok(await p.locator('[data-answer]').first().isDisabled());
  await p.locator('#skip').click({force:true});assert.equal(await p.locator('#score').innerText(),'0');await p.locator('#journey button').first().click({force:true});
  for(let s=0;s<5;s++)for(let q=0;q<4;q++){
   const item=lessons[n].stations[s].items[q],first=p.locator('[data-answer]').first();
   if(item.cue)assert.equal(await p.locator('.meaning-cue').innerText(),'意思：'+item.cue);
   if(item.audio){
    assert.ok(await first.isDisabled());
    if(q===0&&s===0){
     await p.evaluate(()=>window.failAudio=true);await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('沒播出來'));assert.ok(await first.isDisabled());assert.equal(await p.locator('#score').innerText(),'0');
     await p.evaluate(()=>{window.failAudio=false;window.holdAudio=true});await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForTimeout(20);await p.evaluate(()=>window.stale=window.utterance);await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.evaluate(()=>window.stale.onend?.());assert.ok(await first.isDisabled());await p.evaluate(()=>window.holdAudio=false)
    }
    await p.getByRole('button',{name:'播放題目',exact:true}).click({force:true});await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled);assert.equal(await p.evaluate(()=>window.utterance.text),item.audio);
   }else{assert.ok(await first.isEnabled());assert.equal(await p.getByRole('button',{name:'播放題目',exact:true}).count(),0)}
   const before=await bounds();assert.ok(before.w<=width&&before.b<=844,JSON.stringify({n,width,s,q,before}));
   if(width===390&&q===0)await p.screenshot({path:'/tmp/advanced-'+n+'-'+s+'.png'});
   if(item.kind==='choice'){
    if(q===0){const wrong=p.getByRole('button',{name:item.choices.find(x=>x!==item.answer),exact:true});await wrong.click({force:true});assert.ok(await p.locator('#next').isDisabled())}
    const right=p.getByRole('button',{name:item.answer,exact:true});if(q===0){await right.focus();await p.keyboard.press('Enter')}else await right.click({force:true})
   }else if(item.kind==='chunk'){
    await p.getByRole('button',{name:'確認拼字',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled());
    if(q===0){await p.locator('.chunk-bank [data-chunk]').filter({hasText:item.choices.find(x=>x!==item.correct)||'不加 e'}).first().click({force:true});await p.getByRole('button',{name:'確認拼字',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled())}
    await p.locator('.chunk-bank [data-chunk="'+item.correct+'"]').click({force:true});await p.getByRole('button',{name:'確認拼字',exact:true}).click({force:true})
   }else if(item.kind==='split'){
    await p.getByRole('button',{name:'確認分塊',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled());
    if(q===0){await p.locator('.split-seam:not([data-cut="'+item.correctCut+'"])').first().click({force:true});await p.getByRole('button',{name:'確認分塊',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled())}
    await p.locator('.split-seam[data-cut="'+item.correctCut+'"]').click({force:true});
    assert.equal(await p.locator('.split-preview').textContent(),item.answer.replace('|','｜'));
    await p.getByRole('button',{name:'確認分塊',exact:true}).click({force:true})
   }else{
    await p.getByRole('button',{name:'確認',exact:true}).click({force:true});assert.ok(await p.locator('#next').isDisabled());
    for(const t of item.kind==='sentence'?sentenceWords(item.answer):[...item.answer]){const label=t==='i'&&item.kind==='sentence'?'I':t;await p.locator('.review-bank button:visible').filter({hasText:new RegExp('^'+label+'$')}).first().click({force:true})}
    await p.getByRole('button',{name:'確認',exact:true}).click({force:true})
   }
   assert.ok(await p.locator('#next').isEnabled(),JSON.stringify({n,s,q,item}));const after=await bounds();assert.ok(after.w<=width&&after.b<=844,JSON.stringify({n,width,s,q,after}));await p.locator('#next').click({force:true});
  }
  assert.equal(await p.locator('#score').innerText(),'20');assert.ok((await p.locator('#challenge').innerText()).includes('不是老師的過關測驗'));
  await p.reload();assert.equal(await p.locator('#score').innerText(),'20');await p.locator('#startGame').click({force:true});await p.locator('#skip').click({force:true});assert.equal(await p.locator('#score').innerText(),'20');await p.locator('#reviewWords').click({force:true});assert.ok(await p.locator('#wordStudy').isVisible());
  assert.deepEqual(await p.evaluate(()=>['bhp-passlog','bhp35-n'].map(k=>localStorage.getItem(k))),['[]','28']);assert.deepEqual(errors,[]);console.log('PASS',width,'L'+n,count+' study items; 20 tasks; audio, retries, chunk, cap, reload')
 }
 await browser.close()
 }
 server.close()
})().catch(e=>{console.error(e);server.close();process.exit(1)});
