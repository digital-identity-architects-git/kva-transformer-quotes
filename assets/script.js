(function () {
  const SIZES = {
    3: [15, 30, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 3750, 5000],
    1: [1, 1.5, 2, 3, 5, 7.5, 10, 15, 25, 37.5, 50, 75, 100, 167, 250]
  };
  const $ = (id) => document.getElementById(id);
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
    if (!(volts > 0)) { out.innerHTML = 'Enter a voltage.'; return; }

    if (mode === 'kva') {
      const amps = num($('c-amps'));
      if (!(amps > 0)) { out.innerHTML = 'Enter the load current.'; return; }
      const kva = (volts * amps * factor) / 1000;
      const needed = kva * (1 + Number($('c-margin').value));
      const std = SIZES[phase].find((s) => s >= needed);
      out.innerHTML =
        '<div class="row-out">' +
        '<div><div class="label">Calculated load</div><div class="big">' + fmt(kva, 2) + ' kVA</div></div>' +
        '<div><div class="label">Recommended standard size</div><div class="big">' +
        (std ? fmt(std) + ' kVA' : 'Custom') + '</div></div>' +
        (std ? '<button type="button" class="btn btn-small" id="use-size">Quote this size</button>' : '') +
        '</div>' +
        (std ? '' : '<p class="fine">That is above standard sizes. Send us the details for a custom quote.</p>');
      const btn = $('use-size');
      if (btn) btn.addEventListener('click', () => {
        $('form-kva').value = std;
        const ph = document.querySelector('select[name="phase"]');
        ph.value = phase === 3 ? 'Three-phase' : 'Single-phase';
        document.getElementById('quote').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => document.querySelector('input[name="name"]').focus({ preventScroll: true }), 500);
      });
    } else {
      const kva = num($('c-kva'));
      if (!(kva > 0)) { out.innerHTML = 'Enter a kVA rating.'; return; }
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

  const y = $('year');
  if (y) y.textContent = new Date().getFullYear();
})();
