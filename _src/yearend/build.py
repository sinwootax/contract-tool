import re,html
# *굵게*  {2026년에 바뀐 내용}
def m(s):
    s=s.replace(' × ','\u00a0×\u00a0'); s=html.escape(s,quote=False); s=re.sub(r'\*(.+?)\*',r'<b>\1</b>',s); return re.sub(r'\{(.+?)\}',r'<em>\1</em>',s).replace('100㎡','<span style="white-space:nowrap">100㎡</span>')
S=[
('pay','총급여 · 비과세',[
 ('총급여액',"""급여·임금·상여·수당, 판공비·장학금 등 급여 성격의 대가
법인세법상 상여처분금액
퇴직소득이 아닌 퇴직 관련 소득
비과세소득은 뺀다""",''),
 ('실비변상·식대',"""자가운전보조금, 교원 등 연구보조비, 지급규정에 따른 여비
식사를 제공받지 않는 식대""",'각 월 20만원'),
 ('생산직 초과근로수당',"""생산직 등의 연장·야간·휴일수당 (광산·일용근로자는 전액)
{월정액급여 260만원 이하이고 전년 총급여 3,700만원 이하}""",'연 240만원'),
 ('보육수당·출산지원금',"""보육수당 | 6세 이하(1월 1일 기준) {자녀 1명당} 월 20만원
출산지원금 | 출생 후 2년 안에 2회까지 전액""",''),
 ('육아휴직',"""고용보험 급여는 전액
사립학교 사무직원{·특례 적용 교직원} 수당은
{1~3개월 | 월 250만원}
{4~6개월 | 월 200만원}
{7개월부터 | 월 160만원}""",''),
 ('국외근로',"""국외 근로소득 | 월 100만원
원양·외항선원, 국외 건설현장(설계·감리 포함) | 월 500만원""",''),
 ('직무발명보상금','재직 중 받는 보상금 (퇴직 후 받으면 기타소득)','연 700만원'),
 ('임직원 할인',"""자사·계열사 제품을 근로자 본인이 할인받은 금액
시가의 20%와 연 240만원 중 큰 금액까지""",'MAX(20%, 240만원)'),
 ('스톡옵션','*벤처기업*에서 받은 주식매수선택권 행사이익','연 2억, 누적 5억원')]),
('ded','근로소득공제',[
 ('총급여별 공제액',"""500만원 이하 | 70%
1,500만원 이하 | 350만원 + 500만원 초과분 40%
4,500만원 이하 | 750만원 + 1,500만원 초과분 15%
1억원 이하 | 1,200만원 + 4,500만원 초과분 5%
1억원 초과 | 1,475만원 + 1억원 초과분 2%""",'2,000만원'),
 ('일용근로자','(일급 − 15만원) × 6% × 45%가 세액','')]),
('per','인적공제',[
 ('기본공제',"""본인, 배우자 | 나이 무관
직계존속 | 60세 이상 (1966.12.31. 이전 출생)
직계비속·입양자 | 20세 이하 (2006.1.1. 이후 출생)
형제자매 | 20세 이하 또는 60세 이상
기초생활수급자
위탁아동 | 6개월 이상 기른 18세 미만 (보호 연장 20세 이하)""",'1명당 150만원'),
 ('소득·나이 요건',"""본인을 뺀 전원 연 소득금액 100만원 이하 (근로소득만 있으면 총급여 500만원 이하)
장애인은 나이 제한 없음
배우자의 형제자매는 되고, 형제자매의 배우자(제수·형수 등)는 안 됨
자녀 부부가 모두 장애인이면 그 배우자도 됨""",''),
 ('추가공제',"""경로우대 | 100만원, 70세 이상 (1956.12.31. 이전 출생)
장애인 | 200만원
부녀자 | 50만원, 종합소득금액 3,000만원 이하
한부모 | 100만원, 부녀자와 겹치면 한부모만""",'')]),
('spc','연금보험료 · 특별소득공제',[
 ('보험료',"""국민연금·공무원연금 등 공적연금 본인 부담분
건강보험·노인장기요양보험·고용보험 본인 부담분""",'전액'),
 ('① 주택마련저축',"""총급여 7,000만원 이하 무주택 세대주와 그 배우자
청약저축·주택청약종합저축 납입액(연 300만원까지) × 40%""",'①+② 400만원'),
 ('② 주택임차차입금',"""무주택 세대의 국민주택규모 임차 대출(대환 포함) 원리금 × 40%
개인에게 빌린 돈은 총급여 5,000만원 이하만""",'①+② 400만원'),
 ('③ 장기주택저당차입금',"""1주택 세대의 이자상환액 × 100%. 연말에 2주택 이상이면 제외
취득 당시 기준시가 | 2024년 이후 6억원 이하 (2019~2023년 5억, 2014~2018년 4억, 그 전 3억원 이하)
15년 이상, 고정금리이고 비거치식 | 2,000만원
15년 이상, 둘 중 하나 | 1,800만원
15년 이상, 기타 | 800만원
10년 이상, 둘 중 하나 | 600만원
2011년 이전 차입분은 종전 한도(600만~1,500만원)가 유리하면 종전 한도""",'①~③ 600만~2,000만원')]),
('cra','조특법 소득공제',[
 ('개인연금저축','2000.12.31. 이전 가입분 납입액 × 40%','72만원'),
 ('노란우산공제',"""사업소득금액 기준 (법인 대표는 총급여 8,000만원 이하일 때 근로소득금액)
4,000만원 이하 | 600만원
6,000만원 이하 | 500만원
1억원 이하 | 400만원
1억원 초과 | 200만원""",'200만~600만원'),
 ('벤처투자',"""간접투자(조합·신탁) | 10%
{벤처기업투자신탁(코스닥벤처펀드)은 1명당 연 2,000만원까지 투자액 인정}
직접투자·개인투자조합은 아래 비율
3,000만원까지 | 100%
5,000만원까지 | 초과분 70%
5,000만원 초과분 | 30%""",'종합소득금액의 50%'),
 ('신용카드 등',"""총급여 25%를 넘는 사용액만 공제
신용카드 | 15%
체크카드·현금영수증 | 30%
도서·신문·공연·영화·미술관·수영장·헬스장 | 30% (총급여 7,000만원 이하)
전통시장·대중교통 | 40%
수영장·헬스장은 이용료만(강습비 제외). 구분이 안 되면 전체의 50%
{직업능력개발훈련 수강료는 카드 공제에서 제외}""",''),
 ('　└ 카드 기본한도',"""총급여 7,000만원 이하 | 300만원, {자녀 1명 350만원, 2명 이상 400만원}
총급여 7,000만원 초과 | 250만원, {자녀 1명 275만원, 2명 이상 300만원}""",'250만~400만원'),
 ('　└ 카드 추가한도',"""총급여 7,000만원 이하 | 300만원 (전통시장·대중교통·문화체육)
총급여 7,000만원 초과 | 200만원 (전통시장·대중교통)""",'200만~300만원'),
 ('우리사주조합 출연금','조합원이 자사주를 사려고 조합에 출연한 금액','400만 / 벤처 1,500만원'),
 ('고용유지 중소기업',"""임금이 줄어든 상시근로자, 줄어든 임금의 50%
2026.12.31.까지""",'1,000만원'),
 ('국민성장펀드',"""{2026.5.12. 이후 전용계좌로 투자해 3년 이상 보유 (그 전에 팔면 14% 추징)}
{3,000만원까지 | 40%}
{5,000만원까지 | 초과분 20%}
{7,000만원까지 | 초과분 10%}
{직전 3년 안에 금융소득종합과세 대상이면 제외}""",'{1,800만원}'),
 ('청년형 장기펀드',"""2025.12.31.까지 가입한 사람만, 납입액(연 600만원까지) × 40%
공제 안 되는 해 | 총급여 8,000만원(종합소득 6,700만원) 초과
가입 후 3년 안에 해지하면 추징""",'240만원'),
 ('소득공제 종합한도',"""주택자금, 청약, 노란우산, 우리사주, 신용카드, 벤처 간접투자, {국민성장펀드}의 합계
벤처 직접투자·고용유지·청년형은 제외""",'2,500만원')]),
('crd','세액공제',[
 ('근로소득',"""산출세액 130만원 이하 | 55%
산출세액 130만원 초과 | 71만 5천원 + 초과분 30%""",''),
 ('　└ 근로소득 한도',"""총급여 3,300만원 이하 | 74만원
7,000만원 이하 | 74만~66만원
1.2억원 이하 | 66만~50만원
1.2억원 초과 | 50만~20만원""",'20만~74만원'),
 ('자녀',"""기본공제 대상 자녀·손자녀
{9세 이상, 2016.12.31. 이전 출생(2017년생 제외)}
1명 | 25만원
2명 | 55만원
3명부터 | 1명당 40만원 추가""",''),
 ('출산·입양',"""첫째 | 30만원
둘째 | 50만원
셋째 이상 | 70만원
2026년에 출산·입양 신고한 경우까지 (2027년부터 폐지)""",''),
 ('연금계좌',"""총급여 5,500만원(종합소득 4,500만원) 이하 | 15%
그 밖 | 12%
연금저축은 600만원까지""",'900만원'),
 ('　└ ISA 만기 전환',"""ISA 만기 후 60일 안에 연금계좌(연금저축·IRP)로 옮긴 금액의 10%를 공제 대상 납입액에 더함
공제율은 연금계좌와 같음(12%·15%). 900만원과 별도라 합쳐서 1,200만원까지""",'추가 300만원'),
 ('보험료',"""보장성보험 | 12%
장애인전용 보장성보험 | 15%""",'각 100만원'),
 ('의료비',"""총급여 3%를 넘는 금액만 공제
일반 | 15%
미숙아 등 | 20%
난임시술 | 30%
본인·65세 이상·장애인·6세 이하·건강보험 산정특례자는 한도 없음
산후조리원 출산 1회 200만원, 안경 1명당 50만원까지""",'그 외 700만원'),
 ('교육비 15%',"""본인(대학원 포함), 장애인 특수교육비 | 전액
대학생 | 900만원
초중고·취학 전 | 300만원
교복(중·고) 50만원, 체험학습 30만원까지. 수능응시료·대입전형료 포함
부모 등 직계존속은 제외 (장애인 특수교육비는 가능). 가족의 대학원은 제외
{직계비속 소득요건 폐지}
{9세 미만 또는 초등 2학년 이하의 예능학원·체육시설·청소년수련시설 체육시설 수강료 포함}""",'1명당 300만 / 900만원'),
 ('기부금 15%',"""1,000만원 초과분은 30%
특례기부금 | 소득금액의 100%까지
우리사주조합 | 30%까지
일반기부금 | 30%까지 (종교단체 10%), 노동조합비 포함
특례·일반은 10년 이월""",'소득금액 비율'),
 ('정치자금',"""10만원까지 | 100/110
10만원 초과분 | 15%
3,000만원 초과분 | 25%""",'소득금액 100%'),
 ('고향사랑기부금',"""10만원까지 | 100/110
{10만원 초과 20만원까지 | 40%}
20만원 초과분 | 15% (특별재난지역 30%)""",'연 2,000만원'),
 ('월세',"""총급여 5,500만원(종합소득 4,500만원) 이하 | 17%
총급여 8,000만원(종합소득 7,000만원) 이하 | 15%
국민주택규모(85㎡, 수도권·도시지역 밖 100㎡, {자녀 3명 이상 100㎡}) 이하 또는 기준시가 4억원 이하
{다른 시·군·구에 사는 세대주의 배우자도 가능(부부 합산)}""",'월세액 1,000만원'),
 ('표준세액공제',"""특별소득공제·특별세액공제·월세를 모두 신청하지 않은 근로자
정치자금·고향사랑·우리사주조합 기부금과는 중복 가능""",'13만원'),
 ('결혼','2024~2026년 혼인신고한 해, 생애 1회','50만원'),
 ('납세조합','납세조합이 원천징수한 근로소득세의 3%','100만원'),
 ('중소기업 취업자 감면',"""청년 | 5년간 90%, 15~34세 (병역기간 최대 6년 뺌)
60세 이상·장애인·경력단절근로자 | 3년간 70%
2026.12.31.까지 취업""",'연 200만원')]),
]
def cell(t):
    L=t.split('\n')
    if len(L)==1 and ' | ' not in t: return m(t)
    o=''
    for x in L:
        if ' | ' in x:
            r=x[0]=='{' and x[-1]=='}' and x.count('{')==1
            a,b=(x[1:-1] if r else x).split(' | ')
            if r: a,b='{'+a+'}','{'+b+'}'
            o+=f'<li class="kv"><span>{m(a)}</span> <b>{m(b)}</b></li>'
        else: o+=f'<li>{m(x)}</li>'
    return f'<ul>{o}</ul>'
