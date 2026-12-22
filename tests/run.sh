#!/usr/bin/env bash
# Runs the test files three at a time and reports each. With names (./run.sh plan text), runs just those.
# Software WebGL is slow: with more files at once, pages take too long to load and the tests time out.
cd "$(dirname "$0")"
node -e "require.resolve('playwright',{paths:[process.cwd()]})" 2>/dev/null || { echo "Playwright isn't installed: run npm install in $(cd .. && pwd) first."; exit 1; }
out=$(mktemp -d); trap 'rm -rf "$out"' EXIT
files=(editing furniture contents plan saved text) # longest first, so it isn't left running alone at the end
[ $# -gt 0 ] && files=("$@")
for f in "${files[@]}"; do
  [ $(jobs -rp | wc -l) -ge 3 ] && wait -n
  (s=$(date +%s); timeout 600 node $f.cjs > "$out/$f.log" 2>&1; echo "$? $(( $(date +%s)-s ))" > "$out/$f.exit") &
done; wait
failed=()
for f in "${files[@]}"; do
  read code secs < "$out/$f.exit"
  if [ "$code" = 0 ] && ! grep -q '^FAIL' "$out/$f.log" && grep -q '^PASS' "$out/$f.log"; then echo "ok    $f ($(grep -c '^PASS' "$out/$f.log") checks, $secs s)"
  else
    echo "FAIL  $f (exit $code, $secs s)"
    if grep -q '^FAIL' "$out/$f.log"; then awk '/^## /{s=substr($0,4)} /^FAIL/{print "      " s ": " $0}' "$out/$f.log" | head -8; else tail -5 "$out/$f.log" | sed 's/^/      /'; fi
    [ -n "$CI" ] && sed 's/^/      /' "$out/$f.log" # the logs go away with the run, so CI shows the whole failing log
    failed+=($f)
  fi
  rm -f "$out/$f.exit"
done
[ ${#failed[@]} = 0 ] && echo "all passed" || { echo "failed: ${failed[*]}"; exit 1; }
