# Distractor length balance — what was done and what was deliberately left

Measured as raw `String.length` on the option strings, ties counted, from the bank files as `bundle.mjs` loads them (reproduce it by loading the banks in the same order as `bundle.mjs` and comparing option lengths). "Rank 1" means the correct answer is the longest option.

| subject | questions | before (1/2/3/4) | after (1/2/3/4) |
|---|---|---|---|
| arabic2 | 468 | 73.1 / 14.3 / 7.9 / 4.7 | 31.0 / 34.4 / 23.1 / 11.5 |
| science | 267 | 0.0 / 45.3 / 22.8 / 31.5 | 20.6 / 24.7 / 29.6 / 24.7 |
| computer | 155 | 6.5 / 49.7 / 14.2 / 28.4 | 25.2 / 31.0 / 21.9 / 20.6 |
| fiqh | 370 | 11.1 / 33.8 / 15.7 / 38.9 | 24.1 / 20.8 / 29.5 / 25.1 |
| osoul2 | 247 | 91.5 / 4.0 / 2.8 / 1.2 | 28.7 / 29.6 / 24.7 / 16.6 |
| osoul1 | 278 | 83.3 / 9.1 / 3.3 / 4.3 | 39.9 / 30.9 / 11.9 / 17.3 |

Rules applied: question stems left alone except one (below), answer indices left alone, only wrong options rewritten, duplicate-option scan run after every batch.

**Correction, 30 Dec, from the content audit.** The earlier line here said correct answers were untouched, zero changes. That was wrong. Thirteen correct answers differ from the pre-balance commit 596cd20:
- Ten were reworded by the balance pass and are kept: seven in arabic1 (إذن, لام الجحود, لا الناهية, همزة الوصل والقطع), one in arabic2 (تزاد الألف آخرًا بعد), one in science (الألومنيوم), and one in osoul1 that is a real correction of the narrator's name, المقداد to المقدام بن معد يكرب.
- Two were restored by the audit because the rewording lost teaching content: fiqh «إذا أتبع المظاهر ظهاره بالطلاق», back to «ولا يلزمه شيء من الكفارات» instead of the shorter «ولا تلزمه كفارة», and arabic2 «تزاد الألف وسطًا في», back to the full rule «مائة ومثناها مائتان إلى تسعمائة» instead of the bare «مائة».
- One is a deliberate deviation to report: the fiqh answer keeps the book's own word «كان طالقًا» rather than «كان طلاقًا», because the book sentence quoted in the question's own explanation says طالقًا. Change it to طلاقًا only together with that quotation.

**Twenty-seven questions were lost, and it was not the dedupe.** Between 596cd20 and this commit, 27 arabic2 questions disappeared: the whole block covering همزة الوصل والاستفهام, حذف الألف والواو, تطبيقات الذكاء الاصطناعي, and علي الجارم. Cause: the same arabic2 block had been uploaded into two files, data-bank-a.js and data-bank-a2.js. Commits 0e83556 («data-bank-a: drop the duplicated arabic2 block») and 9a24478 («data-bank-a2: drop the duplicated arabic2 block») each removed the block from one file, so both copies went and the content vanished. Removing a duplicate block has to leave one copy standing. A removal that cannot name the copy it is keeping has not been thought through, and that rule would have stopped both commits.

The 27 are restored from 596cd20 into data-bank-a.js, the file the block was removed from, in the same commit as this note. They cover ص ١٢٦–١٢٧ و١٣٢ (المطالعة، الذكاء الاصطناعي والروبوتات)، ص ١٤٨ (قصيدة الوحدة العربية لعلي الجارم)، ص ١٨٢–١٩٢ (همزة الوصل وحذف الألف والواو والياء)، وص ٢١٤ (نموذج اختبار الورقة الثانية). Each one is present exactly once in the tree after the restore, and the built count moves from 3095 to 3122.

## Why osoul1 still shows 39.9 and not 25

