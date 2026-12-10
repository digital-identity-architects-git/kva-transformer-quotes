// Interactive tools for kVA size pages. Settings come from the script tag:
// <script src="assets/size-tools.js" data-kva="500" data-next-up="750" data-next-down="300">
(function () {
  const tag = document.currentScript;
  const KVA = Number(tag.dataset.kva);
  const UP = tag.dataset.nextUp;
  const DOWN = tag.dataset.nextDown;
  const $ = (id) => document.getElementById(id);
  const num = (el) => parseFloat(String(el.value).replace(/,/g, ''));
  const fmt = (n, d = 0) => n.toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: 0 });
  const on = (ids, fn) => ids.forEach((id) => { const el = $(id); if (el) { el.addEventListener('input', fn); el.addEventListener('change', fn); } });

  // Load fit check
  function fit() {
    const unit = $('fit-unit').value;
    $('fit-volts-wrap').hidden = unit !== 'amps';
    $('fit-pf-wrap').hidden = unit !== 'kw';
    const load = num($('fit-load'));
    const out = $('fit-out');
    const bar = $('fit-bar');
    if (!(load > 0)) { out.innerHTML = '<p>Enter your load to see the result.</p>'; bar.style.width = '0'; return; }
    let kva;
    if (unit === 'kva') kva = load;
    else if (unit === 'kw') {
      const pf = num($('fit-pf'));
      if (!(pf > 0 && pf <= 1)) { out.innerHTML = '<p>Power factor should be between 0.5 and 1.0.</p>'; return; }
      kva = load / pf;
    } else kva = (load * Number($('fit-volts').value) * Math.sqrt(3)) / 1000;
    const need = kva * (1 + Number($('fit-growth').value));
    const pct = (need / KVA) * 100;
    bar.style.width = Math.min(pct, 100) + '%';
    let cls, verdict, advice;
    if (pct > 100) {
      cls = 'bad'; verdict = 'Too small: step up to ' + UP + ' kVA';
      advice = 'Your load plus growth exceeds ' + KVA + ' kVA. A ' + UP + ' kVA unit gives you the margin you need.';
    } else if (pct > 80) {
      cls = 'warn'; verdict = 'It fits, but tightly';
      advice = 'You would run above 80% of rating. That works, but you have little room for growth and the unit runs warmer. Compare it against ' + UP + ' kVA in your quote.';
    } else if (DOWN && need <= Number(DOWN) * 0.8) {
      cls = 'info'; verdict = 'Fits easily, and ' + DOWN + ' kVA might too';
      advice = 'You would use only ' + fmt(pct) + '% of a ' + KVA + ' kVA unit. A ' + DOWN + ' kVA transformer could cover this load for less. Ask for both in your quote.';
    } else {
      cls = 'good'; verdict = 'Good fit for ' + KVA + ' kVA';
      advice = 'You would run at about ' + fmt(pct) + '% of rating, the range where transformers run cool and last longest, with room to grow.';
    }
    const bad = cls === 'bad';
    out.innerHTML =
      '<div class="fit-stats"><div><span class="label">Your load</span><strong>' + fmt(kva, 1) + ' kVA</strong></div>' +
      '<div><span class="label">With growth</span><strong>' + fmt(need, 1) + ' kVA</strong></div>' +
      '<div><span class="label">Loading</span><strong>' + fmt(pct) + '%</strong></div></div>' +
      '<p class="verdict ' + cls + '"><strong>' + verdict + '.</strong> ' + advice + '</p>' +
      '<a class="btn btn-small" href="#quote" data-kva="' + (bad ? UP : KVA) + '">Quote ' + (bad ? UP : KVA) + ' kVA</a>';
    bar.className = 'meter-fill ' + cls;
  }
  if ($('fit-tool')) { on(['fit-unit', 'fit-load', 'fit-volts', 'fit-pf', 'fit-growth'], fit); fit(); }

  // A quote button for a different size updates the form's hidden kVA field
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-kva]');
    const form = $('contact-form');
    if (a && form && form.elements.kva) form.elements.kva.value = a.dataset.kva;
  });

  // Custom voltage amps
  function amps() {
    const v = num($('amps-volts'));
    const ph = Number($('amps-phase').value);
    $('amps-out').textContent = v > 0 ? fmt((KVA * 1000) / (v * (ph === 3 ? Math.sqrt(3) : 1)), 1) + ' A' : '—';
  }
  if ($('amps-volts')) { on(['amps-volts', 'amps-phase'], amps); amps(); }

  // Fault current
  function fault() {
    const v = Number($('fault-volts').value);
    const z = num($('fault-z'));
    const out = $('fault-out');
    if (!(z > 0 && z < 20)) { out.innerHTML = '<p>Enter an impedance between 1 and 10%.</p>'; return; }
    const fla = (KVA * 1000) / (v * Math.sqrt(3));
    const isc = fla / (z / 100);
    const ka = isc / 1000;
    const ratings = [10, 14, 18, 22, 25, 35, 42, 50, 65, 85, 100, 125, 150, 200];
    const aic = ratings.find((r) => r >= ka);
    out.innerHTML =
      '<div class="fit-stats"><div><span class="label">Full-load current</span><strong>' + fmt(fla) + ' A</strong></div>' +
      '<div><span class="label">Fault current at terminals</span><strong>' + fmt(ka, 1) + ' kA</strong></div></div>' +
      '<p class="verdict info">Equipment at the transformer should be rated at least <strong>' + (aic ? aic + ' kA' : 'above ' + fmt(ka) + ' kA') +
      '</strong> interrupting capacity, before any reduction from conductor length.</p>';
  }
  if ($('fault-tool')) { on(['fault-volts', 'fault-z'], fault); fault(); }

  // Heat output (losses) estimate: no-load + load loss x (load fraction)^2
  function heat() {
    const el = $('heat-tool');
    const pct = num($('heat-load')) / 100;
    const k = Number($('heat-type').value);
    const out = $('heat-out');
    if (!(pct >= 0 && pct <= 1.5)) { out.innerHTML = '<p>Enter a load between 0 and 150%.</p>'; return; }
    const kw = (Number(el.dataset.nl) + Number(el.dataset.ll) * pct * pct) * k;
    const btu = kw * 3412;
    out.innerHTML =
      '<div class="fit-stats"><div><span class="label">Heat given off</span><strong>' + fmt(kw, 2) + ' kW</strong></div>' +
      '<div><span class="label">In BTU per hour</span><strong>' + fmt(btu) + '</strong></div>' +
      '<div><span class="label">Cooling needed</span><strong>' + fmt(btu / 12000, 2) + ' tons</strong></div></div>' +
      (pct > 1 ? '<p class="verdict warn">Above 100% load the unit runs hot and ages fast. Size up.</p>' : '');
  }
  if ($('heat-tool')) { on(['heat-load', 'heat-type'], heat); heat(); }

  // Highlight the current section in the on-page nav
  const links = Array.from(document.querySelectorAll('.toc a[href^="#"]'));
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
  }
})();
