import {identityFor,makePointsService} from './points.mjs';
// Release switch: deliberately false until rules, account deletion, and teacher-side integration are verified.
export const CLOUD_ENABLED=false;
const config={apiKey:"AIzaSyA4l5zcyEVzbLfpeCbDvDjQsw2Rfkfizao",authDomain:"bhcs-system.firebaseapp.com",projectId:"bhcs-system",storageBucket:"bhcs-system.firebasestorage.app",messagingSenderId:"920353312937",appId:"1:920353312937:web:7517cabddd3aacd83659b8"};
export async function connectCloud(){
  if(!CLOUD_ENABLED)throw Error('雲端積分尚未開放。');
  const [appSdk,authSdk,fs]=await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js')
  ]);
  // Separate named app: signing a student in here cannot replace a teacher session in VocabMaster.
  const app=appSdk.getApps().find(x=>x.name==='phonics-student')||appSdk.initializeApp(config,'phonics-student');
  const auth=authSdk.getAuth(app),db=fs.getFirestore(app);
  await authSdk.setPersistence(auth,authSdk.browserSessionPersistence);
  let owner=null,generation=0;
  const current=()=>auth.currentUser?.uid===owner?.uid?owner:null;
  const ref=x=>fs.doc(db,'vm_phonics_points',x.accountId,'enrollments',x.epoch);
  const points=makePointsService({
    current,read:async x=>(await fs.getDocFromServer(ref(x))).data(),
    transaction:(x,update,key)=>fs.runTransaction(db,async tx=>{
      const snap=await tx.get(ref(x));const result=update(snap.data()?.lessons);
      if(result.added)tx.set(ref(x),{lessons:result.lessons,lastLesson:key,updatedAt:fs.serverTimestamp()});
      return result;
    })
  });
  async function login(rawId,password){
    const id=String(rawId).trim().toLowerCase();
    if(!/^bhcs\d{4,5}$/.test(id))throw Error('請輸入有效的 VocabMaster 學號');
    owner=null;const g=++generation;
    const mapping=await fs.getDocFromServer(fs.doc(db,'logins',id));
    const email=mapping.data()?.authEmail;
    if(typeof email!=='string'||!email.endsWith('@stu.bhcs.local'))throw Error('帳號或密碼錯誤');
    if(g!==generation)throw Error('登入已取消');
    const cred=await authSdk.signInWithEmailAndPassword(auth,email,password);
    if(g!==generation||auth.currentUser?.uid!==cred.user.uid)throw Error('帳號已切換');
    const [uidDoc,accountDoc]=await Promise.all([
      fs.getDocFromServer(fs.doc(db,'vm_uids',cred.user.uid)),
      fs.getDocFromServer(fs.doc(db,'vm_accounts',id))
    ]);
    if(g!==generation||auth.currentUser?.uid!==cred.user.uid)throw Error('帳號已切換');
    try{owner=identityFor(id,cred.user.uid,uidDoc.data(),accountDoc.data())}
    catch(e){await authSdk.signOut(auth);throw e}
    return owner;
  }
  async function logout(){generation++;owner=null;await authSdk.signOut(auth)}
  return {login,logout,points,current};
}
