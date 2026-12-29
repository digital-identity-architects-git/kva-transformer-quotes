// Checks the buying-guide planner and quote comparison. Run: node scripts/test_transformer_buying.js
const assert = require('assert'), T = require('../assets/transformer-buying.js'), W = 7 * 864e5;
const o = { today: 0, target: 40 * W, prep: 3, quotes: 2, approve: 3, freight: 1, install: 2 };
let p = T.plan({ ...o, route: 'pad' });                 // 3+2+3+13+1+2 = 24 weeks fast, 81 slow
assert.equal(p.fast.slack, 16); assert.equal(p.slow.slack, -41); assert.equal(p.state, 'risky');
assert.equal(p.fast.order, (40 - 19) * W);
assert.equal(T.plan({ ...o, route: 'recon' }).state, 'fits'); assert.equal(T.plan({ ...o, route: 'recon' }).approve, 0);
assert.equal(T.plan({ ...o, route: 'sub' }).state, 'late');
const g = { load: .5, rate: .14, years: 20, need: 26, late: 1000 };
const c = T.compare([{ price: 48000, freight: 3000, adj: 5, nl: 1300, ll: 9500, lead: 40 }, { price: 53000, freight: 0, adj: 0, nl: 950, ll: 7650, lead: 26 }, { price: 0, freight: 0, adj: 0, nl: 0, ll: 0, lead: 0 }], g);
assert.equal(c.cheap, 0); assert.equal(c.best, 1); assert.equal(c.q[0].delay, 14000); assert.equal(c.q[1].delay, 0);
assert(Math.abs(c.q[1].loss - (950 + 7650 / 4) * 8.76 * .14 * 20) < .01);
assert(Math.abs(c.q[0].total - (51000 + 2400 + c.q[0].loss + 14000)) < .01); assert.equal(c.q[2].ok, false);
console.log('transformer buying: all checks passed');
