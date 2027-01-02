#!/bin/sh
# 원본(_src)을 고친 뒤 화면 파일을 다시 만든다. 검산이 하나라도 틀리면 멈춘다.
# 사용: sh _src/build.sh   (저장소 맨 위 폴더에서)
set -e
cd "$(dirname "$0")"
run(){ out=$(cd "$1" && node test.js); echo "$1: $(echo "$out" | tail -1)"; if echo "$out" | grep -q "BAD"; then echo "$out" | grep BAD; echo "중단: $1 검산이 틀렸습니다"; exit 1; fi; }
run rates; run employ; run bookkeeping
for d in employ bookkeeping rates yearend checklist; do (cd $d && python3 build.py >/dev/null) && echo "만듦: $d.html"; done
for f in employ bookkeeping rates yearend checklist startup; do python3 - "../$f.html" <<'P'
import re,sys,subprocess,tempfile,os
s=open(sys.argv[1],encoding='utf-8').read()
for a,b in re.findall(r'<script([^>]*)>(.*?)</script>',s,re.S):
    if 'src=' in a or 'type=' in a or not b.strip(): continue
    t=tempfile.NamedTemporaryFile('w',suffix='.js',delete=False,encoding='utf-8');t.write(b);t.close()
    r=subprocess.run(['node','--check',t.name],capture_output=True,text=True);os.unlink(t.name)
    if r.returncode: sys.exit('중단: '+sys.argv[1]+' 스크립트 오류\n'+r.stderr[:400])
P
done
echo "완료"
