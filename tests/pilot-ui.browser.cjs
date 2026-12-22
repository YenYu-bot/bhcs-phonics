// Optional Chromium acceptance: install playwright-core; set CHROME_PATH to its Chromium executable. Synthetic speech and demo only.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../pilot');
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const f=path.basename(u.pathname);if(!['lesson9.html','lesson9.css','lesson9.mjs','points.mjs','cloud.mjs'].includes(f)){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8'});res.end(fs.readFileSync(path.join(root,f)))});
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port+'/';const launch=()=>chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage',...(process.env.CHROME_EXTRA_ARGS||'').split(' ').filter(Boolean)],headless:true});
for(const width of [320,390,1280]){
 const browser=await launch();const ctx=await browser.newContext({viewport:{width,height:844}});
 await ctx.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-US'}],cancel(){},speak(u){window.lastSpoken=u;setTimeout(()=>{if(window.audioFail){u.onerror?.({error:'synthesis-failed'});return}u.onstart?.();if(!window.holdAudio)setTimeout(()=>u.onend?.(),20)},15)}}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.goto(base+'pilot/lesson9.html');
 const metrics=await p.evaluate(()=>({stage:Math.round(document.querySelector('#challenge').getBoundingClientRect().top),actions:Math.round(document.querySelector('.actions').getBoundingClientRect().bottom),width:document.documentElement.scrollWidth}));console.log(width,'stage',metrics);assert.ok(metrics.stage<380);assert.ok(metrics.actions<=844);assert.ok(metrics.width<=width);
 assert.equal(await p.locator('.mission').count(),5);assert.ok(await p.locator('[data-answer]').first().isDisabled());
 await p.evaluate(()=>window.holdAudio=true);await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForTimeout(40);await p.locator('.mission').nth(1).click();await p.evaluate(()=>{window.lastSpoken.onend?.();window.holdAudio=false});assert.ok(await p.locator('[data-answer]').first().isDisabled());await p.locator('.mission').nth(0).click();
 await p.evaluate(()=>window.audioFail=true);await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForTimeout(100);assert.ok(await p.locator('[data-answer]').first().isDisabled());await p.locator('#skip').click();assert.equal(await p.locator('#score').innerText(),'0');await p.evaluate(()=>window.audioFail=false);await p.locator('.mission').nth(0).click();assert.equal(await p.locator('#questionCount').innerText(),'1 / 4 題');
 const qs=[['cat','fan','map','bag'],['hat','man','dad','ham'],['hat','fan','cap','tag'],['cat','man','map','bag'],['cab','lad','sap','nag']];
 for(let step=0;step<5;step++)for(let i=0;i<4;i++){const w=qs[step][i];
   if(step!==2){await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled)}
   if(step===1){for(const l of w)await p.locator('.tiles button:visible').filter({hasText:new RegExp('^'+l+'$')}).first().click()}
   else if(step===3){await p.locator('.spell input').fill(w);await p.getByRole('button',{name:'核對',exact:true}).click()}
   else{
     const button=p.locator('.answers button').filter({hasText:new RegExp('^'+w+'$')});
     if(step===0&&i===0){await p.locator('.answers button').filter({hasText:/^hat$/}).click();assert.ok(await p.locator('#guide').evaluate(e=>e.classList.contains('retry')));assert.equal(await p.locator('#score').innerText(),'0')}
     await button.click();
   }
   assert.ok(await p.locator('#guide').evaluate(e=>e.classList.contains('success')));
   assert.equal(await p.locator('#next').isDisabled(),false);

   await p.locator('#next').click();
   if(i===3)assert.equal(await p.locator('#score').innerText(),String((step+1)*4));
 }
 assert.equal(await p.locator('.summary-badges .collected').count(),5);
 await p.getByRole('button',{name:'再練一次'}).click();await p.getByRole('button',{name:'播放題目',exact:true}).click();await p.waitForFunction(()=>!document.querySelector('[data-answer]').disabled);await p.locator('.answers button').filter({hasText:/^cat$/}).click();assert.equal(await p.locator('#score').innerText(),'20');
 await p.locator('#teacher').click();assert.ok(await p.locator('#intro').isHidden());assert.equal(await p.locator('#teachNav button').count(),6);await p.locator('#teachNav button').nth(2).click();assert.ok((await p.locator('#slide .word').innerText()).includes('man'));await p.locator('#student').click();await p.reload();assert.equal(await p.locator('#score').innerText(),'20');assert.deepEqual(err,[]);console.log(width,'PASS: audio guard + skipped question no points, mission navigation, 20 cap, teacher view, reload');await browser.close()
}
server.close()
})().catch(e=>{console.error(e);server.close();process.exit(1)})