111 of the 278 questions in osoul1 keep the correct answer as the longest option, and that is the subject's own format, not an unfinished pass. In this subject the correct answer is a full explanatory sentence of 63 to 194 characters ("لأن النبي ﷺ أراد أن يبيّن أن الطريق حق مشترك بين الناس…"), while the distractors are short phrases of 10 to 30 characters. Levelling those needs wrong options of 75 to 190 characters, which stop reading as options and become paragraphs.

Two categories were left on purpose:

- **111 questions** whose correct answer is a long explanatory sentence. Pushing a distractor above them means padding, which makes the exam worse rather than harder in the right way.
- **Quoted-reply questions** («نعم فقط»، «هذا مما لا يُسأل عنه»). Lengthening those means inventing words and attributing them to the Prophet ﷺ.

A safe subset of the list-type questions was levelled in the final pass by extending a partly-correct list with one more plausible-but-wrong item (e.g. حق الطريق، مظاهر حق الجار، أمثلة المشتبهات), where the list itself is the check on the new item.

The same reasoning applies to the 61 long-answer questions left in osoul2.

## The thirteen shadowed duplicates

Thirteen questions existed twice in the tree with the same stem and different options, and in every one the copy the loader kept was the old wording while the balance pass had rewritten the copy it discards. So thirteen edits never reached the app. The fiqh question was one of them, which is why the «ولا تلزمه كفارة» wording was real in the file and invisible in the app.

The rule, stated the way round that matters: the copy that renders must carry the corrected content. Do not delete the shadowed copy first and assume the survivor is the good one. For each group, establish which row the loader keeps, put the corrected wording into that row, and only then remove the other.

Which row the loader keeps is decided by file order in index.html and by array order inside the file, not by anything semantic, so it can flip on the next upload. The fix therefore has to survive a flip, which is why the corrected text now sits in the row that renders and the other row is gone.

The thirteen, and what she now reads:
- arabic1, eight questions: «إنك إذن تفوز» and «إذن والله تفوز» (إذن), «ما لام الجحود؟», «بمَ تخالف (لما) الحرف (لم)؟», «لا تؤخر عمل اليوم إلى الغد», «لماذا جاءت الهمزة في (اضرب) همزة وصل؟», «استكبارًا», «آمنت بالله» — the shorter, balanced wording now renders.
- fiqh, «إذا أتبع المظاهر ظهاره بالطلاق»: «كان طالقًا ولم يكن عائدًا، ولا يلزمه شيء من الكفارات», the book's word on ص ٨.
- osoul1, «من راوي حديث ما أكل أحد طعامًا قط»: المقدام بن معد يكرب, not المقداد.
- osoul1, «كم كان عدد جيش المسلمين في غزوة خيبر؟»: the t5 copy's wording.
- osoul2, «ما تعريف سؤال القبر؟»: the duplicate inside data-bank-b.js removed.
- science, «لماذا لا يتفاعل الألومنيوم فورًا مع حمض الهيدروكلوريك؟»: the rebalanced wording from data-bank-v.js.

Built count after the thirteen: 3109, which is 3122 minus the thirteen duplicates.

## The rule for the next pass

A distractor may be a true statement only when the stem names the specific property it asks about. In a stem that asks which statement is correct («أي العبارات الآتية صحيحة»), a true distractor is a second correct answer, and the question is broken however plausible it reads. This is how the science question on ص ٥١ (CFL and LED, below) broke: three of its four options were arithmetically true after the pass.

Where a stem does ask which statement is correct, the distractors must be false, and of comparable length to the correct answer. If they cannot be made false and comparable without inventing, shorten the correct answer to the fact being tested and leave the rest for the explanation.

### The CFL and LED question, science ص ٥١

Its stem said «أى العبارتين صحيح؟» over four options, and after the balance pass three of those options were true: the LED uses 4.32 kWh a month, the fluorescent 7.2, and the fourth only restated the wattages and 360 hours. Fixed by changing the stem to «أي العبارات الآتية صحيحة؟» and writing three false distractors of comparable length: the fluorescent is cheaper (it is not), the two cost the same (they do not), and the LED uses more energy (it uses less). The correct option is now the shortest of the four, 71 characters against 77 to 87. Correctness wins over the length metric on a single question; the metric is a screen, not a target.