s=open('../../rates.html',encoding='utf-8').read()
def g(a,b): i=s.index(a); return s[i:s.index(b,i)+len(b)]
css=g('/* ===== 신우 공통 디자인','/* ===== 공통 디자인 끝 ===== */')
body=''
for id,t,rows in S:
    body+=f'<tbody id="{id}"><tr class="sh"><th colspan="3">{t}</th></tr>'+''.join(f'<tr{" class=s2" if a.startswith("　") else ""}><th scope="row">{m(a) if a[0]!="　" else "<i>　└ </i>"+m(a[3:])}</th>'+(f'<td>{cell(b)}</td><td class="l">{m(c)}</td>' if c else f'<td colspan="2">{cell(b)}</td>')+'</tr>' for a,b,c in rows)+'</tbody>'
page=f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
{re.search(r'<link rel="icon"[^>]*>',s).group()}
<title>2026년 귀속 연말정산 한 장 요약</title>
{re.search(r'<link rel="preconnect"[^>]*>',s).group()}{re.search(r'<link rel="stylesheet" href="https://fonts[^>]*>',s).group()}
<script>try{{var t=localStorage.getItem("sinwoo-links-theme");if(t)document.documentElement.setAttribute("data-theme",t)}}catch(e){{}}</script>
<style>
{css}
:root{{--chg:#c5221f}}[data-theme=dark]{{--chg:#ff9a92}}@media screen and (prefers-color-scheme:dark){{:root:not([data-theme=light]){{--chg:#ff9a92}}}}
.u-top{{padding:9px 24px;gap:8px 22px}}.u-logo{{flex:none;width:34px;height:34px;box-sizing:border-box;padding:2px;border-radius:50%;background:#fff}}.u-actions .u-btn{{height:36px;padding:0 13px;font-size:13px}}
.main{{flex:1;min-height:0;overflow-y:auto;padding:16px 24px 60px}}.in{{max-width:1180px;margin:0 auto}}
.bar{{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 12px}}.bar input{{width:260px;height:36px;padding:0 11px;border:1px solid var(--u-field);border-radius:8px;background:var(--u-surface);color:var(--u-ink);font-size:13.5px}}.bar label{{display:flex;align-items:center;gap:7px;font-size:13px;cursor:pointer}}.bar label input{{width:16px;height:16px;margin:0;accent-color:var(--u-accent)}}.bar p{{margin:0 0 0 auto;font-size:12.5px;color:var(--chg);font-weight:600}}
h2.pt{{display:none}}
table{{width:100%;border-collapse:collapse;background:var(--u-surface);border:1px solid var(--u-line);font-size:13.5px;line-height:1.55}}col.a{{width:172px}}col.c{{width:178px}}
th,td{{padding:6px 11px;border:1px solid var(--u-line);text-align:left;vertical-align:middle;word-break:keep-all;overflow-wrap:anywhere}}tbody th{{font-weight:600}}.s2 th{{font-weight:500;color:var(--u-muted)}}
.sh th{{background:var(--u-tint);color:var(--u-accent);font:700 14.5px/1.4 var(--u-serif);padding:7px 11px}}td.l{{font-weight:600;text-align:center;font-variant-numeric:tabular-nums}}
td ul{{margin:0;padding:0;list-style:none}}td li{{position:relative;padding:1.5px 0 1.5px 13px}}td li::before{{content:"";position:absolute;left:1px;top:.82em;width:4px;height:4px;border-radius:50%;background:var(--u-accent);opacity:.45}}.kv{{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:0 14px}}.kv b{{font-weight:600}}thead th{{font-size:12.5px;font-weight:500;color:var(--u-muted);padding:5px 11px}}th.l{{text-align:center}}th i{{font-style:normal}}em{{font-style:normal;font-weight:600;color:var(--chg)}}.end{{margin:12px 2px 0;font-size:12.5px;line-height:1.7;color:var(--u-muted);word-break:keep-all}}.none{{padding:40px;text-align:center;color:var(--u-muted)}}
@media screen and (max-width:960px){{.kv{{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:0 10px}}.u-top{{padding:9px 14px}}.main{{padding:12px 12px 40px}}.bar input[type=search]{{width:100%;height:44px;font-size:16px}}.bar p{{margin:0}}table,tbody,tr,th,td{{display:block}}colgroup,thead,tbody th i{{display:none!important}}table{{border:0;background:none}}tr:not(.sh){{display:flex;flex-direction:column;gap:6px;margin:0 0 10px;padding:12px 14px;border:1px solid var(--u-line);border-radius:10px;background:var(--u-surface)}}th,td{{padding:0;border:0}}tbody th{{font-size:14.5px;line-height:1.45}}.sh th{{margin:20px 0 10px;border-radius:8px;padding:8px 14px;font-size:15px}}td li{{padding-top:2px;padding-bottom:2px}}td:not(.l):not(:has(ul)){{position:relative;padding:2px 0 2px 13px}}td:not(.l):not(:has(ul))::before{{content:"";position:absolute;left:1px;top:.86em;width:4px;height:4px;border-radius:50%;background:var(--u-accent);opacity:.45}}td.l{{display:flex;gap:10px;justify-content:space-between;margin-top:2px;padding-top:8px;border-top:1px solid var(--u-line);text-align:right;color:var(--u-accent)}}td.l:empty{{display:none}}td.l::before{{content:"한도·금액";flex:none;font-weight:400;color:var(--u-muted)}}}}
@media screen and (max-width:960px){{@supports(grid-template-columns:subgrid){{td ul{{display:grid;grid-template-columns:fit-content(54%) minmax(0,1fr);column-gap:14px}}td li{{grid-column:1/-1}}.kv{{grid-template-columns:subgrid;gap:0 14px}}}}}}
@media screen and (min-width:660px) and (max-width:960px){{.main{{padding:14px 16px 40px}}.bar input[type=search]{{width:260px;height:40px;font-size:14px}}.bar p{{margin-left:auto}}tbody{{columns:2;column-gap:12px}}.sh{{column-span:all}}tr:not(.sh){{break-inside:avoid}}}}
@media(max-width:400px){{.u-top{{padding:8px 12px}}.u-logo{{width:28px;height:28px}}.u-brand{{gap:7px!important}}.u-brand h1{{font-size:14px!important}}.u-actions .u-btn{{height:34px;padding:0 8px!important;font-size:12px}}}}
@media(max-width:330px){{.u-logo{{display:none}}}}
@media(max-width:560px){{.u-top{{flex-wrap:nowrap;gap:10px}}.u-brand{{flex:1;min-width:0;gap:9px}}.u-actions{{flex:none;width:auto;margin-left:auto;flex-wrap:nowrap;gap:6px}}.u-actions .u-btn{{flex:none;padding:0 10px;white-space:nowrap}}.u-brand h1{{font-size:15px;line-height:1.3;word-break:keep-all;white-space:normal;text-wrap:balance}}.u-brand p{{display:none}}}}
@page{{size:A4;margin:5mm 7mm}}
@media print{{.bar,.u-top{{display:none!important}}.u-app{{height:auto!important}}.main{{overflow:visible!important;padding:0!important}}.in{{max-width:none}}h2.pt{{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 1.6mm;font:700 13.5pt/1.2 var(--u-serif)}}h2.pt small{{font:600 8pt/1 var(--u-sans);color:#c5221f}}table{{font-size:7.2pt;line-height:1.2;border-color:#999}}thead{{display:none}}td ul{{display:flex;flex-wrap:wrap;gap:0 2.2mm}}td li,td li.kv{{display:block;padding:0 0 0 1.7mm}}td li::before{{left:0;top:.5em;width:.7mm;height:.7mm;opacity:1;-webkit-print-color-adjust:exact;print-color-adjust:exact}}.kv b{{font-weight:500}}col.a{{width:27mm}}col.c{{width:30mm}}td.l{{padding-left:.3mm;padding-right:.3mm;letter-spacing:-.02em}}th,td{{padding:.22mm 1.2mm;border-color:#aaa}}.sh th{{padding:.35mm 1.2mm;font-size:7.8pt;line-height:1.2;-webkit-print-color-adjust:exact;print-color-adjust:exact}}em{{color:#c5221f!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}tr{{break-inside:avoid}}.end{{margin:1.2mm 0 0;font-size:6.8pt;line-height:1.35}}}}
</style></head>
<body class="u-app">
<header class="u-top"><div class="u-brand">{re.search(r'<img class="u-logo"[^>]*>',s).group()}<div><h1>2026년 귀속 연말정산 한 장 요약</h1><p>신우세무회계사무소</p></div></div><div class="u-actions"><button type="button" class="u-btn" id="themeBtn">어두운 화면</button><button type="button" class="u-btn pri" onclick="window.print()">인쇄</button></div></header>
<main class="main"><div class="in"><div class="bar"><input type="search" id="q" placeholder="찾기 (예: 월세, 자녀, 카드)" aria-label="찾기"><label><input type="checkbox" id="only"> 2026년에 바뀐 것만</label><p>붉은 글씨는 2026년에 바뀐 부분입니다</p></div>
<h2 class="pt"><span>2026년 귀속 연말정산 한 장 요약</span><small>붉은 글씨: 2026년에 바뀐 부분</small></h2>
<table id="tb"><colgroup><col class="a"><col><col class="c"></colgroup><thead><tr><th>항목</th><th>내용</th><th class="l">한도·금액</th></tr></thead>{body}</table><p class="none" id="none" hidden>찾는 내용이 없습니다.</p>
<p class="end">국세청 「2026년 원천징수의무자를 위한 연말정산 신고안내」(2026년 12월)와 대조해 고쳤습니다(2027.1.1.). 요건을 줄여 적었으니 애매한 경우는 안내서 본문을 확인하세요.</p></div></main>
<script>
(function(){{var q=document.getElementById('q'),o=document.getElementById('only'),n=document.getElementById('none');
function f(){{var v=q.value.replace(/\\s/g,'').toLowerCase(),any=0;[].forEach.call(document.querySelectorAll('#tb tbody'),function(b){{var h=b.rows[0],hit=v&&h.textContent.replace(/\\s/g,'').indexOf(v)>=0,c=0;[].forEach.call(b.rows,function(r,i){{if(!i)return;var ok=(!v||hit||r.textContent.replace(/\\s/g,'').toLowerCase().indexOf(v)>=0)&&(!o.checked||r.querySelector('em'));r.hidden=!ok;r.style.display=ok?'':'none';if(ok)c++}});b.style.display=c?'':'none';any+=c}});n.hidden=!!any}}
q.oninput=f;o.onchange=f}})();
</script>
{g('<script>'+chr(10)+'/* 밝은/어두운','</script>')}
</body></html>'''
open('../../yearend.html','w',encoding='utf-8').write(page); print(len(page))
