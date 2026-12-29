/* Purchase planner, request builder, quote comparison and delivery checklist for /how-to-buy-a-transformer/.
   plan() and compare() are pure, so scripts/test_transformer_buying.js can check them in Node. */
(function (root) {
  'use strict';
  /* name, factory or ship weeks low, high, drawings to approve? Ranges match /learn/transformer-lead-times/ */
  var R = {
    drystock: ['Low-voltage dry type, stock rating', 0, 2, 0],
    drycustom: ['Low-voltage dry type, custom', 10, 50, 1],
    padstock: ['Pad-mount, new or surplus, in stock', 0, 2, 0],
    recon: ['Reconditioned unit', 1, 4, 0],
    pad: ['Pad-mount, 75–750 kVA, new', 13, 70, 1],
    padbig: ['Pad-mount, 1,000–5,000 kVA, built to order', 52, 80, 1],
    cast: ['Medium-voltage cast resin or VPI dry type', 39, 52, 1],
    sub: ['Substation unit, 5–50 MVA', 75, 110, 1]
  };
  var DAY = 864e5;
  function plan(o) { /* o: route, target (ms), today (ms), prep, quotes, approve, freight, install (weeks) */
    var r = R[o.route], ap = r[3] ? o.approve : 0;
    function side(lead) {
      var after = ap + lead + o.freight + o.install, order = o.target - after * 7 * DAY, start = order - (o.prep + o.quotes) * 7 * DAY;
      return { lead: lead, order: order, start: start, slack: Math.floor((start - o.today) / (7 * DAY)) };
    }
    var fast = side(r[1]), slow = side(r[2]);
    return { name: r[0], approve: ap, fast: fast, slow: slow, state: slow.slack >= 0 ? 'fits' : fast.slack >= 0 ? 'risky' : 'late' };
  }
  function compare(qs, g) { /* g: load (0-1), rate, years, need (weeks), late ($/week) */
    var out = qs.map(function (q) {
      var kwh = (q.nl + q.ll * g.load * g.load) * 8.76, d = q.price + q.freight, w = q.lead > g.need ? q.lead - g.need : 0;
      return { ok: q.price > 0, delivered: d, rise: q.price * q.adj / 100, loss: kwh * g.rate * g.years, delay: w * g.late, weeks: w,
        total: d + q.price * q.adj / 100 + kwh * g.rate * g.years + w * g.late };
    });
    var best = -1, cheap = -1;
    out.forEach(function (x, i) {
      if (!x.ok) return;
      if (best < 0 || x.total < out[best].total) best = i;
      if (cheap < 0 || qs[i].price < qs[cheap].price) cheap = i;
    });
    return { q: out, best: best, cheap: cheap };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { plan: plan, compare: compare, R: R }; return; }

  var $ = function (i) { return document.getElementById(i); };
  if (!$('planner')) return;
  var num = function (i, d) { var v = parseFloat($(i).value); return isNaN(v) || v < 0 ? d : v; };
  var money = function (x) { return '$' + Math.round(x).toLocaleString('en-US'); };
  var fmt = function (t) { return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
  var on = function (ids, f) { ids.forEach(function (i) { $(i).addEventListener('input', f); $(i).addEventListener('change', f); }); f(); };
  var now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  function copy(t, b) {
    var l = b.getAttribute('data-l') || b.textContent; b.setAttribute('data-l', l);
    var end = function (s) { b.textContent = s; setTimeout(function () { b.textContent = l; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { end('Copied'); }, function () { end('Copy failed'); }); else end('Copy failed');
  }

  /* 1. planner */
  $('p-date').value = new Date(today + 280 * DAY).toISOString().slice(0, 10);
  on(['p-date', 'p-route', 'p-prep', 'p-quotes', 'p-approve', 'p-install'], function () {
    var t = Date.parse($('p-date').value + 'T00:00:00Z'), v = $('p-verdict');
    if (isNaN(t)) { v.className = 'verdict warn'; v.textContent = 'Pick the date you need power.'; return; }
    var o = { target: t, today: today, prep: num('p-prep', 0), quotes: num('p-quotes', 2), approve: num('p-approve', 3), freight: 1, install: num('p-install', 2), route: $('p-route').value };
    var r = plan(o), S = [['Spec and utility approval', o.prep], ['Quotes and purchase order', o.quotes], ['Drawing approval', r.approve], ['Build or ship', r.slow.lead], ['Freight', o.freight], ['Set, test, energize', o.install]];
    v.className = 'verdict' + (r.state === 'fits' ? '' : r.state === 'risky' ? ' warn' : ' bad');
    v.innerHTML = r.state === 'fits' ? '<b>It fits.</b> Even at the slow end of the range, you have ' + r.slow.slack + ' weeks to spare before you need to start.' :
      r.state === 'risky' ? '<b>Only with a fast quote.</b> Order by ' + fmt(r.fast.order) + ' and hold out for a written ship date well under ' + r.slow.lead + ' weeks.' :
        '<b>Too late for this route.</b> Even the fastest quote misses your date by about ' + -r.fast.slack + ' weeks. See which routes still fit below.';
    var by = function (x) { return x < today ? 'Date passed' : fmt(x); };
    $('p-o1').textContent = by(r.slow.order); $('p-o2').textContent = by(r.fast.order); $('p-o3').textContent = by(r.slow.start);
    var sum = S.reduce(function (a, s) { return a + s[1]; }, 0) || 1, at = r.slow.start;
    $('p-bars').innerHTML = S.filter(function (s) { return s[1] > 0; }).map(function (s) {
      var a = at; at += s[1] * 7 * DAY;
      return '<div class="pb"><span>' + s[0] + '</span><i style="margin-left:' + ((a - r.slow.start) / (sum * 7 * DAY) * 100).toFixed(1) + '%;width:' + Math.max(1.5, s[1] / sum * 100).toFixed(1) + '%"></i><em>' + fmt(a) + ' · ' + s[1] + ' wk</em></div>';
    }).join('');
    $('p-routes').innerHTML = Object.keys(R).map(function (k) {
      var q = plan(Object.assign({}, o, { route: k })), L = { fits: 'Fits', risky: 'Fast quote only', late: 'Too late' };
      return '<li class="' + q.state + '"><b>' + L[q.state] + '</b> ' + q.name + '</li>';
    }).join('');
  });

  /* 2. request builder */
  var rf = ['r-qty', 'r-kva', 'r-ph', 'r-pv', 'r-sv', 'r-type', 'r-cond', 'r-wind', 'r-z', 'r-tap', 'r-site', 'r-zip', 'r-date', 'r-note'];
  function rfq() {
    var g = function (i) { return $(i).value.trim(); }, L = [], liquid = /Pad|Substation|Pole/.test(g('r-type'));
    L.push('REQUEST FOR QUOTE: TRANSFORMER', '', 'THE UNIT');
    L.push('Quantity: ' + (g('r-qty') || '1'), 'Rating: ' + (g('r-kva') ? g('r-kva') + ' kVA' : 'please advise') + ', ' + g('r-ph').toLowerCase(), 'Primary: ' + (g('r-pv') || 'to be confirmed'), 'Secondary: ' + (g('r-sv') || 'to be confirmed'),
      'Type: ' + g('r-type'), 'Condition: ' + g('r-cond'), 'Windings: ' + g('r-wind'), 'Impedance: ' + (g('r-z') || 'state nominal %Z and tolerance'), 'Taps: ' + (g('r-tap') || 'state what is included'), 'Location: ' + g('r-site'),
      'Ship to ZIP: ' + (g('r-zip') || 'to be confirmed'), 'Needed on site: ' + (g('r-date') || 'state your best date'));
    if (g('r-note')) L.push('Notes: ' + g('r-note'));
    L.push('', 'PLEASE STATE IN YOUR QUOTE',
      '1. Manufacturer, model, country of assembly, and any exception to the lines above.',
      '2. Guaranteed no-load loss and full-load loss in watts, and the efficiency standard met.',
      '3. Nominal impedance and tolerance.',
      '4. ' + (liquid ? 'Fluid type and gallons, BIL, switching, fusing, bushings and gauges included.' : 'Temperature rise, insulation class, K-factor, sound level and enclosure rating.'),
      '5. Dimensions, weight, and outline drawing.',
      '6. Unit price, how long it holds, and any escalation, metals or duty adjustment.',
      '7. Whether import duties are included, and who pays if they change.',
      '8. Lead time in weeks, and whether it runs from order or from approved drawings.',
      '9. FOB point, freight cost, offloading, and who carries the risk in transit.',
      '10. Payment schedule, and cancellation charge at each stage.',
      '11. Warranty length, what starts it, and who pays for removal, freight and reinstallation.',
      '12. Tests included, with a certified test report for the serial number shipped.');
    return L.join('\n');
  }
  on(rf, function () { $('r-out').textContent = rfq(); });
  $('r-copy').addEventListener('click', function () { copy(rfq(), this); });
  var filled = '';
  $('r-send').addEventListener('click', function () {
    var pick = function (id, t) { [].forEach.call($(id).options, function (e, i) { if (e.text === t) $(id).selectedIndex = i; }); };
    $('q-kva').value = $('r-kva').value; $('q-pv').value = $('r-pv').value; $('q-sv').value = $('r-sv').value; $('q-zip').value = $('r-zip').value;
    pick('q-phase', $('r-ph').value); pick('q-type', { 'Low-voltage dry type': 'Dry type', 'Medium-voltage dry type': 'Dry type', 'Pad-mount, liquid-filled': 'Pad-mount (liquid-filled)', 'Pole-mount': 'Pole-mount', 'Substation, liquid-filled': 'Substation / unit substation' }[$('r-type').value]);
    pick('q-cond', { 'Any, quote each separately': 'Any', 'New only': 'New', 'Reconditioned': 'Reconditioned', 'Surplus': 'Surplus' }[$('r-cond').value]);
    if (!$('q-msg').value || $('q-msg').value === filled) { filled = rfq().split('\n\nPLEASE')[0]; $('q-msg').value = filled; filled = $('q-msg').value; }
  });

  /* 3. quote comparison */
  var K = ['price', 'freight', 'adj', 'nl', 'll', 'lead'], N = ['a', 'b', 'c'], cid = ['g-load', 'g-rate', 'g-years', 'g-need', 'g-late'];
  N.forEach(function (n) { K.forEach(function (k) { cid.push(n + '-' + k); }); });
  on(cid, function () {
    var qs = N.map(function (n) { var q = {}; K.forEach(function (k) { q[k] = num(n + '-' + k, 0); }); return q; });
    var c = compare(qs, { load: Math.min(num('g-load', 50), 150) / 100, rate: num('g-rate', .14), years: num('g-years', 20), need: num('g-need', 26), late: num('g-late', 0) }), U = ['A', 'B', 'C'];
    c.q.forEach(function (x, i) {
      ['delivered', 'rise', 'loss', 'delay', 'total'].forEach(function (k) { $(N[i] + '-o-' + k).textContent = x.ok ? money(x[k]) : '—'; });
      $(N[i] + '-o-total').classList.toggle('win', i === c.best);
    });
    var v = $('c-verdict'), n = c.q.filter(function (x) { return x.ok; }).length;
    if (n < 2) { v.className = 'verdict warn'; v.textContent = 'Enter at least two prices to compare.'; return; }
    var m = [], b = c.best;
    c.q.forEach(function (x, i) {
      if (!x.ok) return;
      if (!qs[i].nl || !qs[i].ll) m.push('Quote ' + U[i] + ' has no losses entered, so its total looks lower than it is.');
      if (!qs[i].freight) m.push('Quote ' + U[i] + ' shows no freight. Confirm that it is delivered and offloaded.');
      if (x.weeks) m.push('Quote ' + U[i] + ' arrives ' + x.weeks + ' weeks after you need it.');
    });
    v.className = 'verdict' + (m.length ? ' warn' : '');
    v.innerHTML = '<b>Quote ' + U[b] + '</b> costs least overall at ' + money(c.q[b].total) + (b === c.cheap ? ', and it also has the lowest price.' : ', although Quote ' + U[c.cheap] + ' has the lower price by ' + money(qs[b].price - qs[c.cheap].price) + '.') + (m.length ? '<br>' + m.join('<br>') : '');
  });

  /* 4. delivery checklist */
  var bx = [].slice.call(document.querySelectorAll('#delivery input[type=checkbox]'));
  function tick() { var d = bx.filter(function (b) { return b.checked; }).length; $('d-count').textContent = d + ' of ' + bx.length + ' done'; }
  bx.forEach(function (b) { b.addEventListener('change', tick); }); tick();
  $('d-print').addEventListener('click', function () { document.body.classList.add('print-job'); window.print(); });
  window.addEventListener('afterprint', function () { document.body.classList.remove('print-job'); });

  if ('IntersectionObserver' in window) {
    var A = [].slice.call(document.querySelectorAll('.toc a'));
    var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) A.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); }); }, { rootMargin: '-30% 0px -60% 0px' });
    [].forEach.call(document.querySelectorAll('main section[id]'), function (s) { ob.observe(s); });
  }
})(this);
