// Each objective is worth exactly four points once per enrollment and lesson.
export const OBJECTIVES = Object.freeze(['listen','blend','swap','spell','check']);
export const CAP = 20;
export const lessonKey = n => {
  if(!Number.isInteger(n)||n<1||n>40)throw Error('無效堂次');
  return 'L'+String(n).padStart(2,'0');
};
export function normalizeLessons(raw){
  if(raw==null)return {};
  if(typeof raw!=='object'||Array.isArray(raw))throw Error('積分紀錄格式錯誤');
  const out={};
  for(const [key,claims] of Object.entries(raw)){
    if(!/^L(0[1-9]|[1-3][0-9]|40)$/.test(key)||!Array.isArray(claims)||!claims.length||
       claims.length>5||new Set(claims).size!==claims.length||claims.some(x=>!OBJECTIVES.includes(x)))
      throw Error('積分紀錄格式錯誤');
    out[key]=OBJECTIVES.filter(x=>claims.includes(x));
  }
  return out;
}
export function mergeClaims(raw,n,claims){
  const lessons=normalizeLessons(raw), key=lessonKey(n);
  if(!Array.isArray(claims)||claims.some(x=>!OBJECTIVES.includes(x)))throw Error('無效學習項目');
  const old=lessons[key]||[], next=OBJECTIVES.filter(x=>old.includes(x)||claims.includes(x));
  if(!next.length||next.length===old.length)return {lessons,added:0};
  return {lessons:{...lessons,[key]:next},added:4*(next.length-old.length)};
}
export const lessonPoints=(raw,n)=>4*(normalizeLessons(raw)[lessonKey(n)]||[]).length;
export const totalPoints=raw=>Object.values(normalizeLessons(raw)).reduce((s,a)=>s+a.length*4,0);
export function identityFor(accountId,uid,mapping,acct){
  if(!/^bhcs\d{4,5}$/.test(accountId)||mapping?.accountId!==accountId||mapping?.role!=='student'||
    acct?.role!=='student'||acct.uid!==uid||acct.mustChangePassword===true||
    !Number.isSafeInteger(acct.createdAt)||acct.createdAt<=0) throw Error('帳號尚未完成驗證，請先到 VocabMaster 確認帳號及密碼。');
  return Object.freeze({accountId,uid,epoch:String(acct.createdAt),name:String(acct.name||accountId)});
}
// The normal webpage submits once at the end of a selected lesson; Firestore validates its shape and limits.
export function makePointsService({read,transaction,current}){
  const same=(a,b)=>a&&b&&a.uid===b.uid&&a.accountId===b.accountId&&a.epoch===b.epoch;
  return {
    async load(owner){const data=await read(owner);if(!same(owner,current()))throw Error('帳號已切換');return normalizeLessons(data?.lessons)},
    async save(owner,n,claims){
      if(!same(owner,current()))throw Error('帳號已切換');
      const out=await transaction(owner,raw=>{
        if(!same(owner,current()))throw Error('帳號已切換');
        return mergeClaims(raw,n,claims);
      },lessonKey(n));
      if(!same(owner,current()))throw Error('帳號已切換');
      return out;
    }
  };
}
