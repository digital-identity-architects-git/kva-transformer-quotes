// Checks the calculator engine against hand calculations and the site's size guides.
// Run from the repo root: node scripts/test_transformer_calculator.js
const assert = require('assert');
const T = require('../assets/transformer-calculator.js');
const base = { ph: 3, vp: 480, vs: 208, cfg: '208Y', mode: 'size', load: 75, pf: .85, cont: false, growth: 0, type: 'dry', z: 4.5, mat: 'cu', len: 10, main: 'typ', sca: 0, motor: 0, rate: .14 };
const c = (o) => T.compute(Object.assign({}, base, o));
const near = (a, b, t, m) => assert(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
let r = c({ mode: 'amps', load: 150, cont: true });           // 150 A at 208 V, continuous
near(r.load, 54.04, .01); near(r.design, 67.55, .01); assert.equal(r.kva, 75);
near(r.ip, 90.2, .05); near(r.is, 208.2, .05);
assert.deepEqual([r.pTyp, r.pMax, r.sTyp, r.sMax], [125, 225, 250, 300]);
assert.equal(T.wtxt(r.pw), '1 AWG Cu'); assert.equal(T.wtxt(r.sw), '250 kcmil Cu');
assert.deepEqual([r.pEgc, r.sEgc, r.bond.sbj, r.bond.gec], ['6 AWG Cu', '4 AWG Cu', '2 AWG Cu', '2 AWG Cu']);
near(r.isc, 4626, 3); assert(r.iscMain < r.iscMax); assert.equal(r.aicM, 10);
r = c({ mat: 'al' }); assert.equal(T.wtxt(r.pw), '2/0 AWG Al'); assert.equal(T.wtxt(r.sw), '350 kcmil Al');
r = c({ load: 500 });                                         // 500 kVA guide
assert.equal(T.wtxt(r.pw), '2 sets of 600 kcmil Cu'); assert.equal(r.pTyp, 800); assert.deepEqual([r.sTyp, r.sMax], [1600, 2000]);
assert.equal(T.wtxt(r.sw), '4 sets of 600 kcmil Cu'); assert.equal(r.bond.sbj, '300 kcmil Cu'); assert.equal(r.bond.gec, '3/0 AWG Cu');
r = c({ load: 500, mat: 'al' }); assert.equal(T.wtxt(r.sw), '5 sets of 600 kcmil Al');
r = c({ load: 2500, vp: 12470, vs: 480, cfg: '480Y', type: 'liquid', z: 5.75 });   // 2500 kVA guide
near(r.is, 3007, 1); near(r.ip, 115.7, .1); assert.equal(r.sTyp, 4000); assert.equal(T.wtxt(r.sw), '10 sets of 600 kcmil Cu');
assert.equal(r.bond.sbj, '750 kcmil Cu'); near(r.isc, 52296, 30); near(r.lm.eff, 99.53, .001);
r = c({ load: 2000, vp: 12470, vs: 480 }); assert.equal(r.sTyp, 3000);
r = c({ load: 3000, vp: 12470, vs: 480 }); assert.deepEqual([r.sTyp, r.sMax], [4000, 5000]);
r = c({ ph: 1, load: 3, vs: 240, cfg: '120/240' }); assert.equal(r.pTyp, 10); assert.equal(r.pMax, 15);   // 6.25 A: 167 % = 10.4, 250 % = 15.6
r = c({ ph: 1, load: 25, vs: 240, cfg: '120/240', z: 2 }); near(r.isc, 5208, 1); near(r.iscMax, 5208 / .925 * 1.5, 2);
r = c({ sca: 20000 }); near(r.src, 75 / (480 * 20000 * Math.sqrt(3)) * 1e5, .0001); assert(r.isc < 4626);
for (const kva of T.S3) for (const m of ['cu', 'al']) for (const vs of [208, 480]) {   // every device is covered by its wire
  const q = c({ load: kva, mat: m, vs });
  if (q.sw) assert(q.sw.amp >= q.main && q.main >= q.is, `${kva} ${m}`);
  if (q.pw) assert(q.pw.amp >= q.pTyp);
}
console.log('transformer calculator: all checks passed');
