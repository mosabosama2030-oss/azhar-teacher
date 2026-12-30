"""يقرأ ملحق إجابات الفقه: عمود لكل منطقة، وجوه العمود بلوكات (جN / أ‑ب‑ج)
   والحكم مطبوع بالكلمة: «(خطأ)» أو «(صواب)»."""
import subprocess, re, html, sys, json

def fixword(t):
    """نعكس ترتيب الحروف البصرية، ونسيب الأرقام بترتيبها."""
    if not re.search(r'[\u0621-\u064A]', t): return t
    r = t[::-1]
    return re.sub(r'\d+', lambda m: m.group(0)[::-1], r)

def words(pdf, page):
    out = subprocess.run(['pdftotext','-bbox','-f',str(page),'-l',str(page),pdf,'-'],
                         capture_output=True, text=True, check=True).stdout
    W=[]
    for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', out):
        W.append({'x0':float(m.group(1)),'y0':float(m.group(2)),'x1':float(m.group(3)),
                  'y1':float(m.group(4)),'t':fixword(html.unescape(m.group(5)))})
    return W

def lines(W, tol=6.0):
    W=sorted(W,key=lambda w:(round(w['y0']/tol), w['x0']))
    out=[];cur=[];key=None
    for w in W:
        k=round(w['y0']/tol)
        if key is None or k==key: cur.append(w); key=k
        else: out.append(cur); cur=[w]; key=k
    if cur: out.append(cur)
    res=[]
    for ln in out:
        ln.sort(key=lambda w:w['x0'])
        res.append({'y':min(w['y0'] for w in ln),'x0':min(w['x0'] for w in ln),'x1':max(w['x1'] for w in ln),
                    'text':' '.join(w['t'] for w in ln)})
    return res

ZONE = re.compile(r'منطقة\s+(\S+)')
QMARK = re.compile(r'^ج\s*(\d)$')
VERDICT = re.compile(r'(\d)\s*\((خطأ|صواب)\)')

def parse(pdf, page, split=261.0):
    L = lines(words(pdf, page))
    cols = {}
    for side, cond in (('R', lambda l:(l['x0']+l['x1'])/2 >= split), ('L', lambda l:(l['x0']+l['x1'])/2 < split)):
        cl = sorted([l for l in L if cond(l)], key=lambda l:l['y'])
        zone=''; q=''; part=''; recs=[]
        for l in cl:
            t=' '.join(l['text'].split())
            m=ZONE.search(t)
            if m: zone=m.group(1); continue
            m=QMARK.match(t)
            if m: q='ج'+m.group(1); part=''; continue
            if t in ('أ','ب','ج'): part=t; continue
            for m in VERDICT.finditer(t):
                recs.append({'page':page,'side':side,'zone':zone,'q':q,'part':part,
                             'no':m.group(1),'verdict':m.group(2),'line':t[:80]})
        cols[side]={'zone':zone,'recs':recs}
    return cols

if __name__=='__main__':
    pdf=sys.argv[1]
    for p in [int(x) for x in sys.argv[2].split(',')]:
        for side,c in parse(pdf,p).items():
            print(f"=== ص{p} عمود {side} · منطقة {c['zone'] or '?'} · {len(c['recs'])} حكم ===")
            for r in c['recs']:
                print(f"   {r['zone'][:12]:12} {r['q']:3} {r['part']:2} #{r['no']} = {r['verdict']:5} | {r['line'][:60]}")
