#!/bin/sh
# 跑全部測試：先 python3 tools/build.py --inline，再 sh tests/run-all.sh
cd "$(dirname "$0")/.." || exit 1
fail=0
run(){ out=$(node "$@" 2>&1); code=$?; last=$(printf '%s\n' "$out" | tail -1); echo "== $1 ${2:-}: $last"; 
  if [ $code -ne 0 ] || printf '%s' "$out" | grep -qE "bad [1-9]|errors [1-9]|errs: \[ *'|errs \[ *'|FAIL"; then fail=1; printf '%s\n' "$out" | tail -15; fi; }
run tests/pilot-points.mjs
run tests/short-vowels-data.mjs
run tests/review-data.mjs
run tests/letters-data.mjs
run tests/long-vowels-data.mjs
run tests/advanced-data.mjs
run tests/final-review-data.mjs
run tests/navigation.js
run tests/p12-answers.js
run tests/p12-sounds.js
run tests/p12-spell.js
run tests/p12-click-all.js
run tests/p35-answers.js
run tests/p35-click-all.js
run tests/p35-tests-rounds.js
run tests/pictures.js build/lessons-01-16.html 1 16
run tests/pictures.js build/lessons-17-40.html 17 40
for t in tests/new-*.js; do [ -f "$t" ] && run "$t"; done
[ $fail -eq 0 ] && echo "ALL PASS" || { echo "SOME FAILED"; exit 1; }
