import json,random,re,sys
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gen.py')).read())
from sounds import S as SND
assert not errs, errs
def lw(L): return [clean(w) for f in L['fam'] for w,_,_ in f[1]]
LW={L['n']:lw(L) for L in LS}
def words_upto(n): return [w for L in LS if L['n']<=n for w in LW[L['n']]]
def keys(c): return [x[3] for x in SEGC.get(c,[]) if x[2]!='b']
# ===== 分類 =====
def by_keys(cats):  # cats: [(名稱,set(keys))]
    def f(c):
        ks=set(keys(c));hit=[i for i,(_,s) in enumerate(cats) if ks&s]
        return hit[0] if len(hit)==1 else None
    return f
def first_vowel(c):
    for k in keys(c):
        if k in ('a','e','i','o','u'): return 1
        if re.match(r'^[aeiou]\.',k): return 0
        if k in ('ə',): return None
    return None
SORTDEF={
 'aei':('a_e 還是 i_e？',[('a_e',{'a_e'}),('i_e',{'i_e'})],[17],[]),
 'ue':('u_e 唸 /ju/ 還是 /u/？',[('/ju/ 像 cute',{'u_e:ju'}),('/u/ 像 rule',{'u_e:u'})],[18],[]),
 'cg':('c、g 唸哪一個音？',[('c /k/',{'c'}),('c /s/',{'cs'}),('g /g/',{'g'}),('g /dʒ/',{'gj'})],[19],'cat cup cake cone code cute cot gap gum got game gate gave'.split()),
 'aiay':('ai 還是 ay？',[('ai',{'ai'}),('ay',{'ay'})],[20],[]),
 'eeea':('ee 還是 ea？',[('ee',{'ee'}),('ea',{'ea'})],[21],[]),
 'oo1':('/oʊ/ 的三種拼法',[('oa',{'oa'}),('ow',{'ow'}),('o_e',{'o_e'})],[22],[w for w in LW[18] if 'o_e' in keys(w)]),
 'ii1':('/aɪ/ 的三種拼法',[('igh',{'igh'}),('ie',{'ie'}),('i_e',{'i_e'})],[22],[w for w in LW[17] if 'i_e' in keys(w)]),
 'oc':('開音節還是閉音節？',[('開音節：母音唸字母名',{'a.','e.','i.','o.','u.:ju','u.:u'}),('閉音節：短母音',{'a','e','i','o','u'})],[],'go got he hen me met we wet be bed hi hit no not so'.split()),
 'yy':('y 唸 /aɪ/ 還是 /i/？',[('/aɪ/ 像 my',{'y.ai'}),('/i/ 像 baby',{'y.i'})],[23],[]),
 'chtch':('ch 還是 tch？',[('ch',{'ch'}),('tch',{'tch'})],[27],[]),
 'th':('th 的兩種聲音',[('/θ/ 不震動',{'th'}),('/ð/ 喉嚨震動',{'th2'})],[27],[]),
 'ngnk':('ng 還是 nk？',[('ng',{'ng'}),('nk',{'nk'})],[28],[]),
 'gedge':('ge 還是 dge？',[('ge',{'gj'}),('dge',{'dge'})],[29],[w for w in LW[19] if 'gj' in keys(w)]),
 'aror':('ar 還是 or？',[('ar',{'ar'}),('or',{'or','ore'})],[30],[]),
 'erirur':('/ɝ/ 的三種拼法',[('er',{'er'}),('ir',{'ir'}),('ur',{'ur'})],[30],[]),
 'oooo':('oo 唸長還是短？',[('/u/ 像 moon',{'oo'}),('/ʊ/ 像 book',{'oo2'})],[31],[]),
 'ouow':('ou 還是 ow？',[('ou',{'ou'}),('ow',{'ow2'})],[31],[]),
 'oioy':('oi 還是 oy？',[('oi',{'oi'}),('oy',{'oy'})],[31],[]),
 'auaw':('au 還是 aw？',[('au',{'au'}),('aw',{'aw'})],[31],[]),
}
EXCL={'chtch':{'rich','much','such'}}
def sortdef(sid,n):
    if sid=='vcv':
        items=[w for w in LW[32]+LW[23] if w in SPLIT and SPLIT[w].count('|')==1]
        cats=[['V|CV：母音唸字母名',[]],['VC|V：母音唸短音',[]]]
        for w in items:
            v=first_vowel(w)
            a,b=SPLIT[w].split('|')
            if v==0 and a[-1] not in 'aeiouy': continue
            if v==1 and b[0] not in 'aeiou': continue
            if v is not None and w not in cats[v][1]: cats[v][1].append(w)
        return {'id':sid,'title':'第一個母音唸長還是短？','cats':cats}
    title,cdef,ls,extra=SORTDEF[sid]
    f=by_keys(cdef);cats=[[nm,[]] for nm,_ in cdef]
    for w in [w for l in ls for w in LW[l]]+extra:
        if w in EXCL.get(sid,()): continue
        ensure(w,max(n,LESSON.get(w,0)))
        i=f(w)
        if i is not None and w not in cats[i][1]: cats[i][1].append(w)
    return {'id':sid,'title':title,'cats':cats}
# ===== 聲音卡 =====
SNDLESSON={}
for L in LS:
    for s in L['snd']: SNDLESSON.setdefault(s,L['n'])
