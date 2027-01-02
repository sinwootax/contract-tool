/* 가산세 계산 화면 */
(function(){
'use strict';
var $ = function(i){ return document.getElementById(i); }, DAY = PEN.DAY, W = '일월화수목금토', mode = 'file', duty = [], touched = {};
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
function iso(t){ return new Date(t).toISOString().slice(0, 10); }
function day(t){ var d = new Date(t); return d.getUTCFullYear() + '. ' + (d.getUTCMonth() + 1) + '. ' + d.getUTCDate() + '.(' + W[d.getUTCDay()] + ')'; }
function val(i){ return +$(i).value.replace(/\D/g, '') || 0; }
function dt(i){ var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec($(i).value); return m && +m[1] >= 2000 ? PEN.D(+m[1], +m[2], +m[3]) : NaN; }
function won(n){ return PEN.han(n) + '원'; }
function seg(id){ var b = $(id).querySelector('[aria-pressed=true]'); return b.dataset.v; }
var n = new Date(Date.now() + 324e5), today = PEN.D(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate());
['cFile', 'cPay', 'wPay', 'bPay'].forEach(function(i){ $(i).value = iso(today); });
/* 자주 쓰는 신고기한 */
function presets(){
  var t = $('cTax').value, a = [], Y = n.getUTCFullYear();
  for(var y = Y; y > Y - 6; y--){ var p = (y - 1);
    if(t === 'vat') a.push([y, 10, 25, y + '년 2기 예정'], [y, 7, 25, y + '년 1기 확정'], [y, 4, 25, y + '년 1기 예정'], [y, 1, 25, p + '년 2기 확정']);
    if(t === 'inc') a.push([y, 6, 30, p + '년 귀속 (성실신고확인)'], [y, 5, 31, p + '년 귀속']);
    if(t === 'corp') a.push([y, 4, 30, p + '년 12월 결산 (성실신고확인)'], [y, 3, 31, p + '년 12월 결산']);
  }
  a = a.map(function(x){ return [PEN.next(PEN.D(x[0], x[1], x[2]), 1), x[3]]; }).filter(function(x){ return x[0] <= today + 31 * DAY; });
  $('cPreW').hidden = !a.length; $('cPre').innerHTML = '<option value="">직접 입력</option>' + a.map(function(x){ return '<option value="' + iso(x[0]) + '">' + x[1] + ' · ' + day(x[0]) + '</option>'; }).join('');
  if(a.length && !touched.due){ var f = a.filter(function(x){ return x[0] < today && x[1].indexOf('성실') < 0; })[0] || a[0]; $('cPre').value = iso(f[0]); $('cDue').value = iso(f[0]); }
}
(function(){ var y = n.getUTCFullYear(), m = n.getUTCMonth(), h = '<option value="">직접 입력</option>'; for(var i = 0; i < 24; i++){ var d = PEN.next(Date.UTC(y, m - i, 10), 1), p = new Date(Date.UTC(y, m - i - 1, 1)); h += '<option value="' + iso(d) + '">' + p.getUTCFullYear() + '년 ' + (p.getUTCMonth() + 1) + '월 지급분 · ' + day(d) + '</option>'; } $('wPre').innerHTML = h; $('wPre').selectedIndex = Date.UTC(y, m, 10) < today ? 1 : 2; $('wDue').value = $('wPre').value; })();
/* 발급·제출 가산세 줄 */
(function(){ var g = '', h = '<option value="">항목을 고르면 추가됩니다</option>'; PEN.DUTY.forEach(function(d, i){ if(d[0] !== g){ h += (g ? '</optgroup>' : '') + '<optgroup label="' + d[0] + '">'; g = d[0]; } h += '<option value="' + i + '">' + PEN.name(d) + '</option>'; }); $('dAdd').innerHTML = h + '</optgroup>'; $('dY').innerHTML = TAX.YEARS.map(function(y){ return '<option' + (y === Math.min(2027, n.getUTCFullYear()) ? ' selected' : '') + '>' + y + '</option>'; }).join(''); })();
function drawDuty(){ var y = +$('dY').value; $('dList').innerHTML = duty.map(function(x, k){ var d = PEN.DUTY[x.i], c = PEN.at(d[5], y); return '<div class="dr"><b>' + esc(PEN.name(d)) + ' <i>' + PEN.pc(PEN.at(d[2], y)) + '</i></b><label>' + esc(d[3]) + '<input class="mny" inputmode="numeric" data-k="' + k + '" value="' + (x.a ? PEN.han(x.a) : '') + '" placeholder="0"></label>' + (d[4] ? '<label class="ck"><input type="checkbox" data-c="' + k + '"' + (x.on ? ' checked' : '') + '>' + esc(c) + ' (' + d[4] + '% 감면)</label>' : '<span class="nk">감면 없음</span>') + '<button type="button" class="u-btn" data-x="' + k + '" aria-label="' + esc(d[1]) + ' 지우기">지우기</button></div>'; }).join(''); }
$('dAdd').onchange = function(){ if(this.value === '') return; duty.push({i: +this.value, a: 0, on: false}); this.value = ''; drawDuty(); run(); var q = $('dList').querySelectorAll('input.mny'); q[q.length - 1].focus(); };
$('dY').onchange = function(){ drawDuty(); run(); };
$('dList').oninput = function(e){ var t = e.target; if(t.dataset.k){ comma(t); duty[+t.dataset.k].a = +t.value.replace(/\D/g, '') || 0; } run(); };
$('dList').onchange = function(e){ if(e.target.dataset.c){ duty[+e.target.dataset.c].on = e.target.checked; run(); } };
$('dList').onclick = function(e){ var b = e.target.closest('[data-x]'); if(b){ duty.splice(+b.dataset.x, 1); drawDuty(); run(); } };
function comma(t){ var p = t.value.slice(0, t.selectionStart).replace(/\D/g, '').length, v = t.value.replace(/\D/g, '').slice(0, 14); t.value = v ? (+v).toLocaleString('ko-KR') : ''; var i = 0, c = 0; while(c < p && i < t.value.length){ if(/\d/.test(t.value[i])) c++; i++; } try{ t.setSelectionRange(i, i); }catch(e){} }
var last = '';
function run(){
  var R, base = 0, err = '', o, extra = '';
  if(mode === 'file'){
    var tax = $('cTax').value, kind = seg('cKind'), bad = +$('cBad').value, biz = tax === 'inc' || tax === 'corp';
    $('cBadW').hidden = $('cRedW').hidden = $('cFileW').hidden = kind === 'pay'; $('cRevW').hidden = !(biz && (kind === 'late' || kind === 'fix' && bad)); $('cZeroW').hidden = !(tax === 'vat' && kind !== 'pay');
    $('cAmtT').textContent = kind === 'late' ? '신고하지 않은 납부세액' : kind === 'fix' ? '덜 신고한 납부세액' : '내지 않은 세액'; $('cRevT').textContent = kind === 'late' ? '수입금액 (법인·복식부기의무자)' : '부정하게 줄인 수입금액 (법인·복식부기의무자)';
    o = {tax: tax, kind: kind, bad: bad, amt: val('cAmt'), rev: val('cRev'), zero: val('cZero'), due: dt('cDue'), file: dt('cFile'), pay: dt('cPay'), red: $('cRed').value}; base = o.amt;
    if(isNaN(o.due)) err = '법정신고기한을 입력하세요.'; else if(kind !== 'pay' && isNaN(o.file)) err = '신고하는 날을 입력하세요.'; else if(isNaN(o.pay)) err = '납부하는 날을 입력하세요.'; else R = PEN.filing(o);
  }else if(mode === 'wh'){ o = {amt: val('wAmt'), local: $('wLoc').checked, due: dt('wDue'), pay: dt('wPay')}; base = o.amt + (o.local ? Math.floor(o.amt / 10) : 0); if(isNaN(o.due) || isNaN(o.pay)) err = '납부기한과 납부하는 날을 입력하세요.'; else R = PEN.wh(o); }
  else{ o = {kind: $('bKind').value, amt: val('bAmt'), due: dt('bDue'), pay: dt('bPay')}; base = o.amt; if(isNaN(o.due)) err = '고지서에 적힌 납부기한을 입력하세요.'; else if(isNaN(o.pay)) err = '납부하는 날을 입력하세요.'; else R = PEN.bill(o); }
  $('dutyW').hidden = mode !== 'file';   // 원천세·고지서 체납에는 세금계산서·명세서 가산세가 없다
  var rows = R ? R.rows.slice() : [], note = R ? R.note.slice() : []; if(!base) rows = rows.filter(function(r){ return r.a; });
  if(mode === 'file') duty.forEach(function(x){ if(x.a) rows.push(PEN.duty(x.i, +$('dY').value, x.a, x.on)); });
  var b = 0, c = 0; rows.forEach(function(r){ b += r.a; c += r.c || 0; });
  if(R && R.moved) note.unshift('입력한 기한이 쉬는 날이라 다음 평일인 ' + day(R.due) + '을 기한으로 계산했습니다.');
  if(R && R.late && R.late.amb) note.push('기한은 2026년 6월 이전이고 납부는 7월 이후인 경우는 일수 세는 법이 법에 뚜렷하지 않아 납부일 전날까지로 셌습니다. 하루 차이가 날 수 있습니다.'); else if(R && R.late && R.late.ex) note.push('2026년 7월 1일 이후 납부분이라 납부일은 빼고 전날까지 셌습니다.');
  if(R && mode === 'file' && o.tax === 'local' && o.due < PEN.D(2023, 1, 1)) note.push('지방세는 2022년 이전의 예전 이율을 반영하지 않았습니다.');
  if(R && !isNaN(o.pay) && o.pay > PEN.D(2027, 12, 31) || R && o.file > PEN.D(2027, 12, 31)) note.push('2028년 이후 공휴일과 바뀐 법은 반영되어 있지 않습니다.');
  $('rTot').textContent = $('rMini').textContent = won(b - c); $('rBase').textContent = won(base); $('rSum').textContent = won(base + b - c); $('rCut').textContent = c ? '-' + won(c) : '0원'; $('rBef').textContent = won(b);
  var tag = R && o.kind !== 'pay' && mode === 'file' && !R.ok ? (R.red ? R.red + '% 감면 · ' + R.why + (R.tier ? ' (' + day(R.tier.end) + '까지)' : '') : '감면 없음 · ' + R.why) : ''; $('rTag').textContent = tag; $('rTag').hidden = !tag; $('rTag').className = 'tagl' + (R && R.red ? '' : ' no');
  $('rBody').innerHTML = rows.length ? '<div class="tw"><table><thead><tr><th>항목</th><th>계산</th><th class="n">감면 전</th><th class="n">감면</th><th class="n">낼 금액</th></tr></thead><tbody>' + rows.map(function(r){ return '<tr><th scope="row">' + esc(r.n) + '</th><td class="r">' + esc(r.f) + '</td><td class="n">' + won(r.a) + '</td><td class="n cut">' + (r.c ? '-' + won(r.c) + '<small>' + r.r + '%</small>' : '-') + '</td><td class="n v">' + won(r.p) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="none2">' + esc(err || (R && R.ok && base ? note.shift() : '금액을 입력하면 계산됩니다.')) + '</p>';
  // 언제 신고하면 얼마인지
  var tl = ''; if(R && mode === 'file' && o.kind !== 'pay' && base && o.red === 'auto'){ var T = PEN.tiers(o.kind, R.due, o.tax === 'local', o.file), done = false;
    tl = '<h3>신고 시기에 따른 가산세</h3><div class="tw"><table><thead><tr><th>기한이 지난 뒤</th><th>마지막 날</th><th class="n">감면율</th><th class="n">그날 신고·납부하면</th></tr></thead><tbody>' + T.map(function(t){ var q = {}; for(var k in o) q[k] = o[k]; q.file = q.pay = t.end; var on = R.tier && R.tier.end === t.end, past = t.end < o.file; return '<tr class="' + (on ? 'on' : past ? 'past' : '') + '"><th scope="row">' + t.t + (on ? '<span class="new">지금 입력</span>' : '') + '</th><td>' + day(t.end) + '</td><td class="n">' + t.r + '%</td><td class="n v">' + won(PEN.filing(q).total) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="hint">무신고·과소신고가산세와 납부지연가산세를 더한 금액입니다. 따로 추가한 발급·제출 가산세는 넣지 않았습니다.</p>'; }
  $('rTime').innerHTML = tl; $('rNote').innerHTML = note.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('');
  $('rCond').textContent = R && R.due && !isNaN(o.pay) ? (mode === 'file' ? $('cTax').selectedOptions[0].text + ' · ' : mode === 'wh' ? '원천세 · ' : $('bKind').selectedOptions[0].text + ' 고지서 · ') + '기한 ' + day(R.due) + (mode === 'file' && o.kind !== 'pay' ? ' · 신고 ' + day(o.file) : '') + ' · 납부 ' + day(o.pay) : '';
  last = ['[가산세 계산]'].concat(R && R.due ? ['기한: ' + day(R.due) + (mode === 'file' && o.kind !== 'pay' ? ', 신고: ' + day(o.file) : '') + ', 납부: ' + day(o.pay)] : [], rows.map(function(r){ return r.n + ': ' + won(r.p) + (r.c ? ' (' + won(r.a) + '에서 ' + r.r + '% 감면)' : ''); }), ['가산세 합계: ' + won(b - c), '세금 포함 낼 금액: ' + won(base + b - c)]).join('\n'); $('copy').disabled = !rows.length;
}
document.querySelectorAll('#calc .mny').forEach(function(t){ t.addEventListener('input', function(){ comma(t); run(); }); });
document.querySelectorAll('#calc input[type=date], #calc select:not(#dAdd):not(#dY), #wLoc').forEach(function(t){ t.addEventListener('change', run); });
$('cTax').addEventListener('change', function(){ touched.due = 0; $('cPre').value = ''; presets(); run(); });
$('cPre').onchange = function(){ if(this.value){ $('cDue').value = this.value; } run(); }; $('cDue').addEventListener('input', function(){ touched.due = 1; $('cPre').value = ''; run(); });
$('wPre').onchange = function(){ if(this.value) $('wDue').value = this.value; run(); }; $('wDue').addEventListener('input', function(){ $('wPre').value = ''; run(); });
$('cFile').addEventListener('change', function(){ if(!touched.pay){ $('cPay').value = this.value; run(); } }); $('cPay').addEventListener('input', function(){ touched.pay = 1; });
document.querySelectorAll('.sg').forEach(function(g){ g.onclick = function(e){ var b = e.target.closest('button'); if(!b) return; [].forEach.call(g.children, function(x){ x.setAttribute('aria-pressed', x === b); }); if(g.id === 'cMode'){ mode = b.dataset.v; ['file', 'wh', 'bill'].forEach(function(m){ $('f-' + m).hidden = m !== mode; }); } run(); }; });
$('copy').onclick = function(){ var b = this, ok = function(t){ b.textContent = t; setTimeout(function(){ b.textContent = '결과 복사'; }, 1600); }; if(navigator.clipboard) navigator.clipboard.writeText(last).then(function(){ ok('복사했습니다'); }, function(){ ok('복사하지 못했습니다'); }); else ok('복사하지 못했습니다'); };
/* 넓은 화면은 표 옆 칸에 늘 보이고, 좁은 화면(900px 이하)은 버튼으로 표와 계산을 바꿔 본다 */
var small = matchMedia('(max-width:900px)'), tt = '';
function view(c){ document.body.classList.toggle('calc', c); $('calcBtn').textContent = c ? '세율·가산세표' : '가산세 계산'; window.scrollTo(0, 0); }
$('calcBtn').onclick = function(){ view(!document.body.classList.contains('calc')); };
small.addEventListener('change', function(){ view(false); });
document.addEventListener('click', function(e){ if(!e.target.closest('[data-calc]')) return; if(small.matches) view(true); $('calc').scrollTop = 0; $({file: 'cAmt', wh: 'wAmt', bill: 'bAmt'}[mode]).focus(); });
$('cPrint').onclick = function(){ var was = document.body.classList.contains('calc'); tt = document.title; document.title = '가산세·감면 계산'; document.body.classList.add('calc'); window.print(); document.title = tt; if(!was) document.body.classList.remove('calc'); };
presets(); drawDuty(); run(); if(location.hash === '#calc' && small.matches) view(true);
})();
