"""يقطّع صفحة ورقة الإجابة لأعمدة (منطقة لكل عمود) ويقرأ البلوكات جوه العمود:
   عنوان القسم، علامة السؤال، حرف الجزء، والأرقام. العلامات (✓/✗) صور مش نص،
   فالسجلات بتطلع بالرقم وبـ«علامة؟» لحد ما حد يقراها من الصورة."""
import re, subprocess, html, sys, json

def page_words(pdf, page):
    out = subprocess.run(['pdftotext','-bbox','-f',str(page),'-l',str(page),pdf,'-'],
                         capture_output=True, text=True, check=True).stdout
    W=[]
    for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', out):
        W.append({'x0':float(m.group(1)),'y0':float(m.group(2)),'x1':float(m.group(3)),
                  'y1':float(m.group(4)),'t':html.unescape(m.group(5))})
    return W

def lines_of(W, tol=5.0):
    W=sorted(W,key=lambda w:(round(w['y0']/tol), w['x0']))
    lines=[]; cur=[]; key=None
    for w in W:
        k=round(w['y0']/tol)
        if key is None or k==key: cur.append(w); key=k
        else: lines.append(cur); cur=[w]; key=k
    if cur: lines.append(cur)
    res=[]
    for ln in lines:
        ln.sort(key=lambda w:w['x0'])
        res.append({'y':min(w['y0'] for w in ln),'x0':min(w['x0'] for w in ln),
                    'x1':max(w['x1'] for w in ln),'words':ln})
    return res

def columns(lines, page_w):
    """أعمدة = مجموعات السطور المتقاربة أفقيًا؛ نفصل عند أكبر الفجوات."""
    spans=sorted(((l['x0'],l['x1']) for l in lines))
    # نغطي الصفحة بشرائح، ونلاقي الفجوات اللي مفيش فيها ولا سطر
    covered=[]
    for a,b in spans:
        if covered and a<=covered[-1][1]+8: covered[-1][1]=max(covered[-1][1],b)
        else: covered.append([a,b])
    if len(covered)<=1: return [(0,page_w)]
    return [(a-2,b+2) for a,b in covered]

def parse_column(lines, c0, c1):
    cl=[l for l in lines if c0<=(l['x0']+l['x1'])/2<c1]
    cl.sort(key=lambda l:l['y'])
    recs=[]; sec=q=part=''
    for l in cl:
        # النص بيتكتب من اليمين: نرتب الكلمات تنازليًا في x
        ws=sorted(l['words'], key=lambda w:-w['x1'])
        t=' '.join(w['t'] for w in ws).strip()
        if not t: continue
        if re.match(r'^(أولا|أولًا|ثانيا|ثانيًا|ثالثا|ثالثًا|رابعا|رابعًا)\s*:', t): sec=t[:24]; continue
        m=re.match(r'^ج\s*ـ?\s*(\d+)$', t)
        if m: q='ج'+m.group(1); part=''; continue
        if t in ('أ','ب','ج','د'): part=t; continue
        # أرقام: «1 ...» أو «( ) 1» أو «1 ( )» — نحتفظ بالرقم والباقي
        m=re.match(r'^(\d{1,2})\b\s*(.*)$', t)
        if m: recs.append({'sec':sec,'q':q,'part':part,'no':m.group(1),'rest':m.group(2)[:40]}); continue
        m=re.match(r'^\(\s*\)\s*(\d{1,2})$', t)
        if m: recs.append({'sec':sec,'q':q,'part':part,'no':m.group(1),'rest':'(علامة)'}); continue
    return recs

if __name__=='__main__':
    pdf=sys.argv[1]; page=int(sys.argv[2])
    W=page_words(pdf,page); L=lines_of(W)
    pw=max(w['x1'] for w in W)
    cols=columns(L,pw)
    print(f"صفحة {page}: {len(cols)} عمود · عرض {pw:.0f}")
    for i,(a,b) in enumerate(cols):
        recs=parse_column(L,a,b)
        print(f"\n--- عمود {i+1} (x {a:.0f}–{b:.0f}) · {len(recs)} سجل ---")
        for r in recs[:14]:
            print(f"   {r['sec'][:14]:14} {r['q']:4} {r['part']:2} #{r['no']:2} {r['rest'][:40]}")
