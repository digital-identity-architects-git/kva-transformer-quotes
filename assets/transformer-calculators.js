/* Transformer calculators (/calculators/). One transformer feeds every tool on the page.
   Code tables: NEC 2023 240.6(A), 250.66, 250.102(C)(1), 250.122, 310.16 (75 °C), 450.3(A) and (B).
   Deep link: /calculators/?kva=500&ph=3&pv=12470&sv=480&z=5#fault */
(function () {
  'use strict';
  var SQ3 = Math.sqrt(3);
  var STD = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1000, 1200, 1600, 2000, 2500, 3000, 4000, 5000, 6000];
  var SMALL = [1, 3, 6, 10];
  var S3 = [3, 6, 9, 15, 30, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 3750, 5000];
  var S1 = [1, 1.5, 2, 3, 5, 7.5, 10, 15, 25, 37.5, 50, 75, 100, 167, 250, 333, 500];
  // size, circular mils (thousands), largest breaker: copper, aluminum, C value in steel conduit: copper, aluminum
  // 14-10 AWG are held to the 240.4(D) limits
  var W = [
    ['14 AWG', 4.11, 15, 0, 389, 0], ['12 AWG', 6.53, 20, 15, 617, 375], ['10 AWG', 10.38, 30, 25, 981, 599],
    ['8 AWG', 16.51, 50, 40, 1557, 951], ['6 AWG', 26.24, 65, 50, 2425, 1481], ['4 AWG', 41.74, 85, 65, 3806, 2346],
    ['3 AWG', 52.62, 100, 75, 4774, 2952], ['2 AWG', 66.36, 115, 90, 5907, 3713], ['1 AWG', 83.69, 130, 100, 7293, 4645],
    ['1/0 AWG', 105.6, 150, 120, 8925, 5777], ['2/0 AWG', 133.1, 175, 135, 10755, 7187], ['3/0 AWG', 167.8, 200, 155, 12844, 8826],
    ['4/0 AWG', 211.6, 230, 180, 15082, 10741], ['250 kcmil', 250, 255, 205, 16483, 12122], ['300 kcmil', 300, 285, 230, 18177, 13910],
    ['350 kcmil', 350, 310, 250, 19704, 15484], ['400 kcmil', 400, 335, 270, 20566, 16671], ['500 kcmil', 500, 380, 310, 22185, 18756],
    ['600 kcmil', 600, 420, 340, 22965, 20093]];
  var EGC = [[15, '14 AWG', '12 AWG'], [20, '12 AWG', '10 AWG'], [60, '10 AWG', '8 AWG'], [100, '8 AWG', '6 AWG'], [200, '6 AWG', '4 AWG'],
    [300, '4 AWG', '2 AWG'], [400, '3 AWG', '1 AWG'], [500, '2 AWG', '1/0 AWG'], [600, '1 AWG', '2/0 AWG'], [800, '1/0 AWG', '3/0 AWG'],
    [1000, '2/0 AWG', '4/0 AWG'], [1200, '3/0 AWG', '250 kcmil'], [1600, '4/0 AWG', '350 kcmil'], [2000, '250 kcmil', '400 kcmil'],
    [2500, '350 kcmil', '600 kcmil'], [3000, '400 kcmil', '600 kcmil'], [4000, '500 kcmil', '750 kcmil'], [5000, '700 kcmil', '1250 kcmil'], [6000, '800 kcmil', '1250 kcmil']];
  var KCM = [105.6, 133.1, 167.8, 211.6, 250, 300, 350, 400, 500, 600, 700, 750, 800, 900, 1000, 1250, 1500, 1750, 2000];
  var AIC = [10, 14, 18, 22, 25, 35, 42, 50, 65, 85, 100, 125, 150, 200];

  function up(a, list) { list = list || STD; for (var i = 0; i < list.length; i++) if (list[i] >= a - 1e-9) return list[i]; return null; }
  function down(a, list) { list = list || STD; for (var i = list.length - 1; i >= 0; i--) if (list[i] <= a + 1e-9) return list[i]; return null; }
  function amps(kva, ph, v) { return kva * 1000 / (v * (ph === 3 ? SQ3 : 1)); }

  function sizeLoad(o) {
    var load = o.unit === 'amps' ? o.x * o.v * (o.ph === 3 ? SQ3 : 1) / 1000 : o.unit === 'kw' ? o.x / o.pf : o.x;
    var need = load * o.cont * (1 + o.growth);
    return { load: load, need: need, size: up(need, o.ph === 3 ? S3 : S1) };
  }

  // 450.3(A) covers any transformer with a winding over 1,000 V; 450.3(B) covers the rest
  function protect(t) {
    var ip = amps(t.kva, t.ph, t.pv), is = amps(t.kva, t.ph, t.sv), mv = Math.max(t.pv, t.sv) > 1000;
    var r = { ip: ip, is: is, mv: mv, ok: true }, all = SMALL.concat(STD);
    if (mv) {
      if (t.z > 10) { r.ok = false; return r; }
      var hi = t.z > 6;
      r.pBkr = ip * (hi ? 4 : 6); r.pFuse = ip * 3; r.both = true;
      if (t.pv <= 1000) { r.p = null; }
      if (t.sv > 1000) { r.sBkr = is * (hi ? 2.5 : 3); r.sFuse = is * (hi ? 2.25 : 2.5); }
      else secondary(r, is);
      return r;
    }
    r.both = t.method === 'both';
    if (r.both) { r.pPct = 250; r.pMax = ip * 2.5; r.p = down(r.pMax, all); }
    else if (ip >= 9) { r.pPct = 125; r.pMax = ip * 1.25; r.p = up(r.pMax); }
    else { r.pPct = ip >= 2 ? 167 : 300; r.pMax = ip * r.pPct / 100; r.p = down(r.pMax, all); }
    if (r.p !== null && r.p < ip) r.p = null;
    secondary(r, is);
    return r;
  }
  function secondary(r, is) {
    if (is < 9) { r.sCap = down(is * 1.67, SMALL.concat(STD)); r.s = r.sCap; r.sPct = 167; if (r.s !== null && r.s < is) r.s = null; return; }
    r.sPct = 125; r.sCap = up(is * 1.25);
    var d = down(is * 1.25); r.s = d !== null && d >= is ? d : up(is);
  }

  // Fewest parallel sets of 600 kcmil or smaller whose 75 °C ampacity is at least the breaker rating
  function wire(a, metal) {
    var c = metal === 'al' ? 3 : 2;
    for (var n = 1; n <= 20; n++) for (var i = 0; i < W.length; i++) if (W[i][c] && W[i][c] >= a / n && (n === 1 || W[i][1] >= 105.6)) return { n: n, w: W[i], area: W[i][1] * n, amp: W[i][c] * n };
    return null;
  }
  function egc(a, metal) { for (var i = 0; i < EGC.length; i++) if (EGC[i][0] >= a) return EGC[i][metal === 'al' ? 2 : 1]; return null; }
  function bin(area, metal) {
    var b = metal === 'al' ? [105.6, 167.8, 250, 500, 900, 1750] : [66.36, 105.6, 167.8, 350, 600, 1100];
    for (var i = 0; i < b.length; i++) if (area <= b[i] + 1e-9) return i; return 6;
  }
  var CUJ = ['8 AWG', '6 AWG', '4 AWG', '2 AWG', '1/0 AWG', '2/0 AWG'];
  function gec(area, metal) { var i = bin(area, metal); return i < 6 ? CUJ[i] : '3/0 AWG'; }
  // Copper jumper. Above the table, 12.5% of the phase area (of the equivalent copper area for aluminum phases)
  function jumper(sec, a, metal) {
    var i = bin(sec.area, metal); if (i < 6) return CUJ[i];
    var area = (metal === 'al' ? wire(a, 'cu').area : sec.area) * 0.125, k = up(area, KCM);
    if (k === null) return Math.ceil(area) + ' kcmil';
    return k < 212 ? { '105.6': '1/0 AWG', '133.1': '2/0 AWG', '167.8': '3/0 AWG', '211.6': '4/0 AWG' }[k] : k + ' kcmil';
  }
  // Volts lost at 75 °C and 0.85 power factor: R from 12.9 (Cu) or 21.2 (Al) ohm-cmil/ft, X about 0.05 ohm per 1,000 ft
  function drop(t, i, run, w, n, metal) {
    var r = (metal === 'al' ? 21.2 : 12.9) / w[1], z = (r * 0.85 + 0.05 * 0.527) / 1000;
    return (t.ph === 3 ? SQ3 : 2) * i * run * z / n;
  }
  function fault(t, o) {
    var fla = amps(t.kva, t.ph, t.sv), z = t.z / 100 * (o.tol ? 0.925 : 1);
    var zs = o.mva > 0 ? t.kva / 1000 / o.mva : 0, isc = fla / (z + zs), out = { fla: fla, isc: isc, panel: null };
    if (o.run > 0 && o.cable) {
      var c = o.cable.w[o.metal === 'al' ? 5 : 4], f = (t.ph === 3 ? SQ3 : 2) * o.run * isc / (c * o.cable.n * t.sv);
      out.panel = isc / (1 + f);
    }
    out.aic = up(isc / 1000, AIC); out.aicPanel = out.panel ? up(out.panel / 1000, AIC) : null;
    return out;
  }
  var api = { amps: amps, sizeLoad: sizeLoad, protect: protect, wire: wire, egc: egc, gec: gec, jumper: jumper, drop: drop, fault: fault };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- page ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var n = function (id) { var v = parseFloat(String($(id).value).replace(/,/g, '')); return isFinite(v) && v >= 0 ? v : 0; };
  var f = function (x, d) { return Number(x).toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 0 : d }); };
  var fa = function (x) { return f(x, x < 100 ? 1 : 0) + ' A'; };
  var set = function (id, v) { $(id).textContent = v; };
  var cable = function (c) { return c ? (c.n > 1 ? c.n + ' × ' : '') + c.w[0] : 'Use busway'; };
  function T() { return { kva: n('t-kva'), ph: +$('t-ph').value, pv: n('t-pv'), sv: n('t-sv'), z: n('t-z'), method: $('b-m').value }; }

  function loadTool() {
    var u = $('k-unit').value, ph = +$('k-ph').value;
    $('k-v-w').hidden = u !== 'amps'; $('k-pf-w').hidden = u !== 'kw';
    var pf = Math.min(1, Math.max(0.5, n('k-pf') || 0.85));
    var r = sizeLoad({ unit: u, x: n('k-x'), v: n('k-v'), ph: ph, pf: pf, cont: +$('k-c').value, growth: n('k-g') / 100 });
    var use = $('k-use');
    if (!(r.load > 0)) { ['k-o1', 'k-o2', 'k-o3', 'k-o4'].forEach(function (i) { set(i, '—'); }); $('k-v1').textContent = 'Enter a load above zero.'; use.hidden = true; return; }
    set('k-o1', f(r.load, 1) + ' kVA'); set('k-o2', f(r.need, 1) + ' kVA');
    set('k-o3', r.size ? f(r.size, 1) + ' kVA' : 'Over ' + (ph === 3 ? '5,000' : '500'));
    set('k-o4', r.size ? f(r.load / r.size * 100) + '%' : '—');
    use.hidden = !r.size;
    if (r.size) { use.dataset.kva = r.size; use.dataset.ph = ph; use.textContent = 'Use ' + f(r.size, 1) + ' kVA in the tools below ↓'; }
    $('k-v1').innerHTML = r.size ? 'Order a <b>' + f(r.size, 1) + ' kVA ' + (ph === 3 ? 'three' : 'single') + '-phase</b> unit. That is the next standard size at or above ' + f(r.need, 1) + ' kVA.'
      : 'That is past the standard ratings for this phase. ' + (ph === 1 ? 'Loads this large normally move to three-phase.' : 'Units this large are engineered to order, so send us the load.');
  }

  function run() {
    var t = T(), ok = t.kva > 0 && t.pv > 0 && t.sv > 0;
    var tag = ok ? f(t.kva, 1) + ' kVA, ' + (t.ph === 3 ? 'three' : 'single') + '-phase, ' + f(t.pv) + ' V to ' + f(t.sv) + ' V, ' + f(t.z, 2) + '% Z' : 'Enter kVA and both voltages in tool 2';
    document.querySelectorAll('[data-using]').forEach(function (e) { e.textContent = tag; });
    document.querySelectorAll('.presets .chip').forEach(function (c) { var d = c.dataset; c.setAttribute('aria-pressed', String(+d.kva === t.kva && +d.ph === t.ph && +d.pv === t.pv && +d.sv === t.sv)); });
    document.querySelectorAll('[data-r]').forEach(function (e) { e.textContent = '—'; });
    ['b-v', 'w-v', 'f-v'].forEach(function (i) { $(i).textContent = 'Enter kVA and both voltages in tool 2.'; });
    if (!ok) return;
    var p = protect(t), metal = $('w-m').value, runFt = n('w-l');
    set('a-o1', fa(p.ip)); set('a-o2', fa(p.is)); set('a-o3', f(t.pv / t.sv, 2) + ' : 1'); set('a-o4', f(t.kva * 0.8, 1) + ' kW');

    /* breaker */
    $('b-m-w').hidden = p.mv; var pd = null;
    if (!p.ok) $('b-v').innerHTML = 'NEC Table 450.3(A) stops at <b>10% impedance</b>. Check the %Z you entered, or have an engineer set the protection.';
    else if (p.mv) {
      set('b-o1', fa(p.pFuse)); set('b-l1', 'Primary fuse, most allowed (300%)');
      set('b-o2', fa(p.pBkr)); set('b-l2', 'Primary breaker, most allowed (' + (t.z > 6 ? 400 : 600) + '%)');
      if (t.sv > 1000) { set('b-o3', fa(p.sFuse)); set('b-l3', 'Secondary fuse, most allowed'); set('b-o4', fa(p.sBkr)); set('b-l4', 'Secondary breaker, most allowed'); }
      $('b-v').innerHTML = 'A winding is over 1,000 V, so <b>Table 450.3(A)</b> applies. The primary figures are ceilings, not picks. Your coordination study sets the real fuse, and pad-mounts ship with the maker\'s own.';
    } else {
      pd = p.p; set('b-o1', pd ? f(pd) + ' A' : 'Special'); set('b-l1', 'Primary breaker or fuse');
      set('b-o2', fa(p.pMax)); set('b-l2', 'Primary limit at ' + p.pPct + '%');
      $('b-v').innerHTML = p.both ? '<b>Table 450.3(B), primary and secondary protected.</b> The primary can go up to 250%, with no rounding up. That gives room for inrush, but the primary wire has to grow with the breaker.'
        : p.pPct === 125 ? '<b>Table 450.3(B), primary-only.</b> 125% of ' + fa(p.ip) + ' is ' + fa(p.pMax) + ', and Note 1 lets you go up to the next standard size. Most secondary conductors still need a main of their own.'
          : '<b>Table 450.3(B), small primary.</b> Under 9 A the limit is 167%, and under 2 A it is 300%. You can\'t round up here.';
    }
    if (p.ok && t.sv <= 1000) {
      set('b-o3', p.s ? f(p.s) + ' A' : 'Over 6,000 A'); set('b-l3', 'Secondary main, typical');
      set('b-o4', p.sCap ? f(p.sCap) + ' A' : '—'); set('b-l4', 'Secondary main, most allowed');
    }

    /* wire */
    var pw = pd && t.pv <= 1000 ? wire(pd, metal) : null, sw = p.ok && p.s && t.sv <= 1000 ? wire(p.s, metal) : null;
    set('w-o1', p.mv && t.pv > 1000 ? 'MV cable' : p.mv ? 'By study' : cable(pw)); set('w-o2', pd ? egc(pd, metal) : '—');
    set('w-o3', t.sv > 1000 ? 'MV cable' : cable(sw)); set('w-o4', sw ? jumper(sw, p.s, metal) : '—'); set('w-o5', sw ? gec(sw.area, metal) : '—');
    if (sw) {
      var pct = drop(t, p.is, runFt, sw.w, sw.n, metal) / t.sv * 100, msg = '';
      set('w-o6', f(pct, 1) + '%');
      if (pct > 3) {
        var fix = null; for (var k = sw.n; k <= 20 && !fix; k++) for (var i = 0; i < W.length; i++) if (W[i][1] >= (k > sw.n ? 105.6 : sw.w[1]) && W[i][metal === 'al' ? 3 : 2] * k >= p.s && drop(t, p.is, runFt, W[i], k, metal) / t.sv <= 0.03) { fix = { n: k, w: W[i] }; break; }
        msg = '<b>Voltage drop is over 3%.</b> ' + (fix ? 'Use ' + cable(fix) + ' for this run, or move' : 'Move') + ' the transformer closer to the load.';
      } else msg = 'Each phase: <b>' + cable(sw) + ' ' + (metal === 'al' ? 'aluminum' : 'copper') + '</b>, good for ' + f(sw.amp) + ' A behind a ' + f(p.s) + ' A main.' + (sw.n > 4 ? ' At ' + sw.n + ' sets, price bus duct too.' : '');
      $('w-v').innerHTML = msg;
    } else $('w-v').textContent = t.sv > 1000 ? 'Conductors over 1,000 V need shielded cable sized from the medium-voltage ampacity tables. Leave that to the engineer.' : 'No single main breaker covers this secondary. Split it into sections or use busway.';

    /* fault */
    if (t.z > 0) {
      var r = fault(t, { mva: n('f-mva'), tol: $('f-tol').value === '1', run: runFt, cable: sw, metal: metal }), ka = function (x) { return f(x / 1000, 1) + ' kA'; };
      set('f-o1', ka(r.isc)); set('f-o2', t.sv > 1000 ? 'By study' : r.aic ? r.aic + ' kAIC' : 'Over 200');
      set('f-o3', r.panel ? ka(r.panel) : '—'); set('f-o4', r.aicPanel ? r.aicPanel + ' kAIC' : '—');
      var tight = t.sv <= 1000 && r.aic && r.isc / 1000 > r.aic * 0.95;
      $('f-v').innerHTML = (tight ? '<b>Tight margin:</b> this is within 5% of a ' + r.aic + ' kAIC rating, so look at the next rating up. ' : '') + (n('f-mva') > 0 ? 'Includes your utility\'s ' + f(n('f-mva')) + ' MVA.' : '<b>Worst case:</b> this assumes the utility can supply unlimited current.') + ' Motors running at the time of the fault add more, often four to six times their full-load amps.' + (t.ph === 1 ? ' On a 120/240 V center tap, a line-to-neutral fault at the terminals can run up to about 1.5 times the figure shown.' : '');
      set('d-f', ka(r.isc));
    } else $('f-v').textContent = 'Enter the nameplate %Z in tool 2.';

    /* one-line drawing */
    set('d-pv', f(t.pv) + ' V'); set('d-pa', fa(p.ip)); set('d-k', f(t.kva, 1) + ' kVA'); set('d-z', f(t.z, 2) + '% Z'); set('d-sv', f(t.sv) + ' V'); set('d-sa', fa(p.is));
    set('d-pb', pd ? f(pd) + ' A' : p.mv ? 'per study' : '—'); set('d-sb', p.s && t.sv <= 1000 ? f(p.s) + ' A main' : 'per study');
  }

  var ids = ['t-kva', 't-ph', 't-pv', 't-sv', 't-z', 'b-m', 'w-m', 'w-l', 'f-mva', 'f-tol'];
  var q = new URLSearchParams(location.search), map = { kva: 't-kva', pv: 't-pv', sv: 't-sv', z: 't-z' };
  Object.keys(map).forEach(function (k) { var v = parseFloat(q.get(k)); if (v > 0) $(map[k]).value = v; });
  if (q.get('ph') === '1' || q.get('ph') === '3') $('t-ph').value = q.get('ph');
  ids.forEach(function (i) { $(i).addEventListener('input', run); $(i).addEventListener('change', run); });
  ['k-unit', 'k-x', 'k-v', 'k-ph', 'k-pf', 'k-c', 'k-g'].forEach(function (i) { $(i).addEventListener('input', loadTool); $(i).addEventListener('change', loadTool); });
  document.querySelectorAll('.presets .chip').forEach(function (c) { c.addEventListener('click', function () { var d = c.dataset; $('t-kva').value = d.kva; $('t-ph').value = d.ph; $('t-pv').value = d.pv; $('t-sv').value = d.sv; $('t-z').value = d.z; run(); }); });
  $('k-use').addEventListener('click', function () {
    $('t-kva').value = this.dataset.kva; $('t-ph').value = this.dataset.ph;
    if ($('k-unit').value === 'amps' && n('k-v') > 0) $('t-sv').value = $('k-v').value;
    run(); $('amps').scrollIntoView();
  });
  function summary() {
    var t = T(); return f(t.kva, 1) + ' kVA ' + (t.ph === 3 ? 'three' : 'single') + '-phase, ' + f(t.pv) + ' V to ' + f(t.sv) + ' V, ' + f(t.z, 2) + '% Z. Full-load amps ' + $('a-o1').textContent + ' primary, ' + $('a-o2').textContent + ' secondary. '
      + $('b-l1').textContent + ': ' + $('b-o1').textContent + '. ' + $('b-l3').textContent + ': ' + $('b-o3').textContent + '. Secondary phase conductors: ' + $('w-o3').textContent + '. Fault current at the terminals: ' + $('f-o1').textContent + '.';
  }
  $('s-copy').addEventListener('click', function () {
    var t = T(), b = this, link = location.origin + '/calculators/?kva=' + t.kva + '&ph=' + t.ph + '&pv=' + t.pv + '&sv=' + t.sv + '&z=' + t.z;
    var done = function (m) { b.textContent = m; setTimeout(function () { b.textContent = 'Copy these results'; }, 2500); };
    if (navigator.clipboard) navigator.clipboard.writeText(summary() + '\n' + link).then(function () { done('Copied'); }, function () { done('Copy was blocked'); }); else done('Copy not supported here');
  });
  document.querySelectorAll('[data-quote]').forEach(function (a) { a.addEventListener('click', function () {
    var t = T(); if (!(t.kva > 0)) return;
    $('q-kva').value = t.kva; $('q-phase').value = t.ph === 3 ? 'Three-phase' : 'Single-phase'; $('q-pv').value = t.pv + ' V'; $('q-sv').value = t.sv + ' V';
    if (!$('q-msg').value || $('q-msg').dataset.auto) { $('q-msg').value = 'From the calculators: ' + summary(); $('q-msg').dataset.auto = '1'; }
  }); });
  $('q-msg').addEventListener('input', function () { delete this.dataset.auto; });
  loadTool(); run();

  var links = [].slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  if ('IntersectionObserver' in window) {
    var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); }); }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { ob.observe(s); });
  }
})();
