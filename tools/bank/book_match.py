"""مطابق الكتاب: بيدوّر على الجملة اللي بتنص الحكم في كتاب المادة.
   النتيجة مش حكم — النتيجة ٣ جمل مرشحة بالصفحة، وقارئ بيأكد واحدة منهم.
   التشغيل: python3 tools/bank/book_match.py --book book.json --rows rows.csv [--k 3]"""
import json, sys, math, argparse, csv, re
sys.path.insert(0, '/tmp')
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import normalize_ar as N

STOP = set(N.norm(w) for w in '''في من على عن الى إلى مع ما لا هو هي الذي التي هذا هذه ذلك ثم قد كان كل بعض غير عند بين ان أنه أنها وهو وهي به له منها منه عليها عليه اليها فيها فيه أي اي مما فيما لما أو ثم بل لكن كما حتى إذا اذا أن إن قال قلت'''.split())
TAGS = set(N.norm(w) for w in ['شرعًا','شرعا','لغة','اصطلاحًا','اصطلاحا'])
NUMS = {'واحد':1,'احد':1,'اثنان':2,'اثنين':2,'ثلاثة':3,'ثلاث':3,'ثلاثه':3,'اربعة':4,'اربع':4,'اربعه':4,'خمسة':5,'خمس':5,'خمسه':5,'ستة':6,'ست':6,'سته':6,'سبعة':7,'سبع':7,'سبعه':7,'ثمانية':8,'ثمان':8,'ثمانيه':8,'تسعة':9,'تسع':9,'تسعه':9,'عشرة':10,'عشر':10,'عشره':10,'عشرون':20,'عشرين':20,'ثلاثون':30,'ثلاثين':30,'اربعون':40,'اربعين':40,'خمسون':50,'خمسين':50,'ستون':60,'ستين':60,'سبعون':70,'سبعين':70,'ثمانون':80,'ثمانين':80,'تسعون':90,'تسعين':90,'مائة':100,'مائه':100,'مئة':100}

def nn(w):
    w = w.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789'))
    return str(NUMS.get(w, w))

def toks(t):
    return [nn(w) for w in N.norm(t).split(' ') if len(w) > 1 and w not in STOP and w not in TAGS]

def grams(t, n=4):
    t = N.norm(t).replace(' ', '')
    return {t[i:i+n] for i in range(max(0, len(t)-n+1))}

FOOTNOTE_W = set(N.norm(w) for w in ['رواه', 'أخرجه', 'اخرجه', 'البخاري', 'مسلم', 'الترمذي', 'الترمذى', 'النسائي', 'النسائى', 'داود', 'ماجه', 'سورة', 'سوره'])
FOOTNOTE_MARK = re.compile(r'^\(?[٠-٩0-9]{1,2}\)?\s')

def is_footnote(text):
    t = N.norm(text)
    ws = set(t.split(' '))
    if ws & FOOTNOTE_W: return True
    if len(t) < 90 and FOOTNOTE_MARK.match(text.strip()): return True
    return False

RULING_W = set(N.norm(w) for w in 'واجب واجبة فرض مستحب مستحبة مندوب سنة مكروه مكروهة حرام محرم جائز باطل فاسد صحيح شرط ركن سبب مانع يجب تجب يحرم تحرم يصح يبطل حد عقوبة دية كفارة'.split())
NEG_W = set(N.norm(w) for w in ['لا', 'ليس', 'غير', 'دون', 'بخلاف', 'لم', 'ما', 'لن'])

def negation_near_ruling(text):
    """مش حكم على المعنى: علامة بتلفت نظر القارئ لجملة فيها نفي جنب لفظ حكم."""
    ws = N.norm(text).split(' ')
    for i, w in enumerate(ws):
        if w in RULING_W:
            for j in range(max(0, i - 3), min(len(ws), i + 2)):
                if j != i and ws[j] in NEG_W:
                    return True, ws[j] + ' … ' + w
    return False, ''

