"""اختبارات قواعد الاستبعاد: صفحة نموذج امتحان وصفحة تدريبات مش مصدر حكم."""
import json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book_match as bm

def book(pages):
    data = {'source_id': 't', 'identity': {}, 'pages': [], 'sentences': []}
    for n, raw in pages:
        data['pages'].append({'page': n, 'raw': raw})
        for line in raw.split('\n'):
            if line.strip(): data['sentences'].append({'page': n, 'text': line.strip()})
    f = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8')
    json.dump(data, f, ensure_ascii=False); f.close()
    return bm.Book(f.name)

def test_heading_flags_page():
    b = book([(1, 'الموضوع الأول: أحكام الرضاع\nوأركان الرضاع ثلاثة: مُرضِع ورضيع ولبن.'),
              (2, 'قطاع المعاهد الأزهرية نموذج استرشادي لامتحان أصول الدين\nالسؤال الأول: قال تعالى ...')])
    assert '2' in b.exam_model_pages, b.exam_model_pages
    assert b.refusal(2) == 'exam_model_page'

def test_proximity_carries_without_new_heading():
    # النموذج بيكمل على الصفحة اللي بعد العنوان، ومفيش عنوان درس جديد
    b = book([(1, 'نموذج استرشادي لامتحان الفقه\nالسؤال الأول'),
              (2, 'ب) ما حد الجوار؟ جـ) ما أنواع الجيران؟'),
              (3, 'الموضوع الثاني: الزكاة\nالزكاة لغة: النماء.')])
    assert {'1', '2'} <= b.exam_model_pages
    assert '3' not in b.exam_model_pages

def test_lesson_heading_stops_the_carry():
    b = book([(1, 'نماذج امتحانات القطاع\nنموذج 1'),
              (2, 'الوحدة الثانية (التفسير)\nالتفسير لغة: البيان.')])
    assert '1' in b.exam_model_pages and '2' not in b.exam_model_pages

def test_contents_and_followup_pages_flagged():
    b = book([(1, 'قائمة الموضوعات\nالموضوع الأول ....... 5'),
              (2, 'تابع قائمة الموضوعات\nالموضوع الثاني ....... 9'),
              (3, 'جدول متابعة الطالب\nاختبار شهر أكتوبر'),
              (4, 'لعرض فيديوهات الشرح قم بعمل مسح لهذا الباركود')])
    assert {'1', '2', '3', '4'} <= b.exam_model_pages, b.exam_model_pages

def test_exercise_page_still_detected():
    b = book([(1, 'المناقشة والتدريبات\nس1: في أي سنة كانت حجة الوداع؟'),
              (2, 'الموضوع الثالث\nكان النبي ﷺ أجود الناس.')])
    assert '1' in b.exercise_pages and '1' not in b.exam_model_pages
    assert b.refusal(1) == 'exercise_page'

def test_sentences_from_flagged_pages_are_not_candidates():
    b = book([(1, 'الموضوع الأول\nأركان الرضاع ثلاثة: مُرضِع ورضيع ولبن.'),
              (2, 'نموذج استرشادي لامتحان أصول الدين\nأركان الرضاع ثلاثة: مُرضِع ورضيع ولبن.')])
    pages = {s['page'] for s in b.sents}
    assert pages == {1}, pages

def test_normal_lesson_page_is_kept():
    b = book([(1, 'الموضوع الأول: الرضاع\nالرضاع لغة: اسم لمص الثدي.')])
    assert b.exam_model_pages == set() and b.exercise_pages == set()
    assert b.refusal(1) == ''

if __name__ == '__main__':
    fails = 0
    for name, fn in sorted(globals().items()):
        if name.startswith('test_') and callable(fn):
            try:
                fn(); print('نجح:', name)
            except AssertionError as e:
                fails += 1; print('فشل:', name, '→', e)
    print(f"{len([k for k in globals() if k.startswith('test_')]) - fails} نجح · {fails} فشل")
    sys.exit(1 if fails else 0)
