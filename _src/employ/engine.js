/* 통합고용세액공제 계산 (조세특례제한법 제29조의8). 인원은 0.01명 단위 정수, 금액은 원. */
var EMP = (function(){
  var OLD = {s1:[1450,850], s0:[1550,950], m:[800,450], l:[400,0]};           // [청년등, 청년등 외] 만원, 2025년까지 증가분
  var NEW = {s1:[700,400],  s0:[1000,700], m:[500,300], l:[300,0]};           // 2026년 증가분 1년차 (직전 과세연도 대비)
  var MIN = {m:500, l:1000};                                                  // 최소고용증가인원수 5명 / 10명 (0.01명 단위)
  function pos(x){ return x > 0 ? x : 0; }
  function won(c, man){ return Math.round(c * man * 100); }                   // 0.01명 × 만원 → 원
  function inc(t1, y1, t0, y0){
    var d = t1 - t0; if(d <= 0) return {t: d, y: 0, o: 0};
    return {t: d, y: Math.min(pos(y1 - y0), d), o: Math.min(pos((t1 - y1) - (t0 - y0)), d)};
  }
  function key(p){ return p.size === 's' ? (p.metro ? 's1' : 's0') : p.size; }
  // 한 해 공제분에 대한 납부세액. a: 최초 공제연도 증가 인원, r: 그 해 적용 단가
  function clawOne(a, r, dT, dY){
    var diff = r[0] - r[1], dO = dT - dY;
    if(!a.y) return dT > 0 ? won(dT, r[1]) : 0;                               // 청년등 외로만 공제받은 경우
    if(dT > 0){
      if(dY >= dT) return won(pos(Math.min(dY, a.y) - dT), diff) + won(dT, r[0]);
      return won(Math.min(pos(dY), dT), r[0]) + won(Math.min(pos(dO), dT), r[1]);
    }
    return dY > 0 ? won(Math.min(dY, a.y), diff) : 0;
  }
  function calc(p){
    var k = key(p), R = OLD[k], span = p.size === 'l' ? 2 : 3, out = {}, T = p.t, Y0 = p.y, C = p.c || {}, K = p.k || {}, YK = {};
    for(var yy in Y0) YK[yy] = K[yy] != null ? K[yy] : Y0[yy];                // 34세를 넘겨도 청년으로 보는 기간 반영(2025년 최초공제분부터)
    [2024, 2025, 2026].forEach(function(y){ out[y] = {year: y, credits: [], claws: [], extra: [], need: [], warn: []}; });
    function has(y){ return T[y] != null && Y0[y] != null; }
    [2023, 2024, 2025].forEach(function(c){
      if(c === 2023 && !p.use23) return;
      var Y = c >= 2025 ? YK : Y0;
      if(!has(c) || !has(c - 1)){ for(var q = Math.max(c, 2024); q <= Math.min(2026, c + 2); q++) if(q < c + span || q === c) out[q].need.push(c); return; }
      var f = c === 2025 && p.f || {}, or = function(v, w){ return v != null ? v : w; };   // 2025년 최초공제분: 근로자별 절사 인원
      var a = inc(or(f.t25, T[c]), or(f.y25, Y[c]), or(f.t24, T[c - 1]), or(f.y24, Y[c - 1]));
      if(a.t <= 0){ if(out[c]) out[c].warn.push('none'); return; }
      var got = [], paid = 0, stop = false, yStop = false;
      function credit(y, n, r){
        var ay = won(a.y, r[0]), ao = won(a.o, r[1]);
        got.push({r: r, sum: ay + ao});
        if(out[y]) out[y].credits.push({from: c, n: n, y: a.y, o: a.o, ry: r[0], ro: r[1], sum: ay + ao, rule: 'old', lowered: r[0] !== R[0]});
      }
      credit(c, 1, R);
      for(var i = 1; i <= 2; i++){
        var y = c + i; if(y > 2026) break;
        if(!has(y)){ out[y].need.push(y); break; }
        var dT = T[c] - T[y], dY = Y[c] - Y[y], cc = p.cc && p.cc[c] && p.cc[c][y], dYc = Y[c] - (C[y] != null ? C[y] : cc != null ? cc : Y[y]);
        if(dT > 0) stop = true;
        if(dY > 0) yStop = true;
        var due = 0;
        if(!(p.size === 'l' && y === 2026 && i === 2)){                        // 경과조치 기간(일반기업 1년)이 끝난 해
          var cap = 0; got.forEach(function(g){ due += clawOne(a, g.r, dT, dYc); cap += g.sum; });
          due = pos(Math.min(due, cap) - paid);
        }
        if(due > 0){ paid += due; out[y].claws.push({from: c, dT: dT, dY: dYc, times: got.length, sum: due}); }
        if(i < span){
          if(stop) out[y].credits.push({from: c, n: i + 1, stopped: true, sum: 0, rule: 'old'});
          else credit(y, i + 1, yStop ? [R[1], R[1]] : R);
        }
      }
    });
    // 2026년 증가분: 새 규정
    var n = p.n, base = has(2025) || (n.t25 != null && n.y25 != null), cur = has(2026) || (n.t26 != null && n.y26 != null);
    var t0 = n.t25 != null ? n.t25 : T[2025], y0 = n.y25 != null ? n.y25 : YK[2025], t1 = n.t26 != null ? n.t26 : T[2026], y1 = n.y26 != null ? n.y26 : YK[2026];
    if(!base || !cur || t0 == null || y0 == null || t1 == null || y1 == null) out[2026].need.push(2026);
    else {
      var b = inc(t1, y1, t0, y0), N = NEW[k], m = MIN[p.size] || 0;
      if(b.t <= 0) out[2026].warn.push('none');
      else if(m && b.t <= m) out[2026].warn.push('min');
      else {
        var cut = 0;
        if(p.size === 'm') cut = b.o >= m ? won(m, 300) : won(b.o, 300) + won(m - b.o, 500);
        if(p.size === 'l') cut = b.o >= m ? 0 : won(m - b.o, 300);
        out[2026].credits.push({from: 2026, n: 1, y: b.y, o: b.o, ry: N[0], ro: N[1], cut: cut, sum: pos(won(b.y, N[0]) + won(b.o, N[1]) - cut), rule: 'new'});
      }
    }
    // 정규직 전환(2024년 전환분) · 육아휴직 복귀
    var U = p.size === 's' ? 1300 : p.size === 'm' ? 900 : 0;
    [2024, 2025, 2026].forEach(function(y){
      var o = out[y], cv = y === 2024 ? p.conv || 0 : 0, lv = (p.leave || {})[y] || 0, qt = (p.quit || {})[y] || 0;
      var ta = y === 2026 ? t1 : T[y], tb = y === 2026 ? t0 : T[y - 1];
      if(cv || lv){
        if(!U) o.warn.push('size');
        else if(ta == null || tb == null) o.need.push(y);
        else if(ta < tb) o.warn.push('drop');
        else {
          if(cv) o.extra.push({k: '정규직 전환', n: cv, u: U, sum: won(cv * 100, U)});
          if(lv) o.extra.push({k: '육아휴직 복귀', n: lv, u: U, sum: won(lv * 100, U)});
        }
      }
      if(qt && U) o.claws.push({quit: qt, u: U, sum: won(qt * 100, U)});
      function add(f){ var s = 0; f.forEach(function(e){ s += e.sum; }); return s; }
      o.need = o.need.filter(function(v, i, z){ return z.indexOf(v) === i; });
      o.first = add(o.credits.filter(function(e){ return e.n === 1; }));
      o.follow = add(o.credits.filter(function(e){ return e.n > 1; }));
      o.ext = add(o.extra); o.credit = o.first + o.follow + o.ext; o.claw = add(o.claws); o.rural = Math.round(o.credit * .2);
    });
    return out;
  }
  return {calc: calc, OLD: OLD, NEW: NEW};
})();
if(typeof module !== 'undefined') module.exports = EMP;