SOUNDS={}
for sid,n in SNDLESSON.items():
    d,ip,clips,mouth,note,(mt,mv)=SND[sid]
    pool=LW[n]+[w for w in words_upto(n) if w not in LW[n]]
    if mt=='list': kw=mv
    else:
        kw=[]
        for w in pool:
            if mt=='key' and set(keys(w))&set(mv): kw.append(w)
            elif mt=='pre' and w.startswith(mv) and len(keys(w))>1 and keys(w)[0]==mv[0] and keys(w)[1]==mv[1]: kw.append(w)
            elif mt=='suf' and w.endswith(mv) and keys(w)[-2:]==list(mv): kw.append(w)
            if len(kw)>=8: break
    if len(kw)<3 and mt!='list':
        for w in [w for L in LS for w in LW[L['n']]]:
            if w in kw: continue
            if (mt=='key' and set(keys(w))&set(mv)) or (mt=='pre' and keys(w)[:2]==[mv[0],mv[1]]) or (mt=='suf' and keys(w)[-2:]==list(mv)): kw.append(w)
            if len(kw)>=5: break
    for w in kw: ensure(w,40)
    if len(kw)<3: print('例字太少',sid,kw)
    SOUNDS[sid]={'d':d,'ipa':ip,'clips':clips,'m':mouth,'note':note,'kw':kw[:8],'mt':[mt,mv],'n':n}
# ===== 每堂的活動 =====
def acts(L):
    n=L['n']
    if n==24: return ['sight','flash','cards','match','listen','spell','hearP','sents','dict','transfer','test3']
    if n==38: return ['flash','cards','match','listen','spell','hearP','sents','dict']
    if n==39: return ['flash','cards','syll','match','listen','spell','sents','dict','transfer']
    if n==40: return ['flash','syll','spell','dict','test5']
    a=[]
    if L['snd']: a.append('sounds')
    a+=['cards','blend']
    if L['ladders']: a.append('ladder')
    a+=['write','match','listen','spell']
    if sum(1 for w in LW[n] if w in PIC)>=4: a.append('hearP')
    a.append('flash')
    if L['sorts'] or L['sortx']: a.append('sort')
    if L['syll']: a.append('syll')
    if L['sight']: a.append('sight')
    a+=['sents','dict']
    if L['trans']: a.append('transfer')
    if n==32: a.append('test4')
    return a
OUT=[]
for L in LS:
    n=L['n']
    sorts=[sortdef(s,n) for s in L['sorts']]+[{'id':x['id'],'title':x['title'],'cats':[[nm,[clean(w) for w in ws]] for nm,ws in x['cats']]} for x in L['sortx']]
    for s in sorts:
        for nm,ws in s['cats']:
            if len(ws)<2: print('分類太少',n,s['id'],nm,ws)
            for w in ws: ensure(w,40)
    for w in L['trans']: ensure(w,n)
    sets=[[clean(w) for w in s] for s in L['sets']]
    OUT.append({'n':n,'t':L['t'],'b':L['b'],'fam':[[f[0],[clean(w) for w,_,_ in f[1]]] for f in L['fam']],'sets':sets,
      'ladders':L['ladders'],'sorts':sorts,'syll':L['syll'],'trans':[clean(w) for w in L['trans']],'sents':L['sents'],'transS':L['transS'],
      'review':L['review'],'sight':L['sight'],'snd':L['snd'],'goal':L['goal'],'how':L['how'],'err':L['err'],'acts':acts(L)})
    for w in L['trans']:
        if '|' in w: SPLIT[clean(w)]=w
for w in UNL: SPLIT[clean(w)]=w
for w in UNL+[w for L in LS for w in L['trans']]: ensure(w,40)
SYL={c:syl(c) for c in SEGC if syl(c)}
SEG3={c:[[x[0],ipa(x[1]) if x[1] else '',x[2],x[3]] for x in r] for c,r in SEGC.items()}
HOMO2={}
for c in SEGC:
    for p in prons(c,EXTRA)[:1]:
        HOMO2.setdefault(' '.join(base(q)+('0' if st(q)==0 else '') for q in p),set()).add(c)
HOMO={w:sorted(ws-{w}) for ws in HOMO2.values() if len(ws)>1 for w in ws}
# 整字 IPA（第一個美式發音）
WIPA={}
for c,r in SEGC.items():
    ch=[[]]
    for x in r:
        if x[2]=='b': ch.append([])
        else: ch[-1].append(x)
    parts=[''.join(ipa(x[1]) for x in g if x[1]) for g in ch]
    if len(parts)>1:
        sy=SYL.get(c)
        if sy: parts[sy['s']]='ˈ'+parts[sy['s']]
        WIPA[c]='.'.join(parts) if False else ''.join(parts)
    else: WIPA[c]=parts[0]
ZHx={k:v for k,v in ZH.items() if v}
miss=[c for L in OUT for w in sum([f[1] for f in L['fam']],[]) for c in [w] if c not in ZHx]
assert not miss,miss
nall=len(set(c for L in OUT for f in L['fam'] for c in f[1]))
data=dict(LS3=OUT,ZH=ZHx,PIC=PIC,SPLIT=SPLIT,SEG3=SEG3,SYL3=SYL,HOMO=HOMO,PAT=PAT,SOUNDS=SOUNDS,UNL=[clean(w) for w in UNL],SIGHTN=SIGHTN,LESSON=LESSON,WIPA=WIPA,P2W=sorted(P2['ZH']))
js='\n'.join(f'const {k}={json.dumps(v,ensure_ascii=False,separators=(",",":"))};' for k,v in data.items())
clips=sorted({c for v in SOUNDS.values() for c in v['clips']}|{'u'})
import base64
open(os.path.join(HERE,'data3.js'),'w').write(js+'\n')
print('ok',nall,'字',len(js)//1024,'KB',len(SEG3),'分析',len(HOMO),'同音')
for L in OUT: print(L['n'],len(sum([f[1] for f in L['fam']],[])),L['acts'])
