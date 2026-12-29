/* Transformer calculator engine and page wiring for /transformer-calculator/.
   compute() is pure, so scripts/test_transformer_calculator.js can check it in Node.
   Code basis: NEC 2023. Ampacity 310.16 (75 °C), impedance Chapter 9 Table 9. */
(function (root) {
  'use strict';
  var R3 = Math.sqrt(3);
  var S1 = [1, 1.5, 2, 3, 5, 7.5, 10, 15, 25, 37.5, 50, 75, 100, 167, 250, 333, 500];
  var S3 = [3, 6, 9, 15, 30, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000, 1500, 2000, 2500, 3750, 5000];
  /* 240.6(A) standard ratings; 1, 3, 6 and 10 A are fuse sizes */
  var OCPD = [1, 3, 6, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1000, 1200, 1600, 2000, 2500, 3000, 4000, 5000, 6000];
  var AIC = [10, 14, 18, 22, 25, 35, 42, 50, 65, 85, 100, 125, 150, 200];
  /* name, kcmil, Cu 75C, Al 75C, X in PVC, X in steel, R Cu, R Al (ohms per 1,000 ft) */
  var W = [
    ['14 AWG', 4.11, 15, 0, .058, .073, 3.1, 0], ['12 AWG', 6.53, 20, 15, .054, .068, 2.0, 3.2],
    ['10 AWG', 10.38, 30, 25, .050, .063, 1.2, 2.0], ['8 AWG', 16.51, 50, 40, .052, .065, .78, 1.3],
    ['6 AWG', 26.24, 65, 50, .051, .064, .49, .81], ['4 AWG', 41.74, 85, 65, .048, .060, .31, .51],
    ['3 AWG', 52.62, 100, 75, .047, .059, .25, .40], ['2 AWG', 66.36, 115, 90, .045, .057, .20, .32],
    ['1 AWG', 83.69, 130, 100, .046, .057, .16, .25], ['1/0 AWG', 105.6, 150, 120, .044, .055, .12, .20],
    ['2/0 AWG', 133.1, 175, 135, .043, .054, .10, .16], ['3/0 AWG', 167.8, 200, 155, .042, .052, .079, .13],
    ['4/0 AWG', 211.6, 230, 180, .041, .051, .063, .10], ['250 kcmil', 250, 255, 205, .041, .052, .054, .086],
    ['300 kcmil', 300, 285, 230, .041, .051, .045, .072], ['350 kcmil', 350, 310, 250, .040, .050, .039, .063],
    ['400 kcmil', 400, 335, 270, .040, .049, .035, .055], ['500 kcmil', 500, 380, 310, .039, .048, .029, .045],
    ['600 kcmil', 600, 420, 340, .039, .048, .025, .038]
  ];
  var BIG = [250, 300, 350, 400, 500, 600, 750, 800, 900, 1000, 1250, 1500, 1750, 2000];
  /* 250.122: device rating, copper, aluminum */
  var EGC = [[15, '14 AWG', '12 AWG'], [20, '12 AWG', '10 AWG'], [60, '10 AWG', '8 AWG'], [100, '8 AWG', '6 AWG'], [200, '6 AWG', '4 AWG'], [300, '4 AWG', '2 AWG'], [400, '3 AWG', '1 AWG'], [500, '2 AWG', '1/0 AWG'], [600, '1 AWG', '2/0 AWG'], [800, '1/0 AWG', '3/0 AWG'], [1000, '2/0 AWG', '4/0 AWG'], [1200, '3/0 AWG', '250 kcmil'], [1600, '4/0 AWG', '350 kcmil'], [2000, '250 kcmil', '400 kcmil'], [2500, '350 kcmil', '600 kcmil'], [3000, '400 kcmil', '600 kcmil'], [4000, '500 kcmil', '750 kcmil'], [5000, '700 kcmil', '1250 kcmil'], [6000, '800 kcmil', '1250 kcmil']];
  /* 10 CFR 431.196 minimum efficiency, units made from 2016: low-voltage dry at 35 % load; the rest at 50 % */
  var EFF = {
    dry3: [[15, 97.89], [30, 98.23], [45, 98.40], [75, 98.60], [112.5, 98.74], [150, 98.83], [225, 98.94], [300, 99.02], [500, 99.14], [750, 99.23], [1000, 99.28]],
    dry1: [[15, 97.70], [25, 98.00], [37.5, 98.20], [50, 98.30], [75, 98.50], [100, 98.60], [167, 98.70], [250, 98.80], [333, 98.90]],
    mv3: [[15, 97.18], [30, 97.63], [45, 97.86], [75, 98.13], [112.5, 98.36], [150, 98.51], [225, 98.69], [300, 98.81], [500, 98.99], [750, 99.12], [1000, 99.20], [1500, 99.30], [2000, 99.36], [2500, 99.41]],
    liq3: [[15, 98.65], [30, 98.83], [45, 98.92], [75, 99.03], [112.5, 99.11], [150, 99.16], [225, 99.23], [300, 99.27], [500, 99.35], [750, 99.40], [1000, 99.43], [1500, 99.48], [2000, 99.51], [2500, 99.53]],
    liq1: [[10, 98.70], [15, 98.82], [25, 98.95], [37.5, 99.05], [50, 99.11], [75, 99.19], [100, 99.25], [167, 99.33], [250, 99.39], [333, 99.43], [500, 99.49]]
  };
  /* Published Dec 2026 US asking prices, new, equipment only (same figures as the cited table on the page) */
  var PRICE = {
    dry3: { 75: [4164, 6685], 150: [9497, 9497], 500: [22000, 27000] },
    liq3: { 75: [17343, 28674], 300: [22641, 37235], 500: [25964, 53785], 750: [29453, 56870], 1000: [35129, 64955], 2000: [61569, 121440], 2500: [70620, 135457] }
  };

  function up(list, x) { for (var i = 0; i < list.length; i++) if (list[i] >= x - 1e-6) return list[i]; return null; }
  function down(list, x) { var r = null; for (var i = 0; i < list.length; i++) if (list[i] <= x + 1e-6) r = list[i]; return r; }

  /* fewest parallel sets (1/0 and larger, 310.10(G)) whose ampacity covers the device */
  function wire(amps, mat) {
    var c = mat === 'al' ? 3 : 2;
    for (var n = 1; n <= 20; n++) for (var i = 0; i < W.length; i++) {
      if (n > 1 && W[i][1] < 105) continue;
      if (W[i][c] && W[i][c] * n >= amps) return { n: n, i: i, name: W[i][0], kcmil: W[i][1], amp: W[i][c] * n, mat: mat };
    }
    return null;
  }
  function wtxt(w) { return w ? (w.n > 1 ? w.n + ' sets of ' : '') + w.name + (w.mat === 'al' ? ' Al' : ' Cu') : null; }
  function egc(a, mat) { for (var i = 0; i < EGC.length; i++) if (EGC[i][0] >= a) return EGC[i][mat === 'al' ? 2 : 1] + (mat === 'al' ? ' Al' : ' Cu'); return null; }

  /* copper system bonding jumper, Table 250.102(C)(1), and copper GEC, Table 250.66 */
  function bond(w, dev) {
    var a = w.n * w.kcmil, al = w.mat === 'al', t = al ?
      [[105.6, '8 AWG'], [167.8, '6 AWG'], [250, '4 AWG'], [500, '2 AWG'], [900, '1/0 AWG'], [1750, '2/0 AWG']] :
      [[66.4, '8 AWG'], [105.6, '6 AWG'], [167.8, '4 AWG'], [350, '2 AWG'], [600, '1/0 AWG'], [1100, '2/0 AWG']];
    var g = null;
    for (var i = 0; i < t.length; i++) if (a <= t[i][0]) { g = t[i][1]; break; }
    if (g) return { sbj: g + ' Cu', gec: g + ' Cu', rule: false };
    /* above the table: 12.5 % of the copper area (Note 1; aluminum phases use the equivalent copper set) */
    var cu = al ? wire(dev, 'cu') : w, need = cu.n * cu.kcmil * 0.125, s;
    s = need <= 133.1 ? '2/0 AWG' : need <= 167.8 ? '3/0 AWG' : need <= 211.6 ? '4/0 AWG' : up(BIG, need) + ' kcmil';
    return { sbj: s + ' Cu', gec: '3/0 AWG Cu', rule: true };
  }

  function defaultZ(kva, type, ph) {
    if (type === 'liquid') return ph === 1 ? 2 : kva <= 150 ? 2.5 : kva <= 300 ? 3 : kva <= 500 ? 4 : 5.75;
    return kva <= 30 ? 3 : kva <= 75 ? 4.5 : kva <= 150 ? 4.5 : kva <= 300 ? 5 : 5.75;
  }
  function eff(tab, kva) {
    var t = EFF[tab], i;
    if (!t) return null;
    if (kva <= t[0][0]) return t[0][1];
    for (i = 1; i < t.length; i++) if (kva <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (kva - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  }
  function lossModel(kva, type, ph, mv) {
    var tab = type === 'liquid' ? 'liq' + ph : (mv && ph === 3 ? 'mv3' : 'dry' + ph);
    var e = eff(tab, kva), t = tab.indexOf('dry') === 0 ? 0.35 : 0.5;
    var p = t * kva * 1000 * (100 / e - 1), nl = p * (tab.indexOf('liq') === 0 ? 1 / 3 : 0.4);
    var last = EFF[tab][EFF[tab].length - 1][0];
    return { nl: nl, ll: (p - nl) / (t * t), eff: e, tab: tab, inTable: kva >= EFF[tab][0][0] && kva <= last };
  }

  function compute(o) {
    var three = o.ph === 3, k = three ? R3 : 1, L = three ? S3 : S1, r = { in: o, ph: o.ph };
    /* 1. load to kVA */
    if (o.mode === 'size') { r.load = o.load; r.design = o.load; r.kva = o.load; }
    else {
      r.load = o.mode === 'amps' ? o.vs * o.load * k / 1000 : o.mode === 'kw' ? o.load / o.pf : o.load;
      r.design = r.load * (o.cont ? 1.25 : 1) * (1 + o.growth / 100);
      r.kva = up(L, r.design);
    }
    r.pct = r.kva ? r.load / r.kva * 100 : null;
    if (!(r.load > 0) || !r.kva) return r;
    var kva = r.kva;
    /* 2. full-load amps */
    r.ip = kva * 1000 / (o.vp * k); r.is = kva * 1000 / (o.vs * k);
    r.mv = o.vp > 1000;
    /* 3. overcurrent protection, 450.3 */
    r.z = o.z || defaultZ(kva, o.type, o.ph);
    if (!r.mv) {
      if (r.ip >= 9) { r.pTyp = up(OCPD, r.ip * 1.25); r.pOnly = r.pTyp; r.pBasis = '125%, next standard size up (Note 1)'; }
      else { var m = r.ip >= 2 ? 1.67 : 3; r.pTyp = down(OCPD, r.ip * m); r.pOnly = r.pTyp; r.pBasis = m === 3 ? '300% maximum (under 2 A)' : '167% maximum (under 9 A)'; }
      r.pMax = down(OCPD, r.ip * 2.5);
      if (r.pMax !== null && r.pTyp !== null && r.pMax < r.pTyp) r.pMax = r.pTyp;
    } else {
      r.pFuse = r.ip * 3; r.pCb = r.ip * (r.z > 6 ? 4 : 6); r.zOver = r.z > 10;
    }
    if (r.is >= 9 || r.mv) {
      r.sMax = up(OCPD, r.is * 1.25);
      r.sTyp = down(OCPD, r.is * 1.25);
      if (r.sTyp === null || r.sTyp < r.is) r.sTyp = r.sMax;
    } else { r.sTyp = r.sMax = down(OCPD, r.is * 1.67); }
    r.main = o.main === 'max' ? r.sMax : r.sTyp;
    /* a main below 125 % of a continuous load would trip the plan, so step up to the maximum */
    if (r.main && o.mode !== 'size') {
      var need = r.load * (o.cont ? 1.25 : 1) * 1000 / (o.vs * k);
      if (r.main < need && r.sMax > r.main) { r.main = r.sMax; r.bumped = true; }
    }
    /* 4. conductors sized to the full device rating */
    if (!r.mv && r.pTyp) { r.pw = wire(r.pTyp, o.mat); r.pEgc = egc(Math.max(r.pTyp, 15), o.mat); }
    if (r.main) {
      r.sw = wire(r.main, o.mat); r.sEgc = egc(Math.max(r.main, 15), o.mat);
      if (r.sw) r.bond = bond(r.sw, r.main);
    }
    /* 5. fault current at the secondary terminals, then at the main */
    var zt = r.z, src = 0;
    if (o.sca > 0) src = kva / (o.vp * o.sca * k) * 100000; /* source impedance as % on the unit's kVA base */
    r.src = src;
    r.isc = r.is * 100 / (zt + src);
    var hi = r.is * 100 / (zt * 0.925 + src);
    r.mid = three === false && o.cfg === '120/240';
    if (r.mid) hi *= 1.5;                       /* line-to-neutral at a center-tapped winding */
    r.motor = 4 * r.is * (o.motor || 0) / 100;
    r.iscMax = hi + r.motor;
    r.aicT = up(AIC, r.iscMax / 1000);
    r.len = o.len;
    if (r.sw && o.len > 0) {
      var w = W[r.sw.i], rc = (o.mat === 'al' ? w[7] : w[6]) * 0.838, zc = Math.sqrt(rc * rc + w[4] * w[4]) / 1000 / r.sw.n;
      var f = (three ? R3 : 2) * o.len * hi * zc / o.vs;
      r.iscMain = hi / (1 + f) + r.motor;
    } else r.iscMain = r.iscMax;
    r.aicM = up(AIC, r.iscMain / 1000);
    /* 6. voltage drop to the main at the load current */
    if (r.sw) {
      var il = o.mode === 'size' ? r.is : r.load * 1000 / (o.vs * k), x = W[r.sw.i], pf = o.pf || 0.85;
      var ze = ((o.mat === 'al' ? x[7] : x[6]) * pf + x[5] * Math.sqrt(1 - pf * pf)) / 1000 / r.sw.n;
      r.il = il; r.vd = (three ? R3 : 2) * il * o.len * ze; r.vdPct = r.vd / o.vs * 100;
    }
    /* 7. secondary conductor length, 240.21(C) */
    r.tap = o.len <= 10 ? 10 : o.len <= 25 ? 25 : 99;
    /* 8. losses, heat, running cost */
    var lm = lossModel(kva, o.type, o.ph, r.mv), ld = (o.mode === 'size' ? 0.5 : r.load / kva);
    r.lm = lm; r.ld = ld; r.w = lm.nl + lm.ll * ld * ld; r.btu = r.w * 3.412; r.cost = r.w * 8.76 * (o.rate || 0);
    /* 9. budget, only where a published price exists */
    var pk = o.type === 'liquid' ? 'liq3' : 'dry3';
    r.price = three && (o.type === 'liquid' ? r.mv : !r.mv) ? PRICE[pk][kva] || null : null;
    return r;
  }

  var api = { compute: compute, wire: wire, wtxt: wtxt, egc: egc, defaultZ: defaultZ, S1: S1, S3: S3, up: up, OCPD: OCPD };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- page wiring ---------- */
  var $ = function (id) { return document.getElementById(id); };
  if (!$('job')) return;
  var n = function (x, d) { return Number(x).toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 0 : d }); };
  var num = function (id, lo, hi, d) { var v = parseFloat($(id).value); if (isNaN(v)) v = d; return Math.min(hi, Math.max(lo, v)); };
  var ka = function (a) { return n(a / 1000, 1) + ' kA'; };
  var money = function (x) { return '$' + n(x); };
  var P = {
    3: { p: [['208', '208 V'], ['240', '240 V'], ['480', '480 V'], ['600', '600 V'], ['2400', '2,400 V'], ['4160', '4,160 V'], ['12470', '12,470 V'], ['13200', '13,200 V'], ['13800', '13,800 V'], ['24940', '24,940 V'], ['34500', '34,500 V']],
      s: [['208Y', '208Y/120 V'], ['240', '240 V delta'], ['480Y', '480Y/277 V'], ['480', '480 V delta'], ['600Y', '600Y/347 V']], dp: '480', ds: '208Y' },
    1: { p: [['208', '208 V'], ['240', '240 V'], ['277', '277 V'], ['480', '480 V'], ['600', '600 V'], ['2400', '2,400 V'], ['7200', '7,200 V'], ['7620', '7,620 V'], ['14400', '14,400 V']],
      s: [['120/240', '120/240 V'], ['120', '120 V'], ['240', '240 V'], ['480', '480 V']], dp: '480', ds: '120/240' }
  };
  var SV = { '208Y': 208, '240': 240, '480Y': 480, '480': 480, '600Y': 600, '120/240': 240, '120': 120 };
  var ids = ['j-ph', 'j-vp', 'j-vs', 'j-mode', 'j-load', 'j-pf', 'j-cont', 'j-growth', 'j-type', 'j-z', 'j-mat', 'j-len', 'j-main', 'j-sca', 'j-motor', 'j-rate'];
  var fresh = true, last = null;

  function opts(id, list, def) {
    var s = $(id), keep = s.value; s.innerHTML = '';
    list.forEach(function (v) { var e = document.createElement('option'); e.value = v[0]; e.textContent = v[1]; s.appendChild(e); });
    s.value = list.some(function (v) { return v[0] === keep; }) ? keep : def;
  }
  function volts() { var c = P[$('j-ph').value]; opts('j-vp', c.p, c.dp); opts('j-vs', c.s, c.ds); }
  function read() {
    var cfg = $('j-vs').value;
    return { ph: +$('j-ph').value, vp: +$('j-vp').value, vs: SV[cfg], cfg: cfg, mode: $('j-mode').value, load: num('j-load', 0, 1e6, 0), pf: num('j-pf', .5, 1, .85),
      cont: $('j-cont').value === '1', growth: num('j-growth', 0, 100, 0), type: $('j-type').value, z: $('j-z').value === '' ? 0 : num('j-z', .5, 15, 0), mat: $('j-mat').value,
      len: num('j-len', 0, 2000, 10), main: $('j-main').value, sca: num('j-sca', 0, 500, 0) * 1000, motor: +$('j-motor').value, rate: num('j-rate', 0, 2, .14) };
  }
  function set(id, t) { var e = $(id); if (e) e.textContent = t; }
  function run() {
    var o = read(), size = o.mode === 'size';
    $('w-pf').hidden = false; $('w-cont').hidden = $('w-growth').hidden = size;
    set('l-load', { amps: o.ph === 3 ? 'Load (amps per phase)' : 'Load (amps)', kw: 'Load (kW)', kva: 'Load (kVA)', size: 'Nameplate kVA' }[o.mode]);
    var r = compute(o), box = $('j-verdict'); last = null;
    $('j-out').hidden = !r.kva || !(r.load > 0);
    if (!(r.load > 0)) { box.className = 'verdict'; box.textContent = 'Enter a load or a nameplate size above zero.'; return; }
    if (!r.kva) { box.className = 'verdict warn'; box.innerHTML = '<b>' + n(r.design, 0) + ' kVA</b> is above the standard ' + (o.ph === 3 ? 'three-phase range (5,000 kVA)' : 'single-phase range (500 kVA)') + '. Send us the load and we\'ll route it to makers who build at that size.'; return; }
    last = r;
    var warn = [], pv = $('j-vp').selectedOptions[0].text, sv = $('j-vs').selectedOptions[0].text;
    if (o.vp === o.vs) warn.push('Primary and secondary are the same voltage. That is an isolation transformer, which is fine if you meant it.');
    if (size && r.load && up(o.ph === 3 ? S3 : S1, r.load) !== r.load) warn.push(n(r.load, 1) + ' kVA is not a standard rating.');
    if (r.tap === 99) warn.push('Secondary conductors longer than 25 ft need the main moved to the transformer, or an outdoor run that meets 240.21(C)(4).');
    if (r.vdPct > 3) warn.push('Voltage drop to the main is ' + n(r.vdPct, 1) + '%. Upsize the conductors or move the transformer closer.');
    if (!r.sTyp || !r.sw) warn.push('This secondary current is above 6,000 A. It needs an engineered bus and switchgear design.');
    if (r.zOver) warn.push('Table 450.3(A) stops at 10 %Z. Have the engineer set primary protection.');
    if (o.type === 'dry' && r.mv && o.ph === 1) warn.push('Single-phase medium-voltage dry types are uncommon; expect a liquid-filled unit.');
    if (o.type === 'dry' && r.mv) warn.push('A dry type on this primary is a medium-voltage unit, built to order.');
    box.className = 'verdict' + (warn.length ? ' warn' : '');
    box.innerHTML = (size ? '<b>' + n(r.kva, 1) + ' kVA</b>, ' : 'Order a <b>' + n(r.kva, 1) + ' kVA</b> unit, ') + pv + ' to ' + sv + '. ' +
      (size ? '' : 'Your load uses ' + n(r.pct) + '% of it. ') + (warn.length ? '<br>' + warn.join('<br>') : 'Nothing in this job is outside the usual code limits this tool checks.');
    set('o-kva', n(r.kva, 1) + ' kVA'); set('o-design', size ? 'Entered size' : n(r.load, 1) + ' kVA load, ' + n(r.design, 1) + ' kVA design');
    set('o-ip', n(r.ip, 1) + ' A'); set('o-is', n(r.is, 1) + ' A'); set('o-ips', 'At ' + pv); set('o-iss', 'At ' + sv);
    if (r.mv) { set('o-pb', 'Fuse ≤ ' + n(r.pFuse, 0) + ' A'); set('o-pbs', 'Limits: 300% fuse or ' + (r.z > 6 ? '400' : '600') + '% breaker (' + n(r.pCb, 0) + ' A), Table 450.3(A)'); }
    else { set('o-pb', r.pTyp ? n(r.pTyp) + ' A' : 'Engineer'); set('o-pbs', r.pBasis + (r.pMax > r.pTyp ? '; up to ' + n(r.pMax) + ' A with a secondary main (250%)' : '')); }
    set('o-sb', r.main ? n(r.main) + ' A' : 'Engineer'); set('o-sbs', r.sMax ? 'Maximum ' + n(r.sMax) + ' A, 450.3' + (r.bumped ? '; raised to carry your load' : '') : '');
    set('o-pw', r.mv ? 'MV cable' : wtxt(r.pw) || 'Bus'); set('o-pws', r.mv ? 'Sized by the engineer or utility' : r.pw ? 'Per phase; equipment ground ' + r.pEgc : 'Engineered');
    set('o-sw', wtxt(r.sw) || 'Busway'); set('o-sws', r.sw ? n(r.sw.amp) + ' A at 75 °C, per phase' : 'Engineered');
    var grounded = /Y|\//.test(o.cfg) || o.cfg === '120';
    set('o-bj', !r.bond ? 'Engineer' : grounded ? r.bond.sbj : 'Depends'); set('o-bjs', !r.bond ? '' : grounded ? 'Electrode conductor ' + r.bond.gec + (r.bond.rule ? '; jumper by the 12.5% rule' : '') : 'Delta or 2-wire secondary: see 250.20 and 250.30');
    set('o-sg', r.sEgc || 'Engineer'); set('o-sgs', r.sEgc ? 'Table 250.122, for a ' + n(r.main) + ' A device' : '');
    set('o-isc', ka(r.isc)); set('o-iscs', 'At ' + n(r.z, 2) + ' %Z' + (o.z ? '' : ' (typical; use the nameplate)') + '. Worst case ' + ka(r.iscMax));
    set('o-aic', r.aicM ? r.aicM + ' kAIC' : 'Over 200 kA'); set('o-aics', ka(r.iscMain) + ' available at the main');
    set('o-vd', r.sw ? n(r.vdPct, 2) + '%' : '—'); set('o-vds', r.sw ? n(r.vd, 1) + ' V at ' + n(r.il) + ' A over ' + n(o.len) + ' ft' : '');
    set('o-tap', r.tap === 99 ? 'Over 25 ft' : r.tap + ' ft rule'); set('o-taps', r.tap === 10 ? '240.21(C)(2)' : r.tap === 25 ? '240.21(C)(6)' : 'Move the main; see 240.21(C)');
    set('o-heat', n(r.btu) + ' BTU/h'); set('o-heats', n(r.w) + ' W lost at ' + n(r.ld * 100) + '% load' + (r.lm.inTable ? ', DOE-minimum unit' : ', extrapolated'));
    set('o-cost', money(r.cost) + '/yr'); set('o-costs', '$' + o.rate.toFixed(2) + '/kWh, energized all year'); set('o-price', r.price ? (r.price[0] === r.price[1] ? 'About ' + money(r.price[0]) : money(r.price[0]) + '–' + money(r.price[1])) : 'Ask for a quote');
    set('o-prices', r.price ? 'New, unit only, Dec 2026 asking prices' : 'No published price we trust for this spec');
    /* one-line diagram */
    set('d-pv', pv); set('d-ip', n(r.ip, 1) + ' A full load'); set('d-pb', $('o-pb').textContent); set('d-pw', $('o-pw').textContent);
    set('d-kva', n(r.kva, 1) + ' kVA'); set('d-z', n(r.z, 2) + ' %Z'); set('d-isc', ka(r.isc)); set('d-sw', $('o-sw').textContent + ' · ' + n(o.len) + ' ft');
    set('d-sb', $('o-sb').textContent); set('d-aic', $('o-aic').textContent); set('d-sv', sv); set('d-is', n(r.is, 1) + ' A full load'); set('d-bj', $('o-bj').textContent);
    /* math trace */
    var x = o.ph === 3 ? ' × 1.732' : '', T = [];
    if (!size) {
      T.push(o.mode === 'amps' ? n(o.vs) + ' V × ' + n(o.load, 1) + ' A' + x + ' ÷ 1,000 = ' + n(r.load, 2) + ' kVA' : o.mode === 'kw' ? n(o.load, 1) + ' kW ÷ ' + o.pf + ' PF = ' + n(r.load, 2) + ' kVA' : 'Load entered: ' + n(r.load, 2) + ' kVA');
      T.push(n(r.load, 2) + (o.cont ? ' × 1.25 continuous' : '') + (o.growth ? ' × ' + (1 + o.growth / 100).toFixed(2) + ' growth' : '') + ' = ' + n(r.design, 2) + ' kVA → next standard size ' + n(r.kva, 1) + ' kVA');
    }
    T.push('Primary amps: ' + n(r.kva * 1000) + ' ÷ (' + n(o.vp) + x + ') = ' + n(r.ip, 1) + ' A');
    T.push('Secondary amps: ' + n(r.kva * 1000) + ' ÷ (' + n(o.vs) + x + ') = ' + n(r.is, 1) + ' A');
    if (!r.mv) T.push('Primary device: ' + n(r.ip, 1) + ' A × ' + (r.ip >= 9 ? '1.25' : r.ip >= 2 ? '1.67' : '3') + ' = ' + n(r.ip * (r.ip >= 9 ? 1.25 : r.ip >= 2 ? 1.67 : 3), 1) + ' A → ' + (r.pTyp ? n(r.pTyp) + ' A' : 'above standard sizes'));
    T.push('Secondary device: ' + n(r.is, 1) + ' A × 1.25 = ' + n(r.is * 1.25, 1) + ' A → ' + (r.main ? n(r.main) + ' A used, ' + n(r.sMax) + ' A maximum' : 'above standard sizes'));
    T.push('Fault current: ' + n(r.is, 1) + ' A × 100 ÷ ' + n(r.z + r.src, 2) + '% = ' + n(r.isc) + ' A' + (r.src ? ' (includes ' + n(r.src, 2) + '% source impedance)' : ' (infinite source)'));
    T.push('Worst case: impedance 7.5% low' + (r.mid ? ', line-to-neutral × 1.5' : '') + (r.motor ? ', plus ' + n(r.motor) + ' A from motors' : '') + ' = ' + n(r.iscMax) + ' A');
    T.push('Losses: ' + n(r.lm.nl) + ' W no-load + ' + n(r.lm.ll) + ' W × ' + r.ld.toFixed(2) + '² = ' + n(r.w) + ' W');
    $('j-trace').innerHTML = T.map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }
  function sheet() {
    var L = ['Transformer job sheet, kva-transformer-quotes.com/transformer-calculator/', $('j-vp').selectedOptions[0].text + ' to ' + $('j-vs').selectedOptions[0].text + ', ' + ($('j-ph').value === '3' ? 'three' : 'single') + '-phase'];
    [].forEach.call(document.querySelectorAll('#j-out .o'), function (e) {
      var s = e.querySelector('.s'); L.push(e.querySelector('.l').textContent + ': ' + e.querySelector('.v').textContent + (s && s.textContent ? ' (' + s.textContent + ')' : ''));
    });
    L.push('Planning estimate, NEC 2023. Confirm with the engineer of record and the local inspector.');
    return L.join('\n');
  }
  function link() {
    return location.origin + location.pathname + '#job=' + ids.map(function (i) { return encodeURIComponent($(i).value); }).join(',');
  }
  function load() {
    var m = /^#job=(.+)$/.exec(location.hash); if (!m) return false;
    var v = m[1].split(',').map(function (s) { try { return decodeURIComponent(s); } catch (e) { return ''; } });
    if (v.length !== ids.length) return false;
    $('j-ph').value = v[0] === '1' ? '1' : '3'; volts();
    ids.forEach(function (id, i) { if (i) { var keep = $(id).value; $(id).value = v[i]; if ($(id).tagName === 'SELECT' && $(id).selectedIndex < 0) $(id).value = keep; } });
    return true;
  }
  function copy(t, b) {
    var old = b.getAttribute('data-l') || b.textContent; b.setAttribute('data-l', old);
    var done = function (ok) { b.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(function () { b.textContent = old; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); else done(false);
  }
  volts();
  var hit = load();
  ids.forEach(function (id) { $(id).addEventListener('input', run); $(id).addEventListener('change', function () { if (id === 'j-ph') volts(); run(); }); });
  run();
  if (hit) $('job').scrollIntoView();
  $('b-copy').addEventListener('click', function () { copy(sheet(), this); });
  $('b-link').addEventListener('click', function () { copy(link(), this); });
  $('b-print').addEventListener('click', function () { document.body.classList.add('print-job'); window.print(); });
  window.addEventListener('afterprint', function () { document.body.classList.remove('print-job'); });
  $('b-quote').addEventListener('click', function () {
    if (!last) return;
    var pick = function (id, t) { [].forEach.call($(id).options, function (e, i) { if (e.text === t) $(id).selectedIndex = i; }); };
    $('q-kva').value = last.kva; pick('q-phase', last.ph === 3 ? 'Three-phase' : 'Single-phase');
    pick('q-type', last.in.type === 'liquid' ? 'Pad-mount (liquid-filled)' : 'Dry type');
    $('q-pv').value = $('j-vp').selectedOptions[0].text; $('q-sv').value = $('j-vs').selectedOptions[0].text;
    if (!$('q-msg').value || fresh === $('q-msg').value) { $('q-msg').value = sheet(); fresh = $('q-msg').value; }
  });
  /* presets */
  [].forEach.call(document.querySelectorAll('[data-job]'), function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-job').split(',');   /* phase, primary, secondary, mode, load, type */
      $('j-ph').value = v[0]; volts(); $('j-vp').value = v[1]; $('j-vs').value = v[2]; $('j-mode').value = v[3]; $('j-load').value = v[4]; $('j-type').value = v[5]; $('j-z').value = '';
      run(); $('job').scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* quick converter */
  function conv() {
    var three = $('c-ph').value === '3', k = three ? R3 : 1, V = num('c-v', 1, 1e6, 0), x = num('c-x', 0, 1e7, 0), from = $('c-from').value, pf = num('c-pf', .1, 1, .85);
    var kva = from === 'kva' ? x : from === 'amps' ? V * x * k / 1000 : x / pf;
    set('c-o1', n(kva, 2) + ' kVA'); set('c-o2', V > 0 ? n(kva * 1000 / (V * k), 1) + ' A' : '—'); set('c-o3', n(kva * pf, 2) + ' kW'); 
    var s = up(three ? S3 : S1, kva); set('c-o4', kva > 0 ? (s ? n(s, 1) + ' kVA' : 'Above standard') : '—');
  }
  ['c-ph', 'c-v', 'c-x', 'c-from', 'c-pf'].forEach(function (i) { $(i).addEventListener('input', conv); $(i).addEventListener('change', conv); }); conv();

  /* turns ratio */
  function turns() {
    var a = num('t-vp', 0, 1e6, 0), b = num('t-vs', 0, 1e6, 0), w = $('t-c').value, t = num('t-tap', -15, 15, 0), m = num('t-m', 0, 1e6, 0);
    if (!(a > 0 && b > 0)) { ['t-o1', 't-o2', 't-o3', 't-o4'].forEach(function (i) { set(i, '—'); }); return; }
    var wp = w === 'yd' || w === 'yy' ? a / R3 : a, ws = w === 'dy' || w === 'yy' ? b / R3 : b, ratio = wp * (1 + t / 100) / ws, vm = m > 0 ? m : a;
    set('t-o1', n(ratio, 3) + ' : 1'); set('t-o2', n(ratio * .995, 3) + '–' + n(ratio * 1.005, 3)); set('t-o3', n(b * vm / (a * (1 + t / 100)), 1) + ' V'); set('t-o4', n(a / b, 3) + ' : 1');
  }
  ['t-vp', 't-vs', 't-c', 't-tap', 't-m'].forEach(function (i) { $(i).addEventListener('input', turns); $(i).addEventListener('change', turns); }); turns();

  if ('IntersectionObserver' in window) {
    var A = [].slice.call(document.querySelectorAll('.toc a'));
    var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) A.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); }); }, { rootMargin: '-30% 0px -60% 0px' });
    [].forEach.call(document.querySelectorAll('main section[id]'), function (s) { ob.observe(s); });
  }
})(this);
