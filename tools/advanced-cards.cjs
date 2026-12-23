// Copy only the relevant curriculum and pronunciation metadata; never copy sound data.
const fs=require('node:fs');
const d=new Function(fs.readFileSync(process.argv[2],'utf8')+';return {LS3,ZH,PIC,WIPA,HOMO,SEG3,SPLIT}')();
const curriculum=Object.fromEntries(d.LS3.slice(8,16).map(({n,t,fam,sets,trans,sents,transS,sight,review})=>[n,{t,fam,sets,trans,sents,transS,sight,review}]));
const ids=new Set(Object.values(curriculum).flatMap(l=>[...l.fam.flatMap(f=>f[1]),...l.sets.flat(),...l.trans,...l.sight]));
for(const w of ['cat','cap','cake','cage','huge','sun','two','too','four','for','row','low','high','hi','read','tiger','robot','baby','hotel','came','even','go','got','he','hen','boat','coat','pie','tie','sea','see','meet','meat','wail','whale','pin','pine','hat','hate','cut','cute','sun','sit','seat','tin','tin','bat','mat','sip','ship','chip','lip','rip','tap','top','cap','lap','nap','ten','bet','net','had','nail','pin','not','cat','cab','bed','bag','dog','hug','tan','ran','sin','win','wing','get','girl','gum','goat'])ids.add(w);
const sightIPA={could:'kʊd',would:'wʊd',should:'ʃʊd',friend:'frɛnd',people:'ˈpipəl',eye:'aɪ',because:'bɪˈkɔz',again:'əˈgɛn',water:'ˈwɔtɚ',your:'jɔr',two:'tu',four:'fɔr'};
const words=Object.fromEntries([...ids].sort().map(w=>[w,{meaning:d.ZH[w]||'',ipa:d.WIPA[w]||sightIPA[w]||'',homo:d.HOMO[w]||[],segments:d.SEG3[w]||[],split:d.SPLIT[w]||''}]));
console.log(JSON.stringify({curriculum,words}));
