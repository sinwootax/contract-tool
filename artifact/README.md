# 아티팩트 동기화

`index.html`(저장소 루트)이 원본이며 Netlify(contract0)에 자동 배포된다.
claude.ai 아티팩트 사본은 이 원본에서 파생한다.

| 파일 | 역할 |
|---|---|
| `artifact/index.html` | 아티팩트로 게시되는 페이지. 원본과 다른 점: 외부 CDN 대신 `vendor/` 경로, 인쇄 대신 "인쇄용 파일 저장"(downloads), 화면 높이·확대 조정 |
| `artifact/base.html` | 아티팩트와 마지막으로 맞춘 시점의 `index.html` |
| `artifact/sync.sh` | 원본의 변경분만 `artifact/index.html`에 3-way 병합 |

## 수정할 때 순서
1. `index.html` 수정 → 한 장 인쇄 등 확인
2. `bash artifact/sync.sh`
3. 한 번에 commit & push (`main`) → Netlify 자동 배포
4. `artifact/index.html`을 같은 아티팩트에 다시 게시 (`vendor/*`는 아티팩트에 이미 있으므로 페이지 파일만 게시)

## 참고
- `vendor/`(OCR 엔진·한글/영문 데이터, 약 15MB)는 저장소에 두지 않고 아티팩트에만 있다.
- 충돌이 나면 스크립트가 알려 준다. 아티팩트 전용 줄(제목/스타일 상단, 인쇄 버튼, OCR 로딩부)을 건드린 경우다.
