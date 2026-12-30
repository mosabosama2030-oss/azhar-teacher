"""يحوّل نص الكتاب (بعلامات «===== صفحة N =====») لشكل الكتاب اللي المطابق بيقراه:
   صفحات + جمل بع números صفحاتها + بلوك هوية. مفيش أي تعديل على كلام الكتاب."""
import json, re, sys, argparse
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import normalize_ar as N

HEADER = re.compile(r'^(\d{1,3}|X|للصف الثالث الإعدادي|للصف الثالث اإلعدادي)$')
SENT_END = re.compile(r'(?<=[.؛؟!])\s+')

def load_pages(path):
    pages, cur = [], None
    for line in open(path, encoding='utf-8'):
        m = re.match(r'^===== صفحة (\d+) =====$', line.strip())
        if m:
            cur = {'page': int(m.group(1)), 'lines': []}; pages.append(cur); continue
        if line.startswith('#'): continue
        if cur is not None:
            if HEADER.match(line.strip()): continue
            cur['lines'].append(line.rstrip())
    return pages

def sentences_of(lines):
    """نلمّ الأسطر في فقرات، ونقطع عند علامة نهاية جملة. عنوان قصير = جملة لوحده."""
    out, buf = [], []
    def flush():
        t = ' '.join(buf).strip()
        if t: out.append(re.sub(r'\s+', ' ', t))
        buf.clear()
    for line in lines:
        t = line.strip()
        if not t:
            continue
        ws = t.split()
        heading = len(ws) <= 6 and not t.endswith(('.', '؛', '؟', '!')) and (t.endswith(':') or len(ws) <= 4)
        if heading:
            flush(); out.append(t); continue
        parts = SENT_END.split(t)
        for i, p in enumerate(parts):
            if not p.strip(): continue
            buf.append(p.strip())
            if i < len(parts) - 1:
                flush()
    flush()
    # جملة قصيرة جدًا بتلتصق باللي بعدها (شظية من كسر سطر)
    merged = []
    for s in out:
        if merged and len(merged[-1].split()) < 3 and not merged[-1].endswith(':'):
            merged[-1] = merged[-1] + ' ' + s
        else:
            merged.append(s)
    return merged

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--txt', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--source-id', required=True); ap.add_argument('--title', required=True)
    ap.add_argument('--subject', required=True); ap.add_argument('--grade', required=True)
    ap.add_argument('--edition', default='')
    a = ap.parse_args()
    pages = load_pages(a.txt)
    out_pages, out_sents = [], []
    for pg in pages:
        raw = '\n'.join(pg['lines']).strip()
        out_pages.append({'page': pg['page'], 'raw': raw})
        for s in sentences_of(pg['lines']):
            out_sents.append({'page': pg['page'], 'text': s, 'norm': N.norm(s)})
    data = {
        'source_id': a.source_id,
        'identity': {'title': a.title, 'subject': a.subject, 'grade': a.grade, 'edition': a.edition},
        'text_layer_note': 'converted from the patched .txt by tools/bank/book_to_json.py; sentence split is mechanical',
        'sentence_count': len(out_sents), 'page_count': len(out_pages),
        'pages': out_pages, 'sentences': out_sents,
        'normalizer': 'normalize_ar.py — ship it with the file and use it on both sides',
    }
    json.dump(data, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f"صفحات {len(out_pages)} · جمل {len(out_sents)} · متوسط {len(out_sents)/max(1,len(out_pages)):.1f} جملة/صفحة")

if __name__ == '__main__':
    main()
