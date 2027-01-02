import re
s=open('../../bookkeeping.html',encoding='utf-8').read()
def g(a,b): i=s.index(a); return s[i:s.index(b,i)+len(b)]
early='<script>try{var t=localStorage.getItem("sinwoo-links-theme");if(t)document.documentElement.setAttribute("data-theme",t)}catch(e){}</script>'
f=re.search(r'<link rel="stylesheet" href="https://fonts[^>]*>',s).group()
p=open('page.html',encoding='utf-8').read()
for k,v in {'%%ICON%%':re.search(r'<link rel="icon"[^>]*>',s).group(),'%%FONTS%%':'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'+f+early,'%%CSS%%':g('/* ===== 신우 공통 디자인','/* ===== 공통 디자인 끝 ===== */') if '/* ===== 공통 디자인 끝 ===== */' in s else '','%%LOGO%%':re.search(r'<img class="u-logo"[^>]*>',s).group(),'%%DATA%%':open('data.js',encoding='utf-8').read(),'%%CALC%%':open('calc.js',encoding='utf-8').read(),'%%CALCUI%%':open('calcui.js',encoding='utf-8').read(),'%%THEME%%':g('<script>\n/* 밝은/어두운','</script>')}.items():
    assert p.count(k)==1 and v,k; p=p.replace(k,v)
open('../../rates.html','w',encoding='utf-8').write(p); print(len(p))
