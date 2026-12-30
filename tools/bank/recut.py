"""إعادة قطع الاقتباس من النص المصحح: مقارنة بكلمات الجملة مش بالحرف،
   وسماح بجملة تمتد على صفحتين (بناخد صفحة بداية الحكم)."""
import re, sys, difflib
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import normalize_ar as N

HEADER = re.compile(r'^(\d{1,3}|X|للصف الثالث الإعدادي)$')

def load_pages(path):
    """بنقرأ الصفحات ونشيل الترويسة المتكررة، عشان ما تدخلش جوّه الاقتباس."""
    pages, cur = {}, None
    for line in open(path, encoding='utf-8'):
        m = re.match(r'^===== صفحة (\d+) =====$', line.strip())
        if m:
            cur = m.group(1); pages[cur] = []; continue
        if cur is not None:
            if HEADER.match(line.strip()): continue
            pages[cur].append(line)
    return {k: '\n'.join(v) for k, v in pages.items()}

def collapse(w):
    # حرف متكرر جوّه الكلمة: «ييَُدُّ» ← «يَدُّ» بعد التوحيد
    return re.sub(r'(.)\1+', r'\1', w)

def words(t):
    return [collapse(w) for w in N.norm(t).split(' ') if w]

def fuzzy_eq(a, b):
    if a == b: return True
    if len(a) > 3 and len(b) > 3 and abs(len(a) - len(b)) <= 2:
        return difflib.SequenceMatcher(None, a, b).ratio() >= 0.85
    return False

def coverage(quote_words, page_words):
    if not quote_words: return 0.0
    pw = list(page_words)
    hit = 0
    for w in quote_words:
        if any(fuzzy_eq(w, x) for x in pw): hit += 1
    return hit / len(quote_words)

def recut(quote, page, pages, th=0.6):
    """يرجّع (نجح؟، صفحة البداية، نسبة التغطية، أفضل مقطع من النص المصحح)."""
    qw = words(quote)
    p1 = pages.get(str(page), '')
    p2 = pages.get(str(int(page) + 1), '') if str(page).isdigit() else ''
    c1 = coverage(qw, words(p1))
    c2 = coverage(qw, words(p1 + '\n' + p2))
    if c1 >= th:
        return True, page, c1, extract(quote, p1)
    if c2 >= th:
        return True, page, c2, extract(quote, p1 + '\n' + p2)
    return False, page, max(c1, c2), ''

def extract(quote, text):
    """نطابق كلمات الاقتباس على كلمات الصفحة بالمحاذاة، ونوسّع المقطع لحدود
       الجملة: علامة ترقيم، أو عنوان صغير، أو كسر سطر، أو نهاية الصفحة."""
    raw, line_of, block_start = [], [], set()
    for ln, line in enumerate(text.split('\n')):
        ws = line.split()
        if ws: block_start.add(len(raw))          # أول كلمة في كل سطر = حد محتمل
        raw.extend(ws); line_of.extend([ln] * len(ws))
    tw = [collapse(N.norm(w)) for w in raw]
    qw = [collapse(N.norm(w)) for w in quote.split() if N.norm(w)]
    if not qw or not tw: return ''
    sm = difflib.SequenceMatcher(None, qw, tw, autojunk=False)
    blocks = [b for b in sm.get_matching_blocks() if b.size > 0]
    if not blocks: return ''
    main = max(blocks, key=lambda b: b.size)
    start, end = main.b, main.b + main.size
    for b in blocks:
        if b is main: continue
        if b.b + b.size >= start - 12 and b.b <= end + 12:
            start = min(start, b.b); end = max(end, b.b + b.size)
    lines = text.split('\n')
    def is_heading(ln):
        ws = [w for w in lines[ln].split() if w]
        return len(ws) <= 5 or (bool(ws) and ws[-1].endswith(':'))
    def titled(ln):
        # سطر حكم بيبدأ بعنوان: «حد غير المحصن: ...» أو «أركانه:»
        ws = [w for w in lines[ln].split() if w]
        return any(w.endswith(':') for w in ws[:4])
    def before(i):
        j = i
        while j > 0:
            if re.search(r'[.؛؟!:]$', raw[j - 1]): break
            if j in block_start and (is_heading(line_of[j - 1]) or titled(line_of[j])): break
            j -= 1
        return j
    def after(i):
        j = i
        while j < len(raw):
            w = raw[j]; j += 1
            if re.search(r'[.؛؟!:]$', w): break
        return j
    a, b = before(start), after(end)
    # لو المقطع بدأ بشظية حديث من الحكم اللي قبله، نبدأ من عنوان الحكم نفسه:
    # أول كلمة تنتهي بـ«:» خلال أول 10 كلمات، والعنوان من 1 لـ3 كلمات
    for k in range(a + 1, min(a + 10, b)):
        if raw[k].endswith(':') and any(c in ' '.join(raw[a:k - 2]) for c in ('»', '(((')):
            head = k - 2 if k - a >= 3 else a
            if raw[head] and not re.search(r'[.؛؟!:]$', raw[head - 1] if head > 0 else '.'):
                a = head
            break
    seg = raw[a:b]
    if len(' '.join(seg)) > 700: seg = raw[start:end]
    return ' '.join(seg).strip()
