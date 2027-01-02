/* 기장의무(소득세법 시행령 제208조 제5·7항) · 성실신고확인대상(제133조) 판정. 금액은 원 단위 정수. */
var GM = (function(){
  var A = {book: {1: 3e8, 2: 15e7, 3: 75e6}, conf: {1: 15e8, 2: 75e7, 3: 5e8}};
  // rows: [{g:1|2|3, pro:0|1|2, prior, cur}]  pro 1=별표 3의3 전문자격, 2=의료·수의·약국
  function conv(rows, k, T, five){
    var L = rows.map(function(r, i){ return {i: i, v: r[k] || 0, t: T[five && r.pro === 1 ? 3 : r.g]}; }), m = null;
    L.forEach(function(x){ if(!m || x.v > m.v) m = x; });                      // 주업종 = 수입금액이 가장 큰 업종
    if(!m) return null;
    var top = Math.max.apply(0, L.map(function(x){ return x.t; })), score = 0;  // 나눗셈 오차 없이 비교 (기준금액은 서로 정수배)
    L.forEach(function(x){ x.c = x.v * m.t / x.t; score += x.v * (top / x.t); });
    return {rows: L, main: m.i, limit: m.t, sum: L.reduce(function(s, x){ return s + x.c; }, 0), over: score >= top};
  }
  function judge(p){
    var pro = p.rows.some(function(r){ return r.pro; }), b = conv(p.rows, 'prior', A.book), c = conv(p.rows, 'cur', A.conf, true), n = conv(p.rows, 'cur', A.book);
    return {pro: pro, book: b, conf: c, next: n, double: pro || (!p.isNew && b.over), why: pro ? 'pro' : p.isNew ? 'new' : 'amt', confirm: c.over, nextDouble: pro || n.over};
  }
  return {judge: judge, A: A};
})();
if(typeof module !== 'undefined') module.exports = GM;
