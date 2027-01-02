/* ===== 가산세·감면 계산 ===== */
var PEN = (function(){
  var DAY = 864e5, D = function(y, m, d){ return Date.UTC(y, m - 1, d); };
  // 공휴일(대체·임시 포함). 새해 달력이 나오면 한 줄 추가
  var H = {2023: '1-1 1-21 1-22 1-23 1-24 3-1 5-5 5-27 5-29 6-6 8-15 9-28 9-29 9-30 10-2 10-3 10-9 12-25', 2024: '1-1 2-9 2-10 2-11 2-12 3-1 4-10 5-5 5-6 5-15 6-6 8-15 9-16 9-17 9-18 10-1 10-3 10-9 12-25', 2025: '1-1 1-27 1-28 1-29 1-30 3-1 3-3 5-5 5-6 6-3 6-6 8-15 10-3 10-5 10-6 10-7 10-8 10-9 12-25', 2026: '1-1 2-16 2-17 2-18 3-1 3-2 5-1 5-5 5-24 5-25 6-3 6-6 7-17 8-15 8-17 9-24 9-25 9-26 10-3 10-5 10-9 12-25', 2027: '1-1 2-6 2-7 2-8 2-9 3-1 5-1 5-3 5-5 5-13 6-6 7-17 7-19 8-15 8-16 9-14 9-15 9-16 10-3 10-4 10-9 10-11 12-25 12-27'};
  function off(t, due){ var d = new Date(t), w = d.getUTCDay(), k = (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); return w === 0 || w === 6 || (' ' + (H[d.getUTCFullYear()] || '') + ' ').indexOf(' ' + k + ' ') >= 0 || !!due && k === '5-1'; }
  function next(t, due){ while(off(t, due)) t += DAY; return t; }
  // '기한이 지난 뒤 n개월 이내'의 마지막 날 (민법 제157조·제160조: 다음 날부터 세고, 말일이 쉬는 날이면 제161조로 다음 날)
  function endRaw(due, n){ var s = new Date(due + DAY), y = s.getUTCFullYear(), m = s.getUTCMonth() + n, d = s.getUTCDate(), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return d > last ? Date.UTC(y, m, last) : Date.UTC(y, m, d) - DAY; }
  function end(due, n){ return next(n === 'w' ? due + 7 * DAY : endRaw(due, n)); }
  var FIX = [[1, 90], [3, 75], [6, 50], [12, 30], [18, 20], [24, 10]], LATE = [[1, 50], [3, 30], [6, 20]];
  function label(n, prev){ var f = function(x){ return x === 'w' ? '1주일' : x === 12 ? '1년' : x === 18 ? '1년 6개월' : x === 24 ? '2년' : x + '개월'; }; return (prev ? f(prev) + ' 초과 ' : '') + f(n) + ' 이내'; }
  function tiers(kind, due, local, file){ var a = kind === 'fix' ? FIX : local ? LATE : [['w', 75]].concat(LATE);
    return a.map(function(x, i){ return {n: x[0], r: x[1], end: end(due, x[0]), t: label(x[0], i && a[i - 1][0])}; }).filter(function(x){ return x.n !== 'w' || x.end >= D(2027, 1, 1) && !(file < D(2027, 1, 1)); }); }
  function cut(kind, due, file, local){ var t = tiers(kind, due, local, file); for(var i = 0; i < t.length; i++) if(file <= t[i].end) return t[i]; return null; }
  // 납부지연 일수. 국세: 2026.6.30.까지 납부 = 납부일 포함, 2026.7.1. 이후 납부 = 전날까지, 법정납부기한 2027.1.1. 이후 = 납부일 포함
  function late(tax, due, pay, local){
    var ex = !local && due < D(2027, 1, 1) && pay >= D(2026, 7, 1), last = ex ? pay - DAY : pay, segs = [], R = [[D(2019, 2, 11), 30], [D(2022, 2, 14), 25], [Infinity, 22]], from = due + DAY, sum = 0, days = 0;
    if(local) R = [[Infinity, 22]];
    R.forEach(function(r){ var to = Math.min(last, r[0]); if(to < from) return; var n = Math.round((to - from) / DAY) + 1; segs.push([n, r[1]]); sum += tax * n * r[1]; days += n; from = to + DAY; });
    return {days: days, segs: segs, won: Math.floor(sum / 1e5), ex: ex, amb: ex && due < D(2026, 7, 1)};
  }
  function months(due, last){ var n = 0; while(n < 60 && endRaw(due, n + 1) <= last) n++; return n; }
  var w = Math.floor;
  function pc(x){ return +x.toFixed(4) + '%'; }
  function han(n){ return n.toLocaleString('ko-KR'); }
  function seg(l){ return l.segs.map(function(s){ return s[0] + '일 × ' + pc(s[1] / 1000); }).join(' + ') || '0일'; }

  /* 신고·수정신고. o: {tax:세목, kind:'late|fix|pay', bad:0|1|2, amt, rev, zero, due, file, pay, red:'auto|pre|none'} */
  function filing(o){
    var L = o.tax === 'local', out = {rows: [], note: [], due: next(o.due, 1)}, due = out.due, rate = [o.kind === 'late' ? 20 : 10, 40, L ? 40 : 60][o.bad], t = null, red = 0, why = '감면 없음';
    if(due !== o.due) out.moved = 1;
    if(o.kind !== 'pay'){
      if(o.file <= due){ out.ok = 1; out.note.push(o.kind === 'late' ? '기한 안에 신고하면 무신고가산세가 없습니다.' : '기한 안에 고쳐 신고하면 과소신고가산세가 없습니다.'); }
      else{
        t = cut(o.kind, due, o.file, L);
        if(o.red === 'none') why = '세무서가 결정·경정할 것을 미리 알고 신고';
        else if(o.red === 'pre' && o.kind === 'late'){ red = 50; why = '예정·중간신고분을 확정신고기한까지 신고'; }
        else if(o.red === 'pre' && !(t && t.r > 50)){ red = 50; why = '예정·중간신고분을 확정신고기한까지 수정'; }
        else if(t){ red = t.r; why = t.t; }
        else why = (o.kind === 'late' ? '6개월' : '2년') + '이 지남';
        var a = w(o.amt * rate / 100), f = han(o.amt) + ' × ' + rate + '%', k = o.bad ? .14 : .07;
        if(o.rev && (o.tax === 'inc' || o.tax === 'corp') && (o.kind === 'late' || o.bad)){ var b = w(Math.round(o.rev * k * 100) / 1e4); if(b > a){ a = b; f = '수입금액 ' + han(o.rev) + ' × ' + pc(k); out.note.push('수입금액의 ' + pc(k) + '가 세액의 ' + rate + '%보다 커서 큰 금액으로 계산했습니다.'); } else out.note.push('수입금액의 ' + pc(k) + '(' + han(b) + '원)보다 세액의 ' + rate + '%가 커서 그대로 적용했습니다.'); }
        out.rows.push({n: (o.bad ? ['', '부정 ', '국제거래 부정 '][o.bad] : '일반 ') + (o.kind === 'late' ? '무신고가산세' : '과소신고가산세'), f: f, a: a, r: red});
        if(o.tax === 'vat' && o.zero) out.rows.push({n: '영세율 과세표준 ' + (o.kind === 'late' ? '무신고' : '과소신고'), f: han(o.zero) + ' × 0.5%', a: w(o.zero / 200), r: red});
        out.red = red; out.why = why; out.tier = o.red === 'auto' && t ? t : null;
      }
    }
    if(o.pay > due){ var l = late(o.amt, due, o.pay, L), x = l.won;
      if(L && x > w(o.amt * .75)){ x = w(o.amt * .75); out.note.push('지방세 납부지연가산세는 세액의 75%가 한도입니다.'); }
      out.rows.push({n: '납부지연가산세', f: han(o.amt) + ' × ' + seg(l), a: x, r: 0, no: 1}); out.late = l; }
    return sum(out);
  }
  function sum(o){ o.rows.forEach(function(r){ r.c = r.r ? w(r.a * r.r / 100) : 0; r.p = r.a - r.c; }); o.before = o.rows.reduce(function(s, r){ return s + r.a; }, 0); o.cut = o.rows.reduce(function(s, r){ return s + r.c; }, 0); o.total = o.before - o.cut; return o; }
  /* 원천세. o: {amt, local:지방소득세 포함, due, pay} */
  function wh(o){ var out = {rows: [], note: [], due: next(o.due, 1)}; if(out.due !== o.due) out.moved = 1; if(o.pay <= out.due){ out.ok = 1; out.note.push('기한 안에 내면 가산세가 없습니다.'); return sum(out); }
    [['원천징수 납부지연', o.amt, 0], ['지방소득세 특별징수 납부지연', o.local ? w(o.amt / 10) : 0, 1]].forEach(function(x){ if(!x[1]) return; var l = late(x[1], out.due, o.pay, x[2]), a = w(x[1] * .03) + l.won, c = w(x[1] * .1); if(!x[2]) out.late = l; if(a > c){ a = c; out.note.push(x[0] + '은(는) 고지 전 한도인 10%로 계산했습니다.'); } out.rows.push({n: x[0], f: han(x[1]) + ' × (3% + ' + seg(l) + ')' + (a === c ? ', 한도 10%' : ''), a: a, r: 0, no: 1}); });
    return sum(out); }
  /* 고지서 기한을 넘긴 경우. o: {kind:'nat|wh|local', amt, due, pay} */
  function bill(o){ var out = {rows: [], note: [], due: next(o.due, 1)}; if(out.due !== o.due) out.moved = 1; var due = out.due; if(o.pay <= due){ out.ok = 1; out.note.push('고지서 기한 안에 내면 더 붙지 않습니다.'); return sum(out); }
    if(o.kind !== 'wh') out.rows.push({n: '고지서 기한을 넘긴 가산세', f: han(o.amt) + ' × 3% (한 번만)', a: w(o.amt * .03), r: 0, no: 1});
    if(o.kind !== 'local' && o.amt < 15e5) out.note.push('고지서별·세목별 세액이 150만원 미만이라 기간에 따라 늘어나는 가산세는 없습니다.');
    else if(o.kind !== 'local' && due < D(2026, 7, 1)){ var n = Math.min(Math.round((o.pay - due) / DAY), 1826); out.rows.push({n: '기간에 따른 가산세', f: han(o.amt) + ' × ' + n + '일 × 0.022%', a: w(o.amt * n * 22 / 1e5), r: 0, no: 1}); out.note.push('지정납부기한이 2026년 6월 30일 이전이라 종전처럼 하루 단위로 계산했습니다.'); }
    else{ var m = months(due, o.kind === 'wh' && due >= D(2027, 1, 1) ? o.pay : o.pay - DAY), q = o.kind === 'local' ? 66 : 67; out.rows.push({n: '기간에 따른 가산세', f: han(o.amt) + ' × ' + m + '개월 × ' + pc(q / 100), a: w(o.amt * m * q / 1e4), r: 0, no: 1}); out.note.push('한 달이 다 지나야 1개월로 셉니다. 최대 60개월입니다.'); if(o.kind === 'local') out.note.push('지방세는 세액이 적으면 기간에 따른 가산세가 없습니다. 고지서를 확인하세요.'); }
    if(o.kind === 'wh') out.note.push('고지 전에 붙은 3%와 일수분은 고지서에 이미 들어 있어 여기서는 뺐습니다. 모두 합쳐 미납세액의 50%가 한도입니다.');
    return sum(out); }

  /* 발급·제출 의무: [묶음, 이름, 비율(연도별), 곱하는 금액, 감면율, 감면 조건] */
  var M1 = '기한 뒤 1개월 안에 ', DUTY = [
    ['세금계산서', '미발급', 2, '공급가액'], ['세금계산서', '지연발급', 1, '공급가액'], ['세금계산서', '종이 발급(전자 의무자)', 1, '공급가액'], ['세금계산서', '지연수취', .5, '공급가액'], ['세금계산서', '전송 지연', .3, '공급가액'], ['세금계산서', '미전송', .5, '공급가액'], ['세금계산서', '기재사항 누락·부실', 1, '공급가액'], ['세금계산서', '가공 발급·수취', {2023: 3, 2026: 4}, '세금계산서 금액'], ['세금계산서', '위장 발급·수취', 2, '공급가액'], ['세금계산서', '과다 기재', 2, '과다 기재 금액'],
    ['부가세 제출·등록', '매출처별 합계표 미제출·부실', .5, '공급가액', 50, M1 + '제출'], ['부가세 제출·등록', '매출처별 합계표 지연제출(예정분을 확정 때)', .3, '공급가액'], ['부가세 제출·등록', '매입처별 합계표로 경정 때 공제·과다 기재', .5, '공급가액'], ['부가세 제출·등록', '신용카드매출전표로 경정 때 공제·과다 기재', .5, '공급가액'], ['부가세 제출·등록', '현금매출·임대공급가액명세서 미제출', 1, '빠진 금액', 50, M1 + '제출'], ['부가세 제출·등록', '사업자 미등록', 1, '공급가액', 50, M1 + '등록'], ['부가세 제출·등록', '타인 명의 등록', {2023: 1, 2025: 2}, '공급가액'],
    ['장부·증빙', '증명서류 미수취·허위수취', 2, '받지 않은 금액'], ['장부·증빙', '영수증수취명세서 미제출(소득세)', 1, '빠진 금액', 50, M1 + '제출'], ['장부·증빙', '업무용승용차 명세서 미제출', 1, '비용으로 넣은 금액', 50, M1 + '제출'], ['장부·증빙', '사업용계좌 미신고(소득세)', .2, '수입금액', 50, M1 + '신고'], ['장부·증빙', '사업용계좌 미사용(소득세)', .2, '쓰지 않은 금액'], ['장부·증빙', '공동사업장 미등록(소득세)', .5, '총수입금액', 50, M1 + '등록'],
    ['계산서', '미발급·가공·위장', 2, '공급가액'], ['계산서', '지연발급', 1, '공급가액'], ['계산서', '종이 발급(전자 의무자)', 1, '공급가액'], ['계산서', '전송 지연', .3, '공급가액'], ['계산서', '미전송', .5, '공급가액'], ['계산서', '합계표 미제출·부실', .5, '공급가액', 40, M1 + '제출(0.3%)'],
    ['현금영수증·카드', '현금영수증 미발급(의무발행업종)', 20, '미발급 금액', 50, '거래일부터 10일 안에 자진 발급'], ['현금영수증·카드', '현금영수증 발급거부·사실과 다름', 5, '해당 금액'], ['현금영수증·카드', '현금영수증가맹점 미가입', 1, '미가입 기간 수입금액', 50, M1 + '가입'], ['현금영수증·카드', '신용카드 결제거부·사실과 다름', 5, '해당 금액'],
    ['지급명세서', '지급명세서 미제출·부실', 1, '지급금액', 50, '기한 뒤 3개월 안에 제출'], ['지급명세서', '일용근로소득 지급명세서 미제출·부실', .25, '지급금액', 50, M1 + '제출'], ['지급명세서', '근로소득 간이지급명세서 미제출·부실', .25, '지급금액', 50, {2023: '기한 뒤 3개월 안에 제출', 2027: M1 + '제출'}], ['지급명세서', '사업·기타소득 간이지급명세서 미제출·부실', .25, '지급금액', 50, M1 + '제출'],
    ['법인·그 밖', '주식등변동상황명세서 미제출·누락', 1, '액면금액', 50, M1 + '제출'], ['법인·그 밖', '주주등 명세서 미제출(설립 때)', .5, '액면금액', 50, M1 + '제출'], ['법인·그 밖', '기부금영수증 사실과 다르게 발급', 5, '해당 금액'], ['법인·그 밖', '기부자별 발급명세 미작성', .2, '해당 금액'], ['법인·그 밖', '환산·감정가액 적용(양도세, 신축 5년 안)', 5, '환산·감정가액']
  ];
  function name(d){ return /^(세금)?계산서$/.test(d[0]) ? d[0] + ' ' + d[1] : d[1]; }
  function at(v, y){ if(typeof v !== 'object') return v; var r; Object.keys(v).sort().forEach(function(k){ if(+k <= y) r = v[k]; }); return r; }
  function duty(i, y, amt, on){ var d = DUTY[i], r = at(d[2], y), x = {n: name(d), f: han(amt) + ' × ' + pc(r), a: w(Math.round(amt * r * 100) / 1e4), r: on && d[4] ? d[4] : 0}; x.c = w(x.a * x.r / 100); x.p = x.a - x.c; return x; }
  return {D: D, DAY: DAY, next: next, end: end, tiers: tiers, filing: filing, wh: wh, bill: bill, DUTY: DUTY, name: name, duty: duty, at: at, han: han, pc: pc, off: off};
})();
if(typeof module !== 'undefined') module.exports = PEN;
