#!/usr/bin/env bash
# Fails if the tree contains data that must not be published (public repo).
# Usage: scripts/scan-sensitive.sh   (run from repo root; wired into `yarn scan`)
set -u
cd "$(dirname "$0")/.."

TARGETS=(src docs README.md package.json examples)
EXISTING=()
for t in "${TARGETS[@]}"; do [ -e "$t" ] && EXISTING+=("$t"); done

fail=0
check() { # name, regex, [extra grep -v regex to allow]
  local name="$1" re="$2" allow="${3:-^$}"
  local out
  out=$(grep -rInE --exclude-dir=node_modules --exclude-dir=dist --exclude=scan-sensitive.sh \
    -e "$re" "${EXISTING[@]}" 2>/dev/null | grep -vE "$allow" || true)
  if [ -n "$out" ]; then
    echo "FAIL: $name"
    echo "$out" | cut -c1-200
    echo
    fail=1
  fi
}

# Public FHIR system URLs that are part of the standard and OK to publish.
ALLOW_KEMKES='(terminology|fhir|sys-ids)\.kemkes\.go\.id'

check "non-allowlisted kemkes.go.id host" 'https?://[A-Za-z0-9.-]*kemkes\.go\.id' "$ALLOW_KEMKES"
check "staging/internal hosts" 'dto\.kemkes|applink-stg|satusehat-stg|sardjito|\.local-?[a-z]*\.(id|go)\b'
check "BPJS SEP number (0000R0000000V000000)" '\b[0-9]{4}R[0-9]{7}V[0-9]{6}\b' 'XXXX|0000R0000000V0000'
check "13+ digit numbers (card/NIK-like)" '\b[0-9]{13,}\b' '0000000000[0-9]{3}|-?[0-9]+\.[0-9]{6,}'
check "bearer tokens / JWTs" 'bearer [A-Za-z0-9._-]{16,}|eyJ[A-Za-z0-9_-]{10,}\.'
check "long base64 blobs" "['\"][A-Za-z0-9+/]{200,}={0,2}['\"]"
check "env files / secrets" '(api[_-]?key|secret|password)[[:space:]]*[:=][[:space:]]*.[A-Za-z0-9+/_-]{12,}'
check "internal app names (src only)" 'eklaim:|/eklaim/|/console-api' "^(docs|README)"

if git ls-files --error-unmatch .env >/dev/null 2>&1 || ls .env* >/dev/null 2>&1; then
  echo "FAIL: .env file present in repo root"; fail=1
fi

if [ "$fail" -eq 0 ]; then echo "scan-sensitive: OK"; fi
exit "$fail"
