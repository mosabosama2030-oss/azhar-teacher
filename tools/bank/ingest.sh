#!/bin/bash
# تشغيل أول استيراد: جدول الأوراق → بوابة → صفوف + طابور + تقرير.
# الاستخدام: tools/bank/ingest.sh <جدول.csv> [جدول2.csv ...] [--images DIR] [--bank bank.json]
# المخرجات في gen/bank/: rows.json (الداخل)، queue.json (المعلَّق والمكسور والمرفوض)، report.txt
set -e
cd "$(dirname "$0")/../.."
args=()
tables=()
while [ $# -gt 0 ]; do
  case "$1" in
    --images|--bank) args+=("$1" "$2"); shift 2 ;;
    *) tables+=("$1"); shift ;;
  esac
done
if [ ${#tables[@]} -gt 0 ]; then args=(--table "${tables[@]}" "${args[@]}"); fi
node tools/bank/test.mjs >/tmp/bank-tests.txt 2>&1 || { echo "الاختبارات فشلت — شوف /tmp/bank-tests.txt"; exit 1; }
tail -1 /tmp/bank-tests.txt
node tools/bank/convert.mjs "${args[@]}" --out gen/bank
echo
echo "الداخل: $(node -e 'console.log(require("./gen/bank/rows.json").length)') صفًا · الطابور: $(node -e 'console.log(require("./gen/bank/queue.json").length)') صفًا"
