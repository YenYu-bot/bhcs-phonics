const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const allowed=new Set(['index.html','shared/style.css','pilot/review.html','pilot/review.mjs','pilot/review.css','pilot/review-data.mjs','pilot/lesson9.css','pilot/points.mjs']);
const server=http.createServer((req,res)=>{const f=new URL(req.url,'http://localhost').pathname.replace(/^\//,'');if(!allowed.has(f))return res.writeHead(404).end();res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'});res.end(fs.readFileSync(path.join(root,f)))});
(async()=>{
 const {lessons,curriculum,sentenceWords}=await import('../pilot/review-data.mjs');await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 for(const width of [320,390,1280]){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_EXTRA_ARGS||'').split(' ').filter(Boolean)],headless:true});
 const ctx=await browser.newContext({viewport:{width,height:844}});
 await ctx.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-US'}],cancel(){},speak(u){window.utterance=u;setTimeout(()=>{if(window.failAudio){u.onerror?.({error:'synthesis-failed'});return}u.onstart?.();if(!window.holdAudio)setTimeout(()=>u.onend?.(),15)},5)}}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto(base+'index.html');
 const link=n=>p.locator('.lc').filter({has:p.locator('b',{hasText:new RegExp('^'+n+'$')})});
 await p.getByRole('button',{name:/上課投影/}).click();for(let n=14;n<=16;n++)assert.equal(await link(n).getAttribute('href'),'lessons-01-16.html#n='+n);
 await p.getByRole('button',{name:/學生練習/}).click();assert.equal(await link(17).getAttribute('href'),'pilot/long-vowels.html?n=17');
 for(let n=14;n<=16;n++){
  await p.goto(base+'index.html');assert.equal(await link(n).getAttribute('href'),'pilot/review.html?n='+n);await link(n).click();await p.locator('#studyWord').waitFor();
  assert.equal(await p.locator('#teacherOriginal').getAttribute('href'),'../lessons-01-16.html#n='+n);
  assert.equal(await p.locator('#score').innerText(),'0');
  const listed=[];for(const group of await p.locator('#studySets button').all()){await group.click();listed.push(...await p.locator('#studyWords .chip-word').allTextContents())}
  assert.deepEqual(listed.slice().sort(),[...curriculum[n].study.map(x=>x.word),...(n===16?curriculum[n].sents:[])].sort());
  await p.locator('#studySets button').first().click();
  await p.evaluate(()=>window.scrollTo(0,0));const studyBounds=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#startGame').getBoundingClientRect().bottom,n:document.querySelector('#nextStudy').getBoundingClientRect().bottom}));assert.ok(studyBounds.w<=width&&studyBounds.b<=844&&studyBounds.n<=844,JSON.stringify({n,width,studyBounds}));
  if(width===390)await p.screenshot({path:'/tmp/review-study-'+n+'.png',fullPage:false});
  await p.evaluate(()=>window.holdAudio=true);await p.locator('#studySound button').click();await p.waitForTimeout(30);await p.locator('#startGame').click();await p.evaluate(()=>{window.utterance.onend?.();window.holdAudio=false});assert.ok(await p.locator('[data-answer]').first().isDisabled());
  for(let s=0;s<5;s++)for(let q=0;q<4;q++){
    const item=lessons[n].stations[s].items[q];assert.ok(await p.locator('[data-answer]').first().isDisabled());
    if(q===0&&s===0){await p.evaluate(()=>window.failAudio=true);await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('沒播出來'));assert.ok(await p.locator('[data-answer]').first().isDisabled());assert.equal(await p.locator('#score').innerText(),'0');await p.evaluate(()=>window.failAudio=false)}
    if(q===0&&s===4&&n!==16)assert.ok(!(await p.locator('#challenge').innerText()).includes(item.answer));
    await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled);
    assert.equal(await p.evaluate(()=>window.utterance.text),item.audio);
    const bounds=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#learner .actions').getBoundingClientRect().bottom}));assert.ok(bounds.w<=width&&bounds.b<=844,JSON.stringify({n,width,s,q,bounds}));
    if(width===390&&q===0)await p.screenshot({path:'/tmp/review-'+n+'-'+s+'.png',fullPage:false});
    if(item.kind==='choice'){
      if(q===0){const wrong=item.choices.find(c=>c!==item.answer);await p.getByRole('button',{name:wrong,exact:true}).click();assert.ok(await p.locator('#next').isDisabled())}
      await p.getByRole('button',{name:item.answer,exact:true}).click();
    }else if(item.kind==='build'||item.kind==='sentence'){
      const tokens=item.kind==='sentence'?sentenceWords(item.answer):[...item.answer];
      // An incomplete submission never progresses.
      await p.getByRole('button',{name:'確認',exact:true}).click();assert.ok(await p.locator('#next').isDisabled());
      for(const t of tokens){const label=t==='i'&&item.kind==='sentence'?'I':t;await p.locator('.review-bank button:visible').filter({hasText:new RegExp('^'+label+'$')}).first().click()}
      await p.getByRole('button',{name:'確認',exact:true}).click();
    }else{await p.locator('.spell input').fill(item.answer);await p.getByRole('button',{name:'核對',exact:true}).click()}
    assert.ok(await p.locator('#next').isEnabled(),JSON.stringify({n,s,q,item}));const after=await p.evaluate(()=>({w:document.documentElement.scrollWidth,b:document.querySelector('#learner .actions').getBoundingClientRect().bottom}));assert.ok(after.w<=width&&after.b<=844,JSON.stringify({n,width,s,q,after}));await p.locator('#next').click()
  }
  assert.equal(await p.locator('#score').innerText(),'20');assert.ok((await p.locator('#challenge').innerText()).includes('不是老師的過關測驗'));
  await p.reload();assert.equal(await p.locator('#score').innerText(),'20');await p.locator('#startGame').click();await p.locator('#skip').click();assert.equal(await p.locator('#score').innerText(),'20');
  await p.locator('#reviewWords').click();assert.ok(await p.locator('#wordStudy').isVisible());
  assert.deepEqual(err,[]);console.log('PASS',width,'L'+n,'study, 20 tasks, failure and stale audio, cap, reload')
 }
 await browser.close()
 }
 server.close()
})().catch(e=>{console.error(e);server.close();process.exit(1)})
