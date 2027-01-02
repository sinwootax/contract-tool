import re
s=open('../../consult.html',encoding='utf-8').read()
g=lambda a,b:s[s.index(a):s.index(b,s.index(a))+len(b)]
head=s[:s.index('<title>')]
css=g('/* ===== 신우 공통 디자인','/* ===== 공통 디자인 끝 ===== */')
logo=re.search(r'<img class="u-logo"[^>]*>',s).group()
fonts=re.search(r'<link rel="stylesheet" href="https://fonts[^>]*>',s).group()
early=re.search(r'<script>try\{var t=localStorage[^\n]*</script>',s).group()
mob=s[s.index('<script>\n/* 휴대폰 저장·인쇄 (mobile-export)'):]; mob=mob[:mob.index('</script>')+9]
theme=s[s.index('<script>\n/* 밝은/어두운'):]; theme=theme[:theme.index('</script>')+9]
page=open('page.html',encoding='utf-8').read()
for k,v in {'%%HEAD%%':head,'%%FONTS%%':fonts,'%%EARLY%%':early,'%%CSS%%':css,'%%LOGO%%':logo,'%%ENGINE%%':open('engine.js',encoding='utf-8').read().split("if(typeof module")[0],'%%ROSTER%%':open('roster.js',encoding='utf-8').read().split('if(typeof module')[0],'%%TPL%%':__import__('base64').b64encode(open('template.xlsx','rb').read()).decode(),'%%MOBILE%%':mob,'%%THEME%%':theme}.items():
    assert page.count(k)==1,k; page=page.replace(k,v)
open('../../employ.html','w',encoding='utf-8').write(page); print(len(page))
