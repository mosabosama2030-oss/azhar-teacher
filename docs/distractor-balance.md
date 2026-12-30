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

Rules applied everywhere: question stems, correct answers and answer indices untouched (diffed against the base commit, zero changes); only wrong options rewritten; every replacement is a true statement from the same lesson; duplicate-option scan run after every batch.

## Why osoul1 still shows 39.9 and not 25

111 of the 278 questions in osoul1 keep the correct answer as the longest option, and that is the subject's own format, not an unfinished pass. In this subject the correct answer is a full explanatory sentence of 63 to 194 characters ("لأن النبي ﷺ أراد أن يبيّن أن الطريق حق مشترك بين الناس…"), while the distractors are short phrases of 10 to 30 characters. Levelling those needs wrong options of 75 to 190 characters, which stop reading as options and become paragraphs.

Two categories were left on purpose:

- **111 questions** whose correct answer is a long explanatory sentence. Pushing a distractor above them means padding, which makes the exam worse rather than harder in the right way.
- **Quoted-reply questions** («نعم فقط»، «هذا مما لا يُسأل عنه»). Lengthening those means inventing words and attributing them to the Prophet ﷺ.

A safe subset of the list-type questions was levelled in the final pass by extending a partly-correct list with one more plausible-but-wrong item (e.g. حق الطريق، مظاهر حق الجار، أمثلة المشتبهات), where the list itself is the check on the new item.

The same reasoning applies to the 61 long-answer questions left in osoul2.
