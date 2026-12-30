# -*- coding: utf-8 -*-
"""Normalisation for Arabic text pulled out of these Azhar PDFs.

Both sides of a match go through `norm`: the book's sentences and the paper's
question stems. The papers were converted from scans and the book was extracted
from an embedded font, so both carry the same class of damage:

  * the font stores lam/alef ligatures in visual order, so «لم» extracts as «مل»,
    «لا» as «ال», «المذكورة» as «املذكورة», «على» as «عىل»;
  * hamza seats move: «شيء» extracts as «يشء»;
  * some words come out with letters transposed: «ثمانين» as «ثامنني»;
  * the scans add stray diacritics and split words: «ُ م دة» for «مُدَّة».

`repair` undoes the cases that can be undone by rule. `norm` then reduces both
sides to a form where a difference in those artifacts no longer matters. Nothing
here changes the meaning of a sentence; it changes only how it is compared.
"""
import re

_PREFIX = ('و', 'ف', 'ب', 'ك', 'ل')


def repair(t):
    """Undo the font's visual-order extraction where a rule can do it."""
    if not t:
        return ''
    t = re.sub(r'[\u0640]', '', t)
    t = t.replace('عىل', 'على').replace('إىل', 'إلى').replace('ىل', 'لى')
    t = t.replace('يف ', 'في ')
    t = t.replace('ثامنني', 'ثمانين').replace('خممسة', 'مخمسة')

    def fix(tok):
        pre = ''
        if len(tok) > 2 and tok[0] in _PREFIX and tok[1] in ('م', 'ا', 'ل'):
            pre, tok = tok[0], tok[1:]
        if tok == 'مل':
            tok = 'لم'
        elif tok == 'ال':
            tok = 'لا'
        elif len(tok) > 3 and tok[0] == 'ا' and tok[2] == 'ل':
            tok = 'ال' + tok[1] + tok[3:]
        return pre + tok

    return ' '.join(fix(x) for x in t.split(' '))


def norm(t):
    """Comparison form: no diacritics, no alef/ya/ta variants, no punctuation."""
    t = repair(t)
    t = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', t)
    for a, b in (('أ', 'ا'), ('إ', 'ا'), ('آ', 'ا'), ('ٱ', 'ا'), ('ى', 'ي'),
                 ('ة', 'ه'), ('ؤ', 'و'), ('ئ', 'ي'), ('ء', '')):
        t = t.replace(a, b)
    t = re.sub(r'[^\u0621-\u064A0-9٠-٩ ]', ' ', t)
    t = re.sub(r'\s+', ' ', t)
    return t.strip()


def tokens(t):
    return [w for w in norm(t).split(' ') if len(w) > 1]
