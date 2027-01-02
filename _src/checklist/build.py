import re,json
# (제목, 설명, 표시)  표시: n=국세청이 추징·실수 사례로 든 것, c=2026년 귀속부터 바뀐 것
D=[
('vat','부가세','부가가치세 확정신고','2026년 2기 확정 · 2027.1.25.(월)까지',[
('매출',[
('세금계산서 매출 대조','홈택스 전자세금계산서 합계와 장부가 맞는지 대조. 12월분을 1월 10일까지 발급한 것과 수정세금계산서도 확인',''),
('카드·현금영수증·플랫폼 매출','배달앱·오픈마켓·PG 정산자료까지 합산. 세금계산서를 발급한 카드 결제분은 두 번 잡지 않기',''),
('현금·계좌이체 매출','사업용이 아닌 통장으로 받은 대금도 포함했는지 통장으로 확인','n'),
('임대보증금 간주임대료','보증금 × 3.1% × 일수 ÷ 365. 과세표준이 임대공급가액명세서 합계보다 적으면 전자신고가 막힘',''),
('차량·비품 등 고정자산 매각','매입세액을 공제받지 못한 승용차도 팔 때는 과세(면세사업에만 쓴 자산은 제외)',''),
('간주공급','폐업할 때 남은 재고·자산, 직원·가족에게 무상 제공, 면세사업으로 돌려 쓴 재화',''),
('영세율 첨부서류','수출실적명세서, 내국신용장·구매확인서, 외화입금증명서 등. 빠뜨리면 과세표준의 0.5% 가산세',''),
('예정신고 누락분','예정 때 빠진 매출·매입을 확정신고서 예정신고누락분 칸에 기재',''),
('면세수입금액','겸업자는 면세매출과 계산서 발급분을 면세사업 수입금액 칸에 기재','')]),
('매입 · 불공제',[
('승용차 구입·렌트·주유·수리','개별소비세 대상 승용차는 불공제. 경차, 9인승 이상, 화물차는 공제 가능. 운수·렌트업 등이 직접 영업에 쓰는 차는 예외',''),
('가사·사업무관 지출','사업용 카드로 쓴 개인 지출, 대표 개인 자문료 등은 불공제','n'),
('기업업무추진비(접대비)','거래처 선물·식사는 세금계산서를 받았어도 불공제',''),
('토지·면세사업 관련','토지 중개·조성비, 분양대행수수료 중 토지분, 학원·병의원 등 면세사업에 쓰는 매입','n'),
('공통매입세액 안분·정산','과세·면세 겸업이면 예정분까지 확정 때 정산. 면세비율이 5%p 이상 달라진 감가상각자산은 재계산',''),
('카드 매입 중복','세금계산서를 받은 거래, 사업용 카드와 그 밖의 카드 명세에 같은 금액이 두 번 들어갔는지','n'),
('카드로 사도 공제 안 되는 곳','면세사업자, 세금계산서를 발급하지 못하는 간이과세자, 항공·KTX·택시, 미용실, 입장권 등',''),
('사업용 카드 등록 (개인)','홈택스 등록 이력이 없으면 사업용 신용카드 칸에 금액을 넣을 수 없음','c'),
('늦게 받은 세금계산서','확정신고기한까지 받았으면 공제하고 지연수취 가산세 0.5%',''),
('사업자등록 전 매입','과세기간이 끝난 뒤 20일 안에 등록을 신청했으면 그 과세기간 매입분은 공제','')]),
('공제 · 세액',[
('의제매입세액 공제율','개인 음식점 8/108(과세표준 2억원 이하 9/109), 법인 음식점 6/106. 간이과세자는 제외',''),
('의제매입세액 한도','개인 음식점은 과세표준 1억 이하 75%, 2억 이하 70%, 초과 60%. 법인은 50%. 음식점은 계산서·카드 증빙이 있어야 함',''),
('카드매출 세액공제','개인만 1.3%, 연 1,000만원 한도에서 1기에 공제받은 금액 빼기. 직전 연도 공급가액 10억원 초과 사업장은 제외',''),
('대손세액공제','부도·파산·소멸시효 완성 등 대손이 확정된 매출채권 × 10/110. 확정신고 때만 가능',''),
('예정고지·예정신고 세액','예정고지세액과 예정신고 미환급세액을 빼지 않으면 이중 납부',''),
('전자신고세액공제','5,000원 (종전 1만원). 영세사업자 추가공제 시행령이 나왔는지 신고 전에 확인','c'),
('과세유형 전환','간이 → 일반은 재고매입세액 공제, 일반 → 간이는 재고납부세액 가산','')]),
('가산세 · 제출',[
('세금계산서 가산세','미발급 2%, 지연발급 1%, 전자 지연전송 0.3%·미전송 0.5%',''),
('업종별 명세서','부동산임대공급가액명세서, 현금매출명세서(전문직·예식장·부동산중개 등). 미제출은 1%',''),
('환급 신고','건물등감가상각자산취득명세서와 환급계좌. 시설투자·영세율은 조기환급 표시',''),
('납부','부가세는 분납이 없음. 어려우면 납부기한 연장을 따로 신청. 총괄납부·사업자단위 여부도 확인','')]),
]),
('corp','법인세','법인세 신고','2026 사업연도(12월 결산) · 2027.3.31.(수)까지, 성실신고확인 법인 4.30.까지',[
('수입금액 · 결산',[
('부가세 신고와 수입금액 대조','차이는 고정자산 매각, 간주임대료, 선수금 등으로 설명되는지 조정후수입금액명세서에 기재',''),
('이자수익과 원천납부세액','이자는 세전 금액으로 잡고, 원천징수된 법인세와 지방소득세를 각각 공제',''),
('보조금·지원금·보험금','고용지원금, 국고보조금, 보험차익이 빠지지 않았는지 통장으로 확인',''),
('전기 유보 추인','전기 자본금과적립금조정명세서(을) 잔액을 당기 조정에 반영. 전기 말과 당기 초 금액 일치',''),
('결산에 넣어야 인정되는 비용','감가상각비, 대손충당금, 회수불능 채권 등은 장부에 반영해야 손금',''),
('감가상각의제','감면을 받는 법인은 상각비를 덜 잡아도 상각한 것으로 봄',''),
('세금·벌과금','법인세·지방소득세, 가산세, 벌금·과태료를 비용으로 처리했으면 손금불산입','')]),
('비용 세무조정',[
('업무용승용차','임직원 전용보험 미가입은 전액 부인. 운행기록부가 없으면 1대 연 1,500만원, 감가상각비는 연 800만원까지. 임대업이 주업인 소규모 법인은 500만·400만원','n'),
('8천만원 이상 승용차 번호판','2024년 이후 취득·리스·렌트한 차에 연두색 번호판을 달지 않으면 전액 부인',''),
('가지급금 인정이자·지급이자','가중평균차입이자율이 원칙. 당좌대출이자율(4.6%)을 고르면 3개 사업연도 계속 적용. 연말에만 갚았다 다시 빌린 것도 확인','n'),
('법인카드 사적 사용','가족 사용, 휴일·자택 근처, 상품권·골프 등은 손금불산입하고 상여 처분','n'),
('기업업무추진비 한도','중소기업 3,600만원(일반 1,200만원) + 수입금액 비율. 3만원 초과 비적격 증빙과 임직원 개인카드분은 전액 부인',''),
('대표·가족 인건비','실제 근무하지 않은 가족 급여, 정관·주총 기준을 넘는 임원 상여와 퇴직금','n'),
('인건비와 지급명세서 대조','급여·일용·사업소득 비용이 제출한 지급명세서 합계와 맞는지',''),
('3만원 초과 지출 증빙','세금계산서·계산서·카드·현금영수증이 없으면 손금이어도 가산세 2%',''),
('대손금','소멸시효, 부도 6개월(1,000원 남김), 중소기업 외상매출금 2년 경과 등 요건. 특수관계인 대여금은 대손 불가',''),
('대표·특수관계인 특허권 매입','거래가액과 실제 개발자를 확인. 가지급금과 상계했으면 특히 주의','n')]),
('공제 · 감면',[
('중소기업·소기업 판정','업종별 매출 기준. 수도권 중기업은 특별세액감면 대상이 아님(일부 출판업 제외). 본점이 수도권이면 전체를 수도권으로 봄','n'),
('특별세액감면 한도','1억원. 상시근로자가 줄었으면 1명당 500만원씩 뺌','n'),
('감면 대상 소득','이자수익, 고정자산 처분이익, 비감면 업종 소득을 빼고 계산(구분경리)',''),
('창업감면 요건','실제 사업장이 과밀억제권역 밖인지(공유오피스 주의), 폐업 후 재개업·법인전환·사업승계는 창업이 아님','n'),
('통합고용세액공제 계산','2026년 증가분은 1~3년차 금액이 다른 새 규정. 지점은 실제 근무지로 수도권·지방을 나눔','c'),
('종전 고용공제 사후관리','2024·2025년 증가분은 종전 규정이라 인원이 줄면 추가 납부. 최대주주 가족·임원·1년 미만 계약은 인원에서 제외','c'),
('중복 적용','특별세액감면 + 통합고용은 가능, 감면 + 통합투자는 하나만. 2025년 이후 창업분은 창업감면과 통합고용도 하나만',''),
('이월결손금·이월세액공제','경정청구·수정신고로 바뀐 금액 반영. 결손금은 15년(2019년 이전분 10년), 중소기업 외는 소득의 80%까지','n'),
('최저한세와 농어촌특별세','중소기업 최저한세 7%. 통합고용·통합투자 공제액은 농특세 20%. 최저한세 대상부터 먼저 공제','n')]),
('세액 · 제출',[
('2026년 세율','10·20·22·25%로 1%p 올랐음. 임대업이 주업인 소규모 법인 등은 200억원까지 20%','c'),
('사업연도 1년 미만','신설·결산기 변경 법인은 과세표준을 12개월로 환산해 세율 적용','n'),
('중간예납·원천납부','8월 중간예납세액과 수시부과세액을 기납부로 차감',''),
('주식등변동상황명세서','증자·양도·상속이 있었으면 제출. 빠지면 액면금액의 1%',''),
('필수 첨부서류','재무상태표·손익계산서·이익잉여금처분계산서·세무조정계산서가 없으면 무신고로 봄',''),
('전자신고세액공제','1만원 (종전 2만원). 시행령 후속 개정이 있는지 확인','c'),
('분납','납부세액 1,000만원 초과. 1개월 안, 중소기업은 2개월 안',''),
('법인지방소득세','4월 30일까지 위택스에 따로 신고. 사업장이 여러 시·군·구면 안분명세서 첨부','')]),
]),
('inc','소득세','종합소득세 신고','2026년 귀속 · 2027.5.31.(월)까지, 성실신고확인대상 6.30.까지',[
('합산할 소득',[
('근로소득','두 곳 이상 근무하거나 중도퇴사했으면 모두 합산. 연말정산한 근로소득도 사업소득과 합산',''),
('3.3% 사업소득·플랫폼 수입','홈택스 지급명세서를 모두 조회. 배달·강의·유튜브·중개 수수료 등',''),
('금융소득','이자·배당 합계 2,000만원 초과, 국내에서 원천징수하지 않은 해외 이자·배당',''),
('기타소득·연금','기타소득금액 300만원 초과. 사적연금 연 1,500만원 초과는 15% 분리과세와 비교. 공적연금은 합산',''),
('주택임대소득','2,000만원 이하도 신고 대상(분리과세 14% 선택). 보증금은 3주택 이상이고 합계 3억원 초과, 또는 기준시가 12억원 초과 주택 2채이고 합계 12억원 초과면 과세','c'),
('공동사업','지분율대로 나누고 공동사업자별 분배명세서 첨부','')]),
('수입금액 · 기장',[
('부가세·면세 신고와 대조','부가세 과세표준, 2월 사업장현황신고 금액과 비교',''),
('카드매출 세액공제액 등','부가세에서 공제받은 카드매출 세액공제, 보조금·장려금도 수입금액에 포함',''),
('사업용 차량·비품 처분','복식부기의무자는 차량 등 유형자산 양도가액을 수입금액에, 장부가액을 경비에 반영',''),
('기장의무 판정','직전 연도 수입금액 기준. 복식부기의무자가 추계로 신고하면 무신고로 봄. 간편장부도 추계면 무기장 20%(소규모 제외)',''),
('성실신고확인대상','해당 연도 수입금액 도소매 15억, 제조·음식 7.5억, 임대·서비스 5억원 이상. 확인서 미제출은 가산세',''),
('사업용계좌','복식부기의무자가 신고하지 않으면 0.2% 가산세와 감면 배제','')]),
('필요경비',[
('대표 본인 지출','본인 급여·식대는 경비가 아님. 국민연금은 소득공제, 건강보험료는 경비',''),
('가사 지출','집 관리비, 가족 외식, 개인 보험료, 자녀 학원비 등을 카드 내역에서 제외',''),
('업무용승용차 2대째부터','전용보험이 없으면 1대 초과분은 전액 부인(2025년까지는 50%)','c'),
('승용차 한도','복식부기의무자는 운행기록부가 없으면 1대 연 1,500만원, 감가상각비 연 800만원. 명세서 미제출 1%',''),
('인건비','원천세 신고와 지급명세서가 있어야 안전. 가족 급여는 실제 근무와 이체 내역 확인',''),
('초과인출금 이자','부채가 사업용 자산보다 많으면 그만큼의 대출이자는 경비 부인',''),
('경조사비·접대비','경조사비는 건당 20만원까지 청첩장 등으로. 접대비는 3만원 초과면 적격증빙 필요',''),
('기부금','사업소득만 있으면 세액공제가 아니라 필요경비로 반영','')]),
('소득공제 · 세액공제',[
('부양가족 요건','소득금액 100만원(근로만 있으면 총급여 500만원) 이하. 형제·맞벌이 중복, 2025년 이전 사망자 제외','n'),
('사업자가 못 받는 공제','근로소득이 없으면 보험료·의료비·교육비·신용카드 공제 불가. 성실신고확인서를 낸 사업자 등은 의료비·교육비·월세 가능',''),
('노란우산·연금계좌','노란우산은 사업소득금액별 한도. 연금저축 600만원, 퇴직연금 합쳐 900만원',''),
('결혼·자녀 세액공제','2026년 혼인신고 50만원(생애 1회), 8세 이상 자녀, 출산·입양',''),
('이월결손금','전기 잔액 확인. 상가 임대 결손금은 상가 임대소득에서만 공제','')]),
('감면 · 세액',[
('특별세액감면·창업감면','업종·지역·규모 요건, 둘 중 하나만. 기한 후 신고이거나 현금영수증 의무가입자가 가입하지 않았으면 감면 배제',''),
('통합고용세액공제','2026년 증가분은 새 규정, 2024·2025년분은 종전 사후관리. 대표 배우자·직계존비속은 인원 제외','c'),
('기장세액공제','간편장부대상자가 복식부기로 신고하면 산출세액의 20%, 100만원까지',''),
('성실신고 확인비용','비용의 60%, 120만원까지 세액공제',''),
('최저한세·농특세','사업소득 산출세액의 35%(3,000만원 초과분 45%). 통합고용·통합투자 공제액은 농특세 20%',''),
('기납부세액','11월 중간예납, 3.3%·근로·금융 원천징수 세액을 모두 차감',''),
('전자신고세액공제','1만원 (종전 2만원). 시행령 후속 개정이 있는지 확인','c'),
('분납·개인지방소득세','1,000만원 초과는 2개월 안 분납. 지방소득세는 위택스로 따로 신고해야 끝','')]),
]),
]
s=open('../../rates.html',encoding='utf-8').read()
def g(a,b): i=s.index(a); return s[i:s.index(b,i)+len(b)]
css=g('/* ===== 신우 공통 디자인','/* ===== 공통 디자인 끝 ===== */')
J=[dict(id=i,t=t,h=h,p=p,s=[[n,[list(r) for r in rows]] for n,rows in secs]) for i,t,h,p,secs in D]
for d in J:
    k=[r[0] for x in d['s'] for r in x[1]]; assert len(k)==len(set(k)); print(d['t'],len(k))
