import sys,json,re;import cmudict
C=cmudict.dict();D=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'d.json')))
B1W,ZH,PIC,LS=D['B1W'],D['ZH'],D['PIC'],D['LS']
V={'a':'AE','e':'EH','i':'IH','o':'AA','u':'AH'}
def pr(w):return C.get(w.lower().replace('-',''),C.get(w.lower(),[]))
prob=[]
# block1 initial sounds
INIT={'a':'AE','b':'B','c':'K','d':'D','e':'EH','f':'F','g':'G','h':'HH','i':'IH','j':'JH','k':'K','l':'L','m':'M','n':'N','o':'AA','p':'P','q':'K','r':'R','s':'S','t':'T','u':'AH','v':'V','w':'W','y':'Y','z':'Z'}
b1=set()
for l,ws in B1W.items():
  for w,p,z in ws:
    b1.add(w);ps=pr(w)
    if not ps: prob.append(('nocmu',w));continue
    if l=='x':
      if not any('K S' in ' '.join(x) for x in ps):prob.append(('x',w,ps))
      continue
    if not any(re.sub(r'\d','',x[0])==INIT[l] for x in ps):prob.append(('init',l,w,ps[0]))
    if l=='q' and not any(x[1]=='W' for x in ps):prob.append(('qw',w))
print('b1 words',len(b1))
taught=[]
def teach(L):return [w for f in L.get('fam',[]) for w in f[1]]
allT=set()
for L in LS[8:15]: allT|=set(teach(L))
allT|=set(w for s in LS[13].get('sets',[]) for w in s)
trans=set(w for L in LS for w in L.get('trans',[]))
test=set(D['POOL_TEST'])
print('block2 taught',len(allT),'trans',len(trans))
for w in allT|trans|test:
  ps=pr(w)
  if not ps: prob.append(('nocmu2',w));continue
  vs=[re.sub(r'\d','',p) for p in ps[0] if p[-1].isdigit()]
  v=[c for c in w.lower() if c in 'aeiou']
  if len(v)==1 and len(vs)==1:
    if not any(V[v[0]]==[re.sub(r'\d','',p) for p in x if p[-1].isdigit()][0] for x in ps): prob.append(('vow',w,ps))
for w in allT:
  if w not in ZH: prob.append(('nozh',w))
print('overlap trans/test',trans&test,'trans/taught',trans&allT,'test/taught',test&allT,'trans/b1',trans&b1,'test/b1',test&b1)
# ladders single change, contain no trans/test, words known by that lesson
known=set();
for L in LS[8:16]:
  known|=set(teach(L));known|=set(w for s in L.get('sets',[]) for w in s)
  for lad in L.get('ladders',[]):
    for a,b in zip(lad,lad[1:]):
      if len(a)!=len(b) or sum(x!=y for x,y in zip(a,b))!=1: prob.append(('lad',L['n'],a,b))
    bad=[w for w in lad if w in trans or w in test]
    if bad:prob.append(('ladleak',L['n'],bad))
    unk=[w for w in lad if w not in known]
    if unk:print('ladder extra words L',L['n'],unk)
  # sentence words
  sw=set(re.findall(r"[A-Za-z']+",' '.join(L.get('sents',[]))))
  unk=[w for w in sw if w.lower() not in known and w not in D['SIGHT'] and w.lower() not in D['SIGHT'] and not w[0].isupper()]
  names=[w for w in sw if w[0].isupper() and w not in ('The','A','I','Are','You','Pass','Sit','Get','Hop','Gum','Six','Ten','Mom','Dad')]
  print('L',L['n'],'sent unknown',unk,'names',names)
  tleak=[w for w in sw if w.lower() in trans or w.lower() in test]
  if tleak:prob.append(('sentleak',L['n'],tleak))
for p in prob:print(p)
