"""ملحق إجابات الفقه: عمود لكل منطقة، والحكم كلمة مطبوعة. يرجّع لكل عمود
   سطور الأحكام مع علامة السؤال وحرف الجزء اللي قبلها."""
import sys, re
sys.path.insert(0, __file__.rsplit('/',1)[0])
import fiqh_answers as F

def columns(W, k=2, iters=12):
    cs=sorted((w['x0']+w['x1'])/2 for w in W)
    cents=[cs[int(len(cs)*(i+0.5)/k)] for i in range(k)]
    for _ in range(iters):
        groups=[[] for _ in range(k)]
        for w in W:
            c=(w['x0']+w['x1'])/2
            groups[min(range(k),key=lambda i:abs(c-cents[i]))].append(w)
        cents=[sum((w['x0']+w['x1'])/2 for w in g)/max(1,len(g)) for g in groups]
    return [(groups[i],cents[i]) for i in sorted(range(k), key=lambda i:-cents[i])]

def lines(g, tol=6.0):
    g=sorted(g,key=lambda w:(round(w['y0']/tol), w['x0']))
    out=[];cur=[];key=None
    for w in g:
        k=round(w['y0']/tol)
        if key is None or k==key: cur.append(w); key=k
        else: out.append(cur); cur=[w]; key=k
    if cur: out.append(cur)
    res=[]
    for ln in out:
        ln.sort(key=lambda w:w['x0'], reverse=True)
        res.append(' '.join(w['t'] for w in ln))
    return res

def blocks(pdf, page):
    W=F.words(pdf,page)
    out=[]
    for gi,(g,c) in enumerate(columns(W)):
        L=lines(g)
        zone=''
        for t in L:
            m=re.search(r'منطقة\s+(\S+)', t)
            if m: zone=m.group(1).replace('اإلسكندرية','الإسكندرية').replace('اإلسماعيلية','الإسماعيلية'); break
        q=''; part=''; cur=[]
        for t in L:
            m=re.match(r'^ج\s*(\d)$', t.strip())
            if m:
                if cur: out.append({'page':page,'zone':zone,'q':q,'part':part,'lines':cur})
                q='ج'+m.group(1); part=''; cur=[]; continue
            if t.strip() in ('أ','ب','ج'): part=t.strip(); continue
            if re.search(r'خطأ|صواب|\(\s*\d+\s*\)|^\d', t): cur.append(t)
        if cur: out.append({'page':page,'zone':zone,'q':q,'part':part,'lines':cur})
    return out

if __name__=='__main__':
    pdf=sys.argv[1]
    for p in [int(x) for x in sys.argv[2].split(',')]:
        for b in blocks(pdf,p):
            if not b['lines']: continue
            print(f"\n[ص{b['page']} · {b['zone'] or '?'} · {b['q'] or '?'}/{b['part'] or '-'}]")
            for t in b['lines'][:8]: print("    ", t[:110])
