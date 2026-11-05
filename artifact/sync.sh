#!/usr/bin/env bash
# 루트 index.html(원본)에서 바뀐 부분을 artifact/index.html(아티팩트 게시용)에 반영한다.
#   artifact/base.html  = 아티팩트와 마지막으로 맞춘 시점의 index.html
#   artifact/index.html = 아티팩트로 게시되는 페이지 (vendor/ 경로, 파일 저장 버튼 등 아티팩트 전용 부분 포함)
# 사용: bash artifact/sync.sh   (index.html을 수정한 뒤 실행)
set -euo pipefail
cd "$(dirname "$0")/.."

if cmp -s index.html artifact/base.html; then
  echo "변경 없음: index.html이 마지막 동기화 때와 같습니다."
  exit 0
fi

work="$(mktemp)"
trap 'rm -f "$work"' EXIT
cp artifact/index.html "$work"

# 3-way 병합: (아티팩트 현재본) + (base → 새 index.html 변경분)
if git merge-file -L artifact -L base -L index.html "$work" artifact/base.html index.html; then
  cp "$work" artifact/index.html
  cp index.html artifact/base.html
  echo "동기화 완료: artifact/index.html 갱신 (게시 파일: artifact/index.html)"
else
  echo "충돌: 아티팩트 전용 부분과 같은 줄을 고쳐서 자동 병합이 안 됩니다." >&2
  echo "artifact/index.html을 직접 고친 뒤 'cp index.html artifact/base.html'을 실행하세요." >&2
  exit 1
fi