CSS='''
.u-logo{flex:none;width:34px;height:34px;box-sizing:border-box;padding:2px;border-radius:50%;background:#fff}.u-top{padding:9px 24px;gap:8px 22px}.u-actions .u-btn{height:36px;padding:0 13px;font-size:13px}
.main{flex:1;min-height:0;overflow-y:auto;padding:16px 24px 60px}.in{max-width:1180px;margin:0 auto}
.hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 14px;margin:0 0 12px}.hd h2{margin:0;font:700 19px/1.4 var(--u-serif)}.hd p{margin:0;color:var(--u-muted);font-size:13px;word-break:keep-all}
.bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 6px}.bar input[type=text]{width:220px;height:38px;padding:0 11px;border:1px solid var(--u-field);border-radius:8px;background:var(--u-surface);color:var(--u-ink);font-size:14px}.bar input.w{width:120px}.bar label{display:flex;align-items:center;gap:7px;min-height:38px;font-size:13px;cursor:pointer}.bar label input{width:17px;height:17px;margin:0;accent-color:var(--u-accent)}.bar .u-btn{height:38px;font-size:13px}
.cnt{margin:0 0 0 auto;font-size:13.5px;font-variant-numeric:tabular-nums}.cnt b{color:var(--u-accent);font-size:16px}
.sec{margin:16px 0 0;border:1px solid var(--u-line);border-radius:10px;overflow:hidden;background:var(--u-surface)}.sec h3{display:flex;justify-content:space-between;align-items:center;margin:0;padding:8px 14px;background:var(--u-tint);color:var(--u-accent);font:700 14.5px/1.4 var(--u-serif)}.sec h3 span{font:500 12.5px/1 var(--u-sans);font-variant-numeric:tabular-nums}
.r{display:grid;grid-template-columns:230px minmax(0,1fr) auto;gap:2px 16px;align-items:center;padding:8px 14px;border-top:1px solid var(--u-line)}.r>b{font-weight:600;font-size:14px;line-height:1.45;word-break:keep-all}.r>p{margin:0;font-size:13.5px;line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}
.r i{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:5px;font:600 11px/1.5 var(--u-sans);vertical-align:1px;white-space:nowrap}.r i.n{color:var(--u-seal);border:1px solid currentColor}.r i.c{color:var(--u-accent);border:1px solid currentColor}
.ch{display:flex;gap:6px}.ch button{height:34px;min-width:60px;padding:0 10px;border:1px solid var(--u-field);border-radius:8px;background:var(--u-surface);color:var(--u-muted);font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer}.ch button:hover{border-color:var(--u-accent);color:var(--u-accent)}.ch button[aria-pressed=true]{background:var(--u-accent);border-color:var(--u-accent);color:var(--u-on)}.ch button+button[aria-pressed=true]{background:var(--u-muted);border-color:var(--u-muted);color:var(--u-surface)}
.r.ok{background:var(--u-soft)}.r.ok>b,.r.ok>p{color:var(--u-muted)}.r.na>b,.r.na>p{color:var(--u-muted);opacity:.7}
.end{margin:16px 0 0;font-size:12.5px;color:var(--u-muted);word-break:keep-all}.ph{display:none}.none{padding:30px;text-align:center;color:var(--u-muted)}
@media screen and (max-width:960px){.u-top{padding:9px 14px}.main{padding:12px 12px 40px}.r{grid-template-columns:minmax(0,1fr) auto}.r>p{grid-column:1;grid-row:2}.ch{grid-column:2;grid-row:1/3}}
@media screen and (max-width:640px){.u-top{gap:8px}.u-brand{flex:1;min-width:0;gap:9px}.u-brand h1{font-size:15px}.u-brand p{display:none}.u-actions{width:auto;margin-left:auto;gap:6px}.u-actions .u-btn{padding:0 10px}.u-tabs{order:3;flex:1 0 100%}.u-tabs button{flex:1;padding:0 4px;height:42px;font-size:15px}.bar input[type=text]{flex:1 1 130px;min-width:0;width:auto;height:44px;font-size:16px}.bar .u-btn{height:44px}.cnt{margin:0}.r{grid-template-columns:minmax(0,1fr);padding:12px 14px;gap:5px}.ch{grid-column:1;grid-row:auto;margin-top:5px}.ch button{flex:1;height:42px;font-size:14px}}
@media screen and (max-width:330px){.u-logo{display:none}}
@page{size:A4;margin:7mm 9mm}
@media print{.u-top,.bar,.hd,.ch button,.end{display:none!important}.u-app{display:block!important;height:auto!important;background:#fff}.main{overflow:visible!important;padding:0!important}.in{max-width:none}.ph{display:block;color:#000}.ph h2{margin:0;font:700 14pt/1.25 var(--u-serif)}.ph p{display:flex;gap:7mm;margin:1mm 0 1.5mm;font-size:8.5pt}.ph p span:first-child{flex:1}
.sec{margin:0 0 1.2mm;border:1px solid #999;border-radius:0;background:#fff}.sec h3{padding:.5mm 2mm;font-size:8.8pt;line-height:1.3;color:#000;background:#eceef6!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sec h3 span{display:none}.r,.r.ok{display:grid;grid-template-columns:45mm minmax(0,1fr) 25mm;gap:0 2mm;padding:.55mm 2mm;border-color:#ccc;background:#fff;break-inside:avoid}.r>b{font-size:8.2pt;line-height:1.3}.r>p{grid-column:auto;grid-row:auto;font-size:8pt;line-height:1.32}.r>b,.r>p,.r.ok>b,.r.ok>p,.r.na>b,.r.na>p{color:#000;opacity:1}.r i{margin-left:1mm;padding:0 .8mm;font-size:6pt;line-height:1.3}.r i.n{color:#b4322b!important}.r i.c{color:#27378f!important}.ch{grid-column:auto;grid-row:auto;font-size:7.4pt}.ch::after{content:"□ 확인  □ 해당없음"}.r.ok .ch::after{content:"☑ 확인  □ 해당없음"}.r.na .ch::after{content:"□ 확인  ☑ 해당없음"}.ch::after{white-space:pre}.r[hidden],.sec[hidden]{display:none!important}}
[hidden]{display:none!important}
'''
JS='''
(function(){var D=__J__,K="sinwoo-filing-check",S={tab:"vat",d:{}},$=function(i){return document.getElementById(i)};
try{var o=JSON.parse(localStorage.getItem(K));if(o&&o.d)S=o}catch(e){}
var h=location.hash.slice(1);if(D.some(function(d){return d.id===h}))S.tab=h;if(!D.some(function(d){return d.id===S.tab}))S.tab="vat";
function st(){return S.d[S.tab]||(S.d[S.tab]={n:"",w:"",v:{}})}function cur(){return D.filter(function(d){return d.id===S.tab})[0]}function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var T={n:"국세청 사례",c:"2026년 변경"},R=[];
function draw(){var d=cur(),b=$("list");b.textContent="";R=[];$("h").textContent=d.h;$("p").textContent=d.p;$("ph").textContent=d.h+" 체크리스트";$("nm").value=st().n;$("wh").value=st().w;
[].forEach.call($("tabs").children,function(x){x.setAttribute("aria-pressed",x.dataset.t===S.tab)});
d.s.forEach(function(s){var x=el("section","sec"),t=el("h3",0,s[0]),c=el("span");t.appendChild(c);x.appendChild(t);var rows=s[1].map(function(r){var e=el("div","r"),n=el("b",0,r[0]),k=el("div","ch");if(r[2])n.appendChild(el("i",r[2],T[r[2]]));e.appendChild(n);e.appendChild(el("p",0,r[1]));
["확인","해당없음"].forEach(function(l,i){var q=el("button",0,l);q.type="button";q.setAttribute("aria-label",r[0]+" "+l);q.onclick=function(){var v=st().v;if(v[r[0]]===i+1)delete v[r[0]];else v[r[0]]=i+1;save();upd()};k.appendChild(q)});e.appendChild(k);x.appendChild(e);return{e:e,k:r[0]}});R.push({x:x,c:c,r:rows});b.appendChild(x)});upd()}
function upd(){var v=st().v,a=0,z=0,left=$("only").checked,vis=0;R.forEach(function(s){var m=0,q=0;s.r.forEach(function(r){var y=v[r.k]||0;r.e.className="r"+(y===1?" ok":y===2?" na":"");[].forEach.call(r.e.querySelectorAll("button"),function(b,i){b.setAttribute("aria-pressed",y===i+1)});if(y)m++;r.e.hidden=left&&!!y;if(!r.e.hidden)q++});s.c.textContent=m+" / "+s.r.length;s.x.hidden=!q;a+=m;z+=s.r.length;vis+=q});$("a").textContent=a;$("z").textContent=z;$("none").hidden=!!vis;
var n=new Date();$("pn").textContent="거래처: "+(st().n||"");$("pw").textContent="담당: "+(st().w||"__________");$("pd").textContent="확인일: "+n.getFullYear()+". "+(n.getMonth()+1)+". "+n.getDate()+"."}
D.forEach(function(d){var b=el("button",0,d.t);b.type="button";b.dataset.t=d.id;b.onclick=function(){S.tab=d.id;save();arm(0);draw();$("main").scrollTop=0};$("tabs").appendChild(b)});
$("nm").oninput=function(){st().n=this.value;save();upd()};$("wh").oninput=function(){st().w=this.value;save();upd()};$("only").onchange=upd;
var t;function arm(x){clearTimeout(t);$("new").dataset.a=x?"1":"";$("new").textContent=x?"한 번 더 누르면 지워집니다":"새 거래처로 시작";if(x)t=setTimeout(function(){arm(0)},3500)}
$("new").onclick=function(){if(!this.dataset.a)return arm(1);var w=st().w;S.d[S.tab]={n:"",w:w,v:{}};arm(0);save();draw();$("nm").focus()};draw()})();
'''.replace('__J__',json.dumps(J,ensure_ascii=False,separators=(',',':')))
H=lambda r:re.search(r,s).group()
page=f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
{H(r'<link rel="icon"[^>]*>')}
<title>신고 전 체크리스트 (부가세·법인세·소득세)</title>
{H(r'<link rel="preconnect"[^>]*>')}{H(r'<link rel="stylesheet" href="https://fonts[^>]*>')}
<script>try{{var t=localStorage.getItem("sinwoo-links-theme");if(t)document.documentElement.setAttribute("data-theme",t)}}catch(e){{}}</script>
<style>
{css}{CSS}</style></head>
<body class="u-app">
<header class="u-top"><div class="u-brand">{H(r'<img class="u-logo"[^>]*>')}<div><h1>신고 전 체크리스트</h1><p>신우세무회계사무소</p></div></div><nav class="u-tabs" id="tabs" aria-label="세목"></nav><div class="u-actions"><button type="button" class="u-btn" id="themeBtn">어두운 화면</button><button type="button" class="u-btn pri" onclick="window.print()">인쇄</button></div></header>
<main class="main" id="main"><div class="in"><div class="ph"><h2 id="ph"></h2><p><span id="pn"></span><span id="pw"></span><span id="pd"></span></p></div>
<div class="hd"><h2 id="h"></h2><p id="p"></p></div>
<div class="bar"><input type="text" id="nm" placeholder="거래처명" aria-label="거래처명" autocomplete="off"><input type="text" id="wh" class="w" placeholder="담당자" aria-label="담당자" autocomplete="off"><button type="button" class="u-btn" id="new">새 거래처로 시작</button><label><input type="checkbox" id="only"> 남은 것만 보기</label><p class="cnt"><b id="a">0</b> / <span id="z"></span> 확인</p></div>
<div id="list"></div><p class="none" id="none" hidden>모두 확인했습니다.</p>
<p class="end">2027.1.1. 기준입니다. ‘국세청 사례’는 국세청이 추징·실수 사례로 공개한 유형입니다. 요건을 줄여 적었으니 애매한 경우는 법령을 확인하세요. 체크한 내용은 이 컴퓨터(브라우저)에만 저장되고 세목마다 거래처 한 곳만 남습니다. 보관하려면 인쇄하거나 PDF로 저장하세요.</p></div></main>
<script>{JS}</script>
{g('<script>'+chr(10)+'/* 밝은/어두운','</script>')}
</body></html>'''
open('../../checklist.html','w',encoding='utf-8').write(page)
