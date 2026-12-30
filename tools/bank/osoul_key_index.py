"""فهرس مفاتيح أصول الدين من ورقة الإجابة: عمود لكل منطقة، وجوّه بلوكات
   (قسم، جN، جزء)، والإجابات مرقّمة — الرقم بيتقرن بالنص اللي على شماله."""
import subprocess, re, html, sys, json
sys.path.insert(0, __file__.rsplit('/',1)[0])
import fiqh_answers as F

ZONES=['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','المنوفية','الغربية','الدقهلية','البحيرة','الفيوم',
       'بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','بورسعيد','دمياط','كفر الشيخ','السويس',
       'الإسماعيلية','شمال سيناء','جنوب سيناء','البحر الأحمر','الوادي الجديد','مطروح','حلوان','أكتوبر','العاشر']
ZONE_RE=re.compile('(' + '|'.join(ZONES) + ')')
SEC_RE=re.compile(r'(أولا|أولًا|ثانيا|ثانيًا|ثالثا|ثالثًا|رابعا|رابعًا)\s*:\s*(\S+)')
Q_RE=re.compile(r'^ج\s*ـ?\s*(\d)$')
NUM=re.compile(r'^\d{1,2}$')

def columns(W,k=2,iters=12):
    cs=sorted((w['x0']+w['x1'])/2 for w in W)
    cents=[cs[int(len(cs)*(i+0.5)/k)] for i in range(k)]
    for _ in range(iters):
        groups=[[] for _ in range(k)]
        for w in W:
            c=(w['x0']+w['x1'])/2
            groups[min(range(k),key=lambda i:abs(c-cents[i]))].append(w)
        cents=[sum((w['x0']+w['x1'])/2 for w in g)/max(1,len(g)) for g in groups]
    return [(groups[i],cents[i]) for i in sorted(range(k),key=lambda i:-cents[i])]

def lines(g,tol=6.0):
    g=sorted(g,key=lambda w:(round(w['y0']/tol), w['x0']))
    out=[];cur=[];key=None
    for w in g:
        k=round(w['y0']/tol)
        if key is None or k==key: cur.append(w);key=k
        else: out.append(cur);cur=[w];key=k
    if cur: out.append(cur)
    for ln in out: ln.sort(key=lambda w:-w['x0'])   # من اليمين للشمال
    # سطر أرقام لوحده: بيتلزق بالسطر اللي فوقه (الورقة بتحط الرقم تحت النص)
    merged=[]
    for ln in out:
        nums_only = all(NUM.match(w['t']) for w in ln)
        if nums_only and merged and not any(NUM.match(w['t']) for w in merged[-1]):
            merged[-1] = merged[-1] + ln
        else:
            merged.append(ln)
    for ln in merged: ln.sort(key=lambda w:-w['x0'])
    return merged

def page_records(pdf,page):
    W=F.words(pdf,page); recs=[]
    for gi,(g,c) in enumerate(columns(W)):
        zone='';sec='';q='';part=''
        for ln in lines(g):
            toks=[w['t'] for w in ln]
            joined=' '.join(toks).strip()
            m=ZONE_RE.search(joined)
            if m and (re.search(r'20\d\d', joined) or len(joined.split())<=6): zone=m.group(1); continue
            msec=re.search(r'(الحديث|الحدیث|السير[ةه]|التفس[يی]ر|التفســير|التوحيد|القرآن|القران|التجويد)\s*:', joined)
            if msec: sec=msec.group(1); continue
            m=Q_RE.match(joined)
            if m: q='ج'+m.group(1); part=''; continue
            if joined in ('أ','ب','ج'): part=joined; continue
            # نمشي على الكلمات من اليمين: كل رقم بيفتح إجابة، والنص اللي بعده لها
            cur_no=None; buf=[]
            for t in toks:
                if NUM.match(t):
                    if cur_no is not None: recs.append({'page':page,'col':gi,'zone':zone,'sec':sec,'q':q,'part':part,'no':cur_no,'answer':' '.join(buf).strip()})
                    cur_no=t; buf=[]
                else:
                    buf.append(t)
            if cur_no is not None:
                recs.append({'page':page,'col':gi,'zone':zone,'sec':sec,'q':q,'part':part,'no':cur_no,'answer':' '.join(buf).strip()})
    return recs

if __name__=='__main__':
    pdf=sys.argv[1]; a,b=int(sys.argv[2]),int(sys.argv[3])
    allr=[]
    for p in range(a,b+1): allr.extend(page_records(pdf,p))
    json.dump(allr, open('/tmp/osoul-key-index.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f"سجلات: {len(allr)} · بنص إجابة: {sum(1 for r in allr if r['answer'])}")
    z=sorted({r['zone'] for r in allr if r['zone']}); print("مناطق:", len(z), z[:10])
    print("بعنوان قسم:", sum(1 for r in allr if r['sec']), "· بعلامة سؤال:", sum(1 for r in allr if r['q']))