# نماذج امتحانات القطاع: ورقة الامتحان مطبوعة جوّه الكتاب، وجملها مصدَّقة بمفتاح
# الورقة نفسها مش بحكم الكتاب. العنوان بييجي مرة واحدة، والنموذج بيكمل بعده صفحات،
# فبنعلّم بالعنوان وبنكمل بالجوار لحد أول صفحة درس جديدة.
EXAM_MODEL = re.compile(
    r'نموذج ?استرشادي|نماذج? ?امتحانات|امتحانات ?القطاع|امتحان ?.{0,40}ورقه ?(الاولي|الثانيه|اولي|ثانيه)')
NON_RULING = re.compile(
    r'قايمه ?الموضوعات|قائمه ?الموضوعات|تابع ?قايمه ?الموضوعات|جدول ?متابعه ?الطالب|اختبار ?شهر|التطبيق ?(الاول|الثاني)|باركود|qr')
LESSON_START = re.compile(r'^(الموضوع|الوحده|الحديث|الدرس|الباب)')

class Book:
    def __init__(self, path, exclude=True):
        data = json.load(open(path, encoding='utf-8'))
        self.exclude = exclude
        self.source_id = data.get('source_id')
        self.identity = data.get('identity', {})
        # صفحات التمارين: عنوان «المناقشة والتدريبات» بيفتح الصفحة، وجملها بتشبه السؤال
        # وبتدّي تشابه عالي من غير ما تنص حكمًا.
        self.exercise_pages = set()
        for pg in data.get('pages', []):
            t = N.norm(pg.get('raw', ''))
            head = t[:140]
            is_ex = ('المناقشه' in t and ('التدريبات' in t or 'تدريبات' in t)) \
                or ('........' in pg.get('raw', '')) \
                or bool(re.search(r'(بيّ?ن حكم|اخرت|ختري|اختر|اكمل|عرف |ما المراد|اذكر|علل|قارن|صحح|ضع علامه|السؤال)', head))
            if is_ex and self.exclude:
                self.exercise_pages.add(str(pg['page']))
        # صفحات نماذج امتحانات القطاع + الجداول والفهرس: مفيش اقتباس منها
        self.exam_model_pages = set()
        carry = False
        for pg in data.get('pages', []):
            raw = pg.get('raw', '') or ''
            t = N.norm(raw)
            if not t.strip():
                carry = False
                continue
            head = t[:120]
            if EXAM_MODEL.search(t) or NON_RULING.search(t):
                if self.exclude: self.exam_model_pages.add(str(pg['page']))
                carry = True; continue
            if carry and not LESSON_START.match(head):
                if self.exclude: self.exam_model_pages.add(str(pg['page']))
                continue
            carry = False
        self.sents = []
        for s in data['sentences']:
            if str(s['page']) in self.exercise_pages: continue
            if str(s['page']) in self.exam_model_pages: continue
            tt = toks(s['text']); g = grams(s['text'])
            if not tt and not g: continue
            self.sents.append({'page': s['page'], 'text': s['text'], 'toks': set(tt), 'seq': tt, 'g': g})
        df = {}
        for s in self.sents:
            for w in s['toks']: df[w] = df.get(w, 0) + 1
        n = len(self.sents); self.didf = math.log(n + 1)
        self.idf = {w: math.log((n+1)/(c+0.5)) for w, c in df.items()}
        self.idx = {}
        for i, s in enumerate(self.sents):
            for w in s['toks']: self.idx.setdefault(w, []).append(i)
        gdf = {}
        for s in self.sents:
            for x in s['g']: gdf[x] = gdf.get(x, 0) + 1
        self.gidf = {x: math.log((n+1)/(c+0.5)) for x, c in gdf.items()}
        self.sv = []
        for s in self.sents:
            d = {x: self.gidf.get(x, self.didf) for x in s['g']}
            m = math.sqrt(sum(v*v for v in d.values())) or 1
            self.sv.append({k: v/m for k, v in d.items()})

    def refusal(self, page):
        """صفحة مرفوضة للاقتباس: نموذج امتحان أو صفحة تدريبات."""
        if str(page) in self.exam_model_pages: return 'exam_model_page'
        if str(page) in self.exercise_pages: return 'exercise_page'
        return ''

    def extra_penalty(self, s, row_type):
        """حاشية أو تعريف لغوي: الاتنين جمل حقيقية في الكتاب ومش إجابة على السؤال."""
        pen = 0.0
        if is_footnote(s['text']): pen += 0.35
        head = ' '.join(s.get('seq', [])[:6])
        if row_type == 'term':
            if 'لغه' in head: pen += 0.5
            if any(w in s['toks'] for w in ('وشرعا', 'شرعا', 'تعريفه', 'اصطلاحا')): pen -= 0.35
        return pen

    def qvec(self, text):
        d = {x: self.gidf.get(x, self.didf) for x in grams(text)}
        m = math.sqrt(sum(v*v for v in d.values())) or 1
        return {k: v/m for k, v in d.items()}

    def candidates(self, stem, answer, k=3, row_type=''):
        # حكم صح/خطأ مش مفتاح بحث: «خطأ» كلمة شائعة في الكتاب وبتجرّ المرشحين بعيد
        VERDICT = {'صواب', 'خطا', 'صحيحه', 'خاطئه', 'صح', 'خطا', '√', '×', 'true', 'false'}
        if N.norm(answer).strip() in {N.norm(v) for v in VERDICT}:
            answer = ''
        st = set(toks(stem)); at = [w for w in toks(answer) if w not in st]
        rare = [w for w in at if self.idf.get(w, 0) > 2.5]
        q = self.qvec(stem)
        pool = set()
        for w in rare: pool.update(self.idx.get(w, [])[:300])
        if not pool: pool = set(range(len(self.sents)))
        scored = []
        for i in pool:
            s = self.sents[i]
            cs = sum(q.get(kk, 0) * w for kk, w in self.sv[i].items())
            hit = len(set(at) & s['toks']) / max(1, len(set(at))) if at else 1.0
            pen = 0.15 if len(s['text']) > 400 else 0
            pen += self.extra_penalty(s, row_type)
            scored.append((cs + 0.35 * hit - pen, s))
        # المسار التاني: مفتاح البحث هو نص الجواب نفسه — الجواب أقرب لجملة الكتاب من السؤال
        if at:
            qa = self.qvec(answer)
            pool2 = set()
            for w in rare: pool2.update(self.idx.get(w, [])[:300])
            if not pool2: pool2 = set(range(len(self.sents)))
            for i in pool2:
                s = self.sents[i]
                ca = sum(qa.get(kk, 0) * w for kk, w in self.sv[i].items())
                cs = sum(q.get(kk, 0) * w for kk, w in self.sv[i].items())
                hit = len(set(at) & s['toks']) / max(1, len(set(at)))
                pen = 0.15 if len(s['text']) > 400 else 0
                pen += self.extra_penalty(s, row_type)
                scored.append((ca * 1.2 + 0.5 * cs + 0.35 * hit - pen, s))
        scored.sort(key=lambda x: -x[0])
        # نشيل التكرار ونرجع أفضل k
        uniq = []
        seen_txt = set()
        for sc, s in scored:
            if s['text'] in seen_txt: continue
            seen_txt.add(s['text']); uniq.append((sc, s))
            if len(uniq) >= k: break
        scored = uniq
        out = []
        for sc, s in scored[:k]:
            neg, why = negation_near_ruling(s['text'])
            out.append({'page': s['page'], 'text': s['text'], 'score': round(sc, 3),
                        'negation_near_ruling': neg, 'negation_why': why})
        return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--book', required=True)
    ap.add_argument('--rows', required=True)
    ap.add_argument('--k', type=int, default=3)
    a = ap.parse_args()
    b = Book(a.book)
    rows = list(csv.DictReader(open(a.rows, encoding='utf-8')))
    out = []
    for r in rows:
        stem = r.get('stem', ''); ans = r.get('answer', '') or r.get('key_answer', '')
        cands = b.candidates(stem, ans, a.k)
        out.append({'stem': stem, 'answer': ans, 'candidates': cands})
    print(json.dumps({'source_id': b.source_id, 'identity': b.identity, 'rows': out}, ensure_ascii=False, indent=1))
