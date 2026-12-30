"""يقرأ ورقة الإجابة كصفحة: أعمدة المناطق، ثم عنوان القسم، ثم علامة السؤال
   (جـN)، ثم حرف الجزء، ثم الإجابات المرقّمة. الهوية من الورقة نفسها، مش من الترتيب."""
import re, subprocess, html, sys, json, collections

def page_words(pdf, page):
    out = subprocess.run(['pdftotext', '-bbox', '-f', str(page), '-l', str(page), pdf, '-'],
                         capture_output=True, text=True, check=True).stdout
    words = []
    for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', out):
        x0, y0, x1, y1, t = float(m.group(1)), float(m.group(2)), float(m.group(3)), float(m.group(4)), html.unescape(m.group(5))
        # pdftotext بيرجّع الحروف بالترتيب البصري — نعكسها
        t = t[::-1]
        words.append({'x0': x0, 'y0': y0, 'x1': x1, 'y1': y1, 't': t})
    return words

def lines_of(words, tol=4.0):
    words = sorted(words, key=lambda w: (round(w['y0'] / tol), -w['x1']))
    lines, cur, key = [], [], None
    for w in words:
        k = round(w['y0'] / tol)
        if key is None or k == key:
            cur.append(w); key = k
        else:
            lines.append(cur); cur = [w]; key = k
    if cur: lines.append(cur)
    out = []
    for ln in lines:
        ln.sort(key=lambda w: -w['x1'])          # من اليمين للشمال
        out.append({'y': min(w['y0'] for w in ln),
                    'x0': min(w['x0'] for w in ln), 'x1': max(w['x1'] for w in ln),
                    'text': ' '.join(w['t'] for w in ln)})
    return out

def columns_of(lines, min_gap=25):
    """نقطّع الصفحة لأعمدة بفجوة أفقية ثابتة بين حدود السطور."""
    spans = sorted(((l['x0'], l['x1']) for l in lines))
    cuts = []
    for (a0, a1), (b0, b1) in zip(spans, spans[1:]):
        if b0 - a1 > min_gap: cuts.append((a1, b0))
    if not cuts: return [(0, 1e9)]
    # نحتفظ بالفجوات اللي بتتكرر رأسيًا (فاصل عمود حقيقي)
    merged = []
    for g0, g1 in cuts:
        if merged and g0 <= merged[-1][1] + 5: merged[-1] = (merged[-1][0], max(merged[-1][1], g1))
        else: merged.append((g0, g1))
    bounds = [(0, merged[0][0])]
    for (a0, a1), (b0, b1) in zip(merged, merged[1:]): bounds.append((a0, b0))
    bounds.append((merged[-1][1], 1e9))
    return bounds

ZONE = re.compile(r'(القاهرة|الجيزة|الإسكندرية|القليوبية|الشرقية|المنوفية|الغربية|الدقهلية|البحيرة|الفيوم|بني سويف|المنيا|أسيوط|سوهاج|قنا|الأقصر|أسوان|بورسعيد|دمياط|كفر الشيخ|السويس|الإسماعيلية|شمال سيناء|جنوب سيناء|البحر الأحمر|الوادي الجديد|مطروح|حلوان|6 أكتوبر|العاشر)')
SECTION = re.compile(r'^(أولا|أولًا|ثانيا|ثانيًا|ثالثا|ثالثًا|رابعا|رابعًا)\s*:')
QMAK = re.compile(r'^ج\s*ـ?\s*(\d+)$')
NUMLINE = re.compile(r'^(\d{1,2})\s+(.*)$')
MARK = re.compile(r'^\(([✓✔√☑✗✘✕×])\)\s*(\d{1,2})\s*(.*)$')

def parse_page(pdf, page):
    words = page_words(pdf, page)
    lines = lines_of(words)
    cols = columns_of(lines)
    recs = []
    for (c0, c1) in cols:
        cl = [l for l in lines if c0 <= (l['x0'] + l['x1']) / 2 < c1]
        cl.sort(key=lambda l: l['y'])
        zone = section = q = part = ''
        for l in cl:
            t = ' '.join(l['text'].split())
            if not t: continue
            m = ZONE.search(t)
            if m and re.search(r'\d{4}', t): zone = m.group(1); continue
            if SECTION.match(t): section = t[:20]; continue
            m = QMAK.match(t)
            if m: q = 'ج' + m.group(1); part = ''; continue
            if t in ('أ', 'ب', 'جـ', 'ج', 'د'): part = t.replace('ـ', ''); continue
            m = MARK.match(t)
            if m: recs.append({'page': page, 'zone': zone, 'section': section, 'q': q, 'part': part,
                               'no': m.group(2), 'mark': m.group(1), 'answer': m.group(3).strip()}); continue
            m = NUMLINE.match(t)
            if m: recs.append({'page': page, 'zone': zone, 'section': section, 'q': q, 'part': part,
                               'no': m.group(1), 'mark': '', 'answer': m.group(2).strip()}); continue
    return recs

if __name__ == '__main__':
    pdf = sys.argv[1]; pages = [int(x) for x in sys.argv[2].split(',')]
    for p in pages:
        recs = parse_page(pdf, p)
        print(f"=== صفحة {p}: {len(recs)} سجل ===")
        for r in recs[:40]:
            print(f"  {r['zone'][:12]:12} {r['section'][:12]:12} {r['q']:4} {r['part']:2} #{r['no']:2} {('['+r['mark']+']') if r['mark'] else '   '} {r['answer'][:60]}")
