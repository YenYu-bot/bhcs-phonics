// Copy taught words and practice examples only; the teacher's reserved test
// bank is deliberately excluded from every new learner dataset.
const fs=require('node:fs');
const d=new Function(fs.readFileSync(process.argv[2],'utf8')+';return {LS3,ZH,WIPA,HOMO,SEG3,SPLIT,SYL3,UNL}')();
const beats=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const reserved=new Set(d.UNL.map(x=>x.toLowerCase()));
const curriculum=Object.fromEntries(d.LS3.map(({n,t,fam,sets,trans,sents,transS,sight,review,sorts})=>[n,n>=33?{t,fam,sets,trans,sents,transS,sight,review,sorts}:{t,fam,sight}]));
const ids=new Set(Object.values(curriculum).flatMap(l=>[...l.fam.flatMap(f=>f[1]),...(l.sets||[]).flat(),...(l.trans||[]),...l.sight,...(l.sorts||[]).flatMap(s=>s.cats.flatMap(c=>c[1]))]));
for(const w of ['rain','cake','cat','cats','cups','hens','pigs','books','toys','box','bus','dish','glass','jump','play','land','hop','hope','make','ride','swim','sun','set','bat','hat','ship','chip','sip','cash','catch','thin','tin','sin','wing','sing','sink','bird','burn','barn','born','car','cart','card','road','rode','goat','boat','low','row','book','moon','look','lock','cap','cape','pin','pine','mad','made','tail','tale','sea','see','meet','meat','week','weak','heel','heal','read','use','one','two','too','eye','I','answer','often','busy','women','build','once','eight','laugh','enough','different'])ids.add(w);
const sightIPA={answer:'ˈænsɚ',often:'ˈɔfən',busy:'ˈbɪzi',women:'ˈwɪmɪn',build:'bɪld',once:'wʌns',eight:'eɪt',laugh:'læf',enough:'ɪˈnʌf',different:'ˈdɪfrənt',one:'wʌn',two:'tu',eye:'aɪ',I:'aɪ',box:'bɑks',sun:'sʌn'};
const extraZH={box:'箱子',sun:'太陽',I:'我'};
for(const id of ids)if(reserved.has(id.toLowerCase()))throw Error('Reserved assessment word in student curriculum');
const words=Object.fromEntries([...ids].sort().map(x=>[x,{meaning:d.ZH[x]||extraZH[x]||'',ipa:d.WIPA[x]||sightIPA[x]||'',homo:(d.HOMO[x]||[]).filter(z=>!reserved.has(z.toLowerCase())),segments:d.SEG3[x]||[],split:d.SPLIT[x]||'',beats:beats[x]||'',stress:d.SYL3[x]?.s??null,types:d.SYL3[x]?.t||[]}]));
const serialized=JSON.stringify({curriculum,words});
for(const id of reserved)if(new RegExp('\\b'+id+'\\b','i').test(serialized))throw Error('Reserved assessment word exposed');
console.log(serialized);
