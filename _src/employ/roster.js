/* 직원 명단 → 연도별 상시근로자 수. 모든 처리는 이 브라우저 안에서만 한다. */
var ROSTER = (function(){
  var DAY = 864e5, U = Date.UTC;
  function dt(y, m, d){ var t = U(y, m - 1, d), x = new Date(t); return x.getUTCFullYear() === y && x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? t : null; }
  function addY(t, n){ var x = new Date(t), r = U(x.getUTCFullYear() + n, x.getUTCMonth(), x.getUTCDate()); return r; }
  function addM(t, n){ var x = new Date(t), l = new Date(U(x.getUTCFullYear(), x.getUTCMonth() + n + 1, 0)).getUTCDate(); return U(x.getUTCFullYear(), x.getUTCMonth() + n, Math.min(x.getUTCDate(), l)); }
  function eom(y, m){ return U(y, m, 0); }
  function fmt(t){ return t == null ? '' : new Date(t).toISOString().slice(0, 10); }
  function date(v, d1904){                                                    // null: 빈 칸, NaN: 읽을 수 없음
    if(v == null || String(v).trim() === '' || /^[-–]$/.test(String(v).trim())) return null;
    var s = String(v).trim(), m;
    if(/^\d{8}$/.test(s)) m = [0, s.slice(0, 4), s.slice(4, 6), s.slice(6)];
    else if(/^\d{6}$/.test(s)) m = [0, s.slice(0, 2), s.slice(2, 4), s.slice(4)];
    else if(/^\d{5}(\.\d+)?$/.test(s)) return U(1899, 11, 30) + (Math.floor(+s) + (d1904 ? 1462 : 0)) * DAY;
    else m = s.match(/^(\d{4}|\d{2})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/);
    if(!m) return NaN;
    var y = +m[1]; if(y < 100) y += y > 69 ? 1900 : 2000;
    var r = dt(y, +m[2], +m[3]); return r == null ? NaN : r;
  }
  // 주민번호 앞 7자리(생년월일 6 + 성별 1) 또는 생년월일
  function birth(v, hire){
    if(v == null || String(v).trim() === '') return {e: '주민번호 앞자리가 없습니다'};
    var raw = String(v).trim(), s = raw.replace(/[^0-9]/g, ''), c = [], foreign = false;
    function age(t){ return (hire - t) / (365.25 * DAY); }
    function six(a, g){
      var y = +a.slice(0, 2), ce = g == null ? [1900, 2000] : /[1256]/.test(g) ? [1900] : /[3478]/.test(g) ? [2000] : [1800];
      ce.forEach(function(k){ var t = dt(k + y, +a.slice(2, 4), +a.slice(4, 6)); if(t != null && age(t) >= 15 && age(t) < 90) c.push({t: t, f: g != null && /[5678]/.test(g)}); });
    }
    if(/^\d{4}\D+\d{1,2}\D+\d{1,2}\D*$/.test(raw) || (s.length === 8 && /^(19|20)/.test(s))){ var t = date(raw); if(t === t && t != null) return {t: t}; }
    else if(s.length === 13 || s.length === 7) six(s, s[6]);
    else if(s.length === 12) six('0' + s, s[5]);
    else if(s.length === 6){ six(s); if(!/[^0-9]/.test(raw)) six('0' + s, s[5]); }
    else if(s.length === 5){ six('0' + s); six('00' + s, s[4]); }
    var u = c.filter(function(x, i){ return c.findIndex(function(z){ return z.t === x.t; }) === i; });
    if(!u.length) return {e: '주민번호 앞자리를 읽을 수 없습니다'};
    return {t: u[0].t, f: u[0].f, w: u.length > 1 ? '생년월일이 여러 가지로 읽힙니다. 성별 숫자까지 7자리로 넣어 주세요' : ''};
  }
  var COL = [['name', /^(성명|이름|직원명|사원명|근로자명)/], ['id', /(주민|생년월일|생일)/], ['hire', /(입사|채용일|근로계약체결|계약체결일|취득일)/], ['leave', /(퇴사|퇴직|상실일)/], ['part', /(단시간|시간구분)/], ['short', /(1년미만|계약기간)/],
    ['reg', /^(정규직여부|고용형태|정규직구분)/], ['mil', /(병역|군복무)/], ['pref', /(우대|청년등사유|장애)/], ['exc', /(제외|임원|특수관계)/], ['conv', /(정규직전환|전환일)/], ['back', /(육아휴직|복직일|복귀일)/]];
  function yes(v){ return /^(y|yes|o|○|예|1|true|해당|v|✓)$/i.test(String(v == null ? '' : v).trim()); }
  function no(v){ return /^(|n|no|x|×|아니오|아니요|0|false|없음|해당없음|-)$/i.test(String(v == null ? '' : v).trim()); }
  // sheets: [{name, rows:[[..]], d1904}] → {people, errors, years}
  function parse(sheets){
    var ppl = [], errs = [], seen = {}, years = [], used = 0;
    sheets.forEach(function(sh){
      var h = -1, map = null;
      for(var i = 0; i < Math.min(20, sh.rows.length); i++){
        var m = {}; (sh.rows[i] || []).forEach(function(c, j){ var k = String(c == null ? '' : c).replace(/\s|\n/g, '').replace(/^[①-⑳*]+/, ''); if(k.length > 40) return;
          for(var q = 0; q < COL.length; q++) if(COL[q][1].test(k)){ if(COL[q][0] === 'hire' && /1년/.test(k)) continue; if(m[COL[q][0]] == null) m[COL[q][0]] = j; break; } });
        if(m.name != null && m.id != null && m.hire != null){ h = i; map = m; break; }
      }
      if(h < 0) return; used++;
      var ym = String(sh.name).match(/(20\d\d)/), yr = ym ? +ym[1] : null; if(yr && years.indexOf(yr) < 0) years.push(yr);
      for(var r = h + 1; r < sh.rows.length; r++){
        var row = sh.rows[r] || [], g = function(k){ return map[k] == null ? null : row[map[k]]; }, nm = String(g('name') == null ? '' : g('name')).trim();
        if(!nm || (g('id') == null && g('hire') == null)) continue;
        if(/^(합계|소계|계|예시|\(예시\))/.test(nm)) continue;
        var where = (sheets.length > 1 ? sh.name + ' ' : '') + (r + 1) + '행 ' + nm + ': ', hire = date(g('hire'), sh.d1904), leave = date(g('leave'), sh.d1904), bad = 0;
        if(hire == null || hire !== hire){ errs.push(where + '입사일을 읽을 수 없습니다'); continue; }
        if(leave !== leave){ errs.push(where + '퇴사일을 읽을 수 없습니다'); continue; }
        if(leave != null && leave < hire){ errs.push(where + '퇴사일이 입사일보다 빠릅니다'); continue; }
        var b = birth(g('id'), hire); if(b.e){ errs.push(where + b.e); continue; }
        var p = {name: nm, birth: b.t, hire: hire, leave: leave, w: 1, warn: [], seen: yr ? [yr] : []};
        if(b.w) p.warn.push(b.w); if(b.f) p.warn.push('외국인: 거주자인지 확인');
        var pt = String(g('part') == null ? '' : g('part')).trim();
        if(/0?\.75/.test(pt)) p.w = .75; else if(/0?\.5/.test(pt)) p.w = .5; else if(/60|제외|미만/.test(pt)) p.exc = '월 60시간 미만'; else if(!no(pt) && !/전일|통상|정상|^1$/.test(pt)) p.warn.push('단시간 칸 "' + pt + '"을 알 수 없어 1명으로 셈');
        var sc = String(g('short') == null ? '' : g('short')).trim();
        p.short = yes(sc) || /1년\s*미만/.test(sc);
        var rg = String(g('reg') == null ? '' : g('reg')).trim(); p.reg = p.w === 1 && !/(기간제|계약직|파견|일용|단시간|비정규|^n$|^x$|^no$|아니)/i.test(rg);
        var ml = parseFloat(String(g('mil') == null ? '' : g('mil')).replace(/[^\d.]/g, '')); p.mil = ml > 0 ? Math.min(72, Math.round(ml)) : 0;
        var pf = String(g('pref') == null ? '' : g('pref')).trim();
        p.pref = no(pf) ? '' : /장애|상이|유공|고엽/.test(pf) ? '장애인' : /경력/.test(pf) ? '경력단절' : /북한|탈북|새터/.test(pf) ? '북한이탈' : /청년|60세|고령/.test(pf) ? '' : '?';
        if(p.pref === '?'){ p.warn.push('우대 사유 "' + pf + '"을 알 수 없어 반영하지 않음'); p.pref = ''; }
        var ex = String(g('exc') == null ? '' : g('exc')).trim(); if(!no(ex)) p.exc = yes(ex) ? '제외 표시' : ex;
        ['conv', 'back'].forEach(function(k){ var t = date(g(k), sh.d1904); if(t !== t) p.warn.push((k === 'conv' ? '정규직 전환일' : '육아휴직 복귀일') + '을 읽을 수 없어 뺌'); p[k] = t === t ? t : null; });
        if(p.conv != null) p.reg = p.w === 1;
        var key = nm + '|' + p.birth + '|' + hire, o = seen[key];
        if(o){                                                                 // 연도별 명단에 겹쳐 나온 같은 직원은 합친다
          p.seen.forEach(function(v){ if(o.seen.indexOf(v) < 0) o.seen.push(v); });
          if(leave != null){ if(o.leave != null && o.leave !== leave) o.warn.push('퇴사일이 명단마다 다름'); o.leave = leave; }
          ['conv', 'back', 'pref', 'exc'].forEach(function(k){ if(p[k]) o[k] = p[k]; }); if(p.mil > o.mil) o.mil = p.mil; if(p.short) o.short = true;
          if(p.w !== o.w) o.warn.push('단시간 구분이 명단마다 달라 처음 값을 씀');
        } else { seen[key] = p; ppl.push(p); }
      }
    });
    years.sort();
    ppl.forEach(function(p){ if(p.leave == null && p.seen.length) years.forEach(function(y){ if(y > Math.max.apply(0, p.seen)) p.miss = p.miss || y; }); if(p.miss) p.warn.push(p.miss + '년 명단에 없는데 퇴사일이 비어 있음'); });
    return {people: ppl, errors: errs, years: years, used: used};
  }
  var YS = [2022, 2023, 2024, 2025, 2026];
  function count(ppl, opt){
    var big = opt.size === 'l', T = {}, Y = {}, K = {}, NT = {}, NY = {}, FT = {2024: 0, 2025: 0}, FY = {2024: 0, 2025: 0}, CC = {2023: {}, 2024: {}, 2025: {}}, conv = 0, leave = {}, quit = {}, F = function(v){ return Math.floor(v / 12 + 1e-9); };
    YS.forEach(function(y){ T[y] = Y[y] = K[y] = NT[y] = NY[y] = 0; }); [2024, 2025, 2026].forEach(function(y){ leave[y] = 0; quit[y] = 0; });
    ppl.forEach(function(p){
      p.m = {}; p.ym = {}; p.km = {}; p.nm = {}; p.nk = {}; p.kind = '일반'; p.note = [];
      var old60 = p.hire >= addY(p.birth, 60), a35 = addM(addY(p.birth, 35), p.mil), a15 = addY(p.birth, 15), hy = new Date(p.hire).getUTCFullYear();
      var keep = addY(p.hire, hy === 2025 ? (big ? 2 : 3) : (big ? 3 : 4)), young0 = p.reg && p.hire < a35, one = addY(p.hire, 1);
      YS.forEach(function(y){
        var a = 0, b = 0, k = 0, n = 0, nk = 0;
        for(var i = 1; i <= 12; i++){
          var e = eom(y, i); if(p.exc || e < p.hire || (p.leave != null && p.leave < e)) continue;
          var always = old60 || p.pref === '장애인' || p.pref === '경력단절', yo = p.reg && (p.conv == null || p.conv <= e) && e >= a15;
          var yng = yo && e < a35, kp = always || p.pref === '북한이탈' || yng || (yo && young0 && e < keep);
          if(!p.short){ a++; if(always || yng) b++; if(kp) k++; }
          if(e >= one){ n++; if(kp) nk++; }
        }
        p.m[y] = a; p.ym[y] = b; p.km[y] = k; p.nm[y] = n; p.nk[y] = nk;
        var w = p.w * 100; T[y] += a * w; Y[y] += b * w; K[y] += k * w; NT[y] += n * w; NY[y] += nk * w;
        if(FT[y] != null){ var ft = F(a * w), fy = F(k * w); FT[y] += ft; FY[y] += fy; if(y === 2025){ p.f25 = ft; p.g25 = fy; } }              // 근로자별로 0.01명 미만을 먼저 버린다
      });
      [2023, 2024, 2025].forEach(function(c){ [1, 2].forEach(function(i){ var y = c + i; if(y > 2026) return; var was = c === 2025 ? p.km[c] : p.ym[c], now = c === 2025 ? p.km[y] : p.ym[y]; CC[c][y] = (CC[c][y] || 0) + (was ? p.m[y] : now) * p.w * 100; }); });
      if(p.exc) p.kind = '제외 (' + p.exc + ')';
      else if(old60) p.kind = '60세 이상'; else if(p.pref) p.kind = p.pref; else if(YS.some(function(y){ return p.ym[y]; })) p.kind = '청년';
      else if(YS.some(function(y){ return p.km[y]; })) p.kind = '청년(간주)';
      if(p.exc) return;
      function two(t, l){ if(p.leave != null && p.leave < addY(t, 2)){ var q = new Date(p.leave).getUTCFullYear(); if(quit[q] != null){ quit[q]++; p.note.push(l + ' 2년 내 퇴사'); } } }
      if(p.conv != null){ var cy = new Date(p.conv).getUTCFullYear(); if(cy === 2023 && p.leave != null && p.leave < addY(p.conv, 2)) p.note.push('2023년 전환공제를 받았으면 납부세액 확인'); if(cy === 2024){ if(p.hire <= U(2023, 5, 30)){ conv++; p.note.push('정규직 전환 1명'); two(p.conv, '전환 후'); } else p.note.push('2023.6.30. 뒤 입사라 전환공제 제외'); } }
      if(p.back != null){ var by = new Date(p.back).getUTCFullYear(); if(by === 2023 && p.leave != null && p.leave < addY(p.back, 2)) p.note.push('2023년 복귀공제를 받았으면 납부세액 확인'); if(leave[by] != null){ if(p.back >= one){ leave[by]++; p.note.push('육아휴직 복귀 1명'); two(p.back, '복직 후'); } else p.note.push('근무 1년 미만이라 복귀공제 제외'); } }
    });
    [T, Y, K, NT, NY, CC[2023], CC[2024], CC[2025]].forEach(function(o){ for(var y in o) o[y] = F(o[y]); });
    return {FT: FT, FY: FY, T: T, Y: Y, K: K, NT: NT, NY: NY, CC: CC, conv: conv, leave: leave, quit: quit};
  }
  // ---- 파일 읽기 (.xlsx, .csv) ----
  function xml(s){ return new DOMParser().parseFromString(s, 'application/xml'); }
  function tags(n, t){ return [].slice.call(n.getElementsByTagNameNS('*', t)); }
  async function unzip(buf){
    var d = new DataView(buf), n = buf.byteLength, e = n - 22; while(e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--; if(e < 0) throw new Error('zip');
    var c = d.getUint16(e + 10, true), o = d.getUint32(e + 16, true), f = {}, dec = new TextDecoder();
    for(var i = 0; i < c; i++){
      var m = d.getUint16(o + 10, true), cs = d.getUint32(o + 20, true), nl = d.getUint16(o + 28, true), lo = d.getUint32(o + 42, true);
      f[dec.decode(new Uint8Array(buf, o + 46, nl))] = {m: m, cs: cs, lo: lo}; o += 46 + nl + d.getUint16(o + 30, true) + d.getUint16(o + 32, true);
    }
    return async function(name){
      var x = f[name]; if(!x) return null; var st = x.lo + 30 + d.getUint16(x.lo + 26, true) + d.getUint16(x.lo + 28, true), u = new Uint8Array(buf, st, x.cs);
      return x.m === 0 ? dec.decode(u) : await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
  }
  function text(si){ return tags(si, 't').filter(function(t){ return t.parentNode.localName !== 'rPh'; }).map(function(t){ return t.textContent; }).join(''); }
  function colNo(r){ var n = 0; for(var i = 0; i < r.length && r.charCodeAt(i) > 64; i++) n = n * 26 + r.charCodeAt(i) - 64; return n - 1; }
  async function xlsx(buf){
    var get = await unzip(buf), wbs = await get('xl/workbook.xml'); if(!wbs) throw new Error('book');
    var wb = xml(wbs), rel = {}, ss = await get('xl/sharedStrings.xml'), S = ss ? tags(xml(ss), 'si').map(text) : [], pr = tags(wb, 'workbookPr')[0], d04 = !!pr && /^(1|true)$/.test(pr.getAttribute('date1904') || '');
    tags(xml(await get('xl/_rels/workbook.xml.rels')), 'Relationship').forEach(function(r){ rel[r.getAttribute('Id')] = r.getAttribute('Target'); });
    var out = [], L = tags(wb, 'sheet');
    for(var i = 0; i < L.length; i++){
      if(/hidden/i.test(L[i].getAttribute('state') || '')) continue;
      var id = L[i].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || L[i].getAttribute('r:id'), t = rel[id]; if(!t) continue;
      var sx = await get(t[0] === '/' ? t.slice(1) : 'xl/' + t); if(!sx) continue; var rows = [];
      tags(xml(sx), 'row').forEach(function(r, ri){ var a = [], rn = +r.getAttribute('r') || ri + 1;
        tags(r, 'c').forEach(function(c, ci){ var ty = c.getAttribute('t'), v = tags(c, 'v')[0], ref = c.getAttribute('r'), val = ty === 'inlineStr' ? text(c) : v ? v.textContent : null; if(ty === 's' && v) val = S[+v.textContent]; a[ref ? colNo(ref) : ci] = val; });
        rows[rn - 1] = a; });
      out.push({name: L[i].getAttribute('name'), rows: rows, d1904: d04});
    }
    return out;
  }
  function csv(s){ var R = [], r = [], c = '', q = false; s = s.replace(/^\ufeff/, ''); var sep = s.split('\n')[0].indexOf('\t') >= 0 ? '\t' : ',';
    for(var i = 0; i < s.length; i++){ var h = s[i]; if(q){ if(h === '"'){ if(s[i + 1] === '"'){ c += '"'; i++; } else q = false; } else c += h; } else if(h === '"') q = true; else if(h === sep){ r.push(c); c = ''; } else if(h === '\n'){ r.push(c.replace(/\r$/, '')); R.push(r); r = []; c = ''; } else c += h; }
    if(c || r.length){ r.push(c); R.push(r); } return R; }
  async function read(file){
    var buf = await file.arrayBuffer(), h = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
    if(h[0] === 0x50 && h[1] === 0x4b) return (await xlsx(buf)).map(function(s){ if(!/20\d\d/.test(s.name)){ var m = file.name.match(/20\d\d/); if(m) s.name += ' ' + m[0]; } return s; });
    if(h[0] === 0xd0 && h[1] === 0xcf) throw new Error('old');
    var s; try{ s = new TextDecoder('utf-8', {fatal: true}).decode(buf); }catch(e){ s = new TextDecoder('euc-kr').decode(buf); }
    return [{name: file.name, rows: csv(s)}];
  }
  return {parse: parse, count: count, read: read, fmt: fmt, birth: birth, date: date};
})();
if(typeof module !== 'undefined') module.exports = ROSTER;
