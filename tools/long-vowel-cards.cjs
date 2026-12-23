// Build a small read-only copy of the curriculum, without the teacher engine or audio data.
const fs=require('node:fs');
const d=new Function(fs.readFileSync(process.argv[2],'utf8')+';return {LS3,ZH,PIC,WIPA,HOMO,SEG3,SPLIT}')();
const curriculum=Object.fromEntries(d.LS3.slice(0,8).map(({n,t,fam,sets,trans,sents,transS,sight,review})=>[n,{t,fam,sets,trans,sents,transS,sight,review}]));
const ids=new Set(Object.values(curriculum).flatMap(l=>[...l.fam.flatMap(f=>f[1]),...l.sets.flat(),...l.trans,...l.sight]));
for(const w of ['cat','cake','get','girl','gum','gate','high','hi','be','bee','road','rode','made','maid','tail','tale','mail','male','sail','sale','pail','pale','main','mane','give','go','got','he','hen','me','met','we','wet','no','not','pig','cap','cup','bed','bug','fit','fight','sit','sight','lit','light','pin','pine','hot','hope','cut','cute','tub','tube','cub','cube'])ids.add(w);
const sightIPA={one:'wʌn',two:'tu',come:'kʌm',some:'sʌm',what:'wʌt',where:'wɛr',there:'ðɛr',they:'ðeɪ',who:'hu',do:'du',give:'gɪv'};
const words=Object.fromEntries([...ids].sort().map(w=>[w,{meaning:d.ZH[w]||(w==='give'?'給':''),ipa:d.WIPA[w]||sightIPA[w]||'',homo:d.HOMO[w]||[],segments:d.SEG3[w]||[],split:d.SPLIT[w]||''}]));
console.log(JSON.stringify({curriculum,words}));
