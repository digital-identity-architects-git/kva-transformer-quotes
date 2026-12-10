(function () {
  const $ = (id) => document.getElementById(id);

  // Footer year
  const y = $('year');
  if (y) y.textContent = new Date().getFullYear();

  // Mobile menu
  const nav = document.querySelector('.nav');
  const headerInner = document.querySelector('.header-inner');
  if (nav && headerInner) {
    const btn = document.createElement('button');
    btn.className = 'menu-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span>';
    headerInner.appendChild(btn);
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  // Contact page: prefill from calculator link and show form status
  const form = $('contact-form');
  if (form) {
    const params = new URLSearchParams(location.search);
    if (params.get('kva')) form.elements.kva.value = params.get('kva');
    if (params.get('phase')) form.elements.phase.value = params.get('phase');
    const topics = {
      emergency: 'EMERGENCY: failed transformer, need the fastest available replacement. Nameplate details: ',
      sell: 'I have a transformer to sell (surplus or removed). Size, voltages, condition and location: ',
      rental: 'Looking for a rental or temporary power transformer. Size, voltages and how long: ',
      repair: 'Need repair, testing or oil analysis. Unit details and issue: ',
      partner: 'We are a manufacturer / distributor / remanufacturer interested in joining the network. Company, products and service area: '
    };
    const topic = topics[params.get('topic')];
    if (topic && form.elements.message && !form.elements.message.value) form.elements.message.value = topic;
    const status = params.get('status');
    const box = $('form-status');
    if (box && status === 'sent') {
      box.className = 'alert alert-ok';
      box.textContent = 'Thank you. Your request was sent and we will be in touch shortly.';
      box.hidden = false;
    } else if (box && status === 'error') {
      box.className = 'alert alert-err';
      box.textContent = 'Sorry, your message could not be sent. Please check the required fields and try again.';
      box.hidden = false;
    }
  }

  // Home page: size chips and type cards fill the quote form
  document.querySelectorAll('[data-kva], [data-type]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!form) return;
      if (el.dataset.kva) form.elements.kva.value = el.dataset.kva;
      if (el.dataset.phase) form.elements.phase.value = el.dataset.phase;
      if (el.dataset.type) form.elements.type.value = el.dataset.type;
      document.querySelectorAll('.chip.picked').forEach((c) => c.classList.remove('picked'));
      if (el.classList.contains('chip')) el.classList.add('picked');
      setTimeout(() => form.elements.name.focus({ preventScroll: true }), 500);
    });
  });

  // Home page: kVA calculator
  if (!$('c-result')) return;

  const SIZES = {
    3: [15, 30, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 3750, 5000],
    1: [1, 1.5, 2, 3, 5, 7.5, 10, 15, 25, 37.5, 50, 75, 100, 167, 250]
  };
  const num = (el) => parseFloat(String(el.value).replace(/,/g, ''));
  const fmt = (n, d = 1) => n.toLocaleString(undefined, { maximumFractionDigits: d });
  let mode = 'kva';

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      mode = tab.dataset.mode;
      document.querySelectorAll('.tab').forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', t === tab);
      });
      $('c-amps-wrap').hidden = mode !== 'kva';
      $('c-margin-wrap').hidden = mode !== 'kva';
      $('c-kva-wrap').hidden = mode !== 'amps';
      calc();
    });
  });

  function calc() {
    const phase = Number($('c-phase').value);
    const factor = phase === 3 ? Math.sqrt(3) : 1;
    const volts = num($('c-volts'));
    const out = $('c-result');
    if (!(volts > 0)) { out.textContent = 'Enter a voltage.'; return; }

    if (mode === 'kva') {
      const amps = num($('c-amps'));
      if (!(amps > 0)) { out.textContent = 'Enter the load current.'; return; }
      const kva = (volts * amps * factor) / 1000;
      const needed = kva * (1 + Number($('c-margin').value));
      const std = SIZES[phase].find((s) => s >= needed);
      const phaseName = phase === 3 ? 'Three-phase' : 'Single-phase';
      out.innerHTML =
        '<div class="row-out">' +
        '<div><div class="label">Calculated load</div><div class="big">' + fmt(kva, 2) + ' kVA</div></div>' +
        '<div><div class="label">Recommended standard size</div><div class="big">' +
        (std ? fmt(std) + ' kVA' : 'Custom') + '</div></div>' +
        (std ? '<a class="btn btn-small" href="/contact.html?kva=' + std + '&phase=' + encodeURIComponent(phaseName) + '#form">Quote this size</a>' : '') +
        '</div>' +
        (std ? '' : '<p class="fine">That is above standard sizes. Contact us with the details for a custom quote.</p>');
    } else {
      const kva = num($('c-kva'));
      if (!(kva > 0)) { out.textContent = 'Enter a kVA rating.'; return; }
      const amps = (kva * 1000) / (volts * factor);
      out.innerHTML =
        '<div class="row-out"><div><div class="label">Full-load current at ' + fmt(volts, 0) + 'V</div>' +
        '<div class="big">' + fmt(amps, 1) + ' A</div></div></div>';
    }
  }

  ['c-phase', 'c-volts', 'c-amps', 'c-kva', 'c-margin'].forEach((id) => {
    $(id).addEventListener('input', calc);
    $(id).addEventListener('change', calc);
  });
  calc();
})();

// Menu dropdown: click/tap support (hover and keyboard focus are handled in CSS)
document.querySelectorAll('.dropdown-toggle').forEach(function (btn) {
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    var dd = btn.closest('.dropdown');
    var open = dd.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
});
document.addEventListener('click', function () {
  document.querySelectorAll('.dropdown.open').forEach(function (dd) {
    dd.classList.remove('open');
    dd.querySelector('.dropdown-toggle').setAttribute('aria-expanded', 'false');
  });
});
