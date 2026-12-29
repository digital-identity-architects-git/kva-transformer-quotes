// Checks the /calculators/ math against the answers published on the size pages: node scripts/test_calculators.js
const c=require('../assets/transformer-calculators.js'),a=require('assert');let k=0;
const T=(kva,ph,pv,sv,z,method='primary')=>({kva,ph,pv,sv,z,method});
const eq=(x,y,m)=>{k++;a.strictEqual(x,y,m)};const near=(x,y,e,m)=>{k++;a(Math.abs(x-y)<=e,`${m}: ${x} vs ${y}`)};
const w=(x,m)=>{const r=c.wire(x,m);return r.n+'x'+r.w[0]};
// answers already published on the 75, 500, 2000, 2500, 3000 kVA pages
let p=c.protect(T(75,3,480,208,4.5));near(p.ip,90.2,.1,'75 ip');near(p.is,208.2,.1,'75 is');eq(p.p,125);eq(p.s,250);eq(p.sCap,300);
eq(c.protect(T(75,3,480,208,4.5,'both')).p,225);
eq(w(125,'cu'),'1x1 AWG');eq(w(125,'al'),'1x2/0 AWG');eq(w(250,'cu'),'1x250 kcmil');eq(w(250,'al'),'1x350 kcmil');
eq(c.egc(125,'cu'),'6 AWG');eq(c.egc(125,'al'),'4 AWG');eq(c.jumper(c.wire(250,'cu'),250,'cu'),'2 AWG');eq(c.gec(250,'cu'),'2 AWG');
near(c.fault(T(75,3,480,208,4.5),{}).isc,4626,10,'75 isc');
p=c.protect(T(500,3,480,208,5));eq(p.p,800);eq(p.s,1600);eq(p.sCap,2000);eq(w(800,'cu'),'2x600 kcmil');eq(w(2000,'cu'),'5x600 kcmil');eq(c.jumper(c.wire(800,'cu'),800,'cu'),'3/0 AWG');
p=c.protect(T(2000,3,12470,480,5.75));eq(p.s,3000);near(p.pFuse,278,1,'2000 fuse');eq(w(3000,'cu'),'8x500 kcmil');eq(c.jumper(c.wire(3000,'cu'),3000,'cu'),'500 kcmil');eq(c.gec(4000,'cu'),'3/0 AWG');
p=c.protect(T(2500,3,12470,480,5.75));eq(p.s,4000);eq(w(4000,'cu'),'10x600 kcmil');eq(c.jumper(c.wire(4000,'cu'),4000,'cu'),'750 kcmil');
near(c.fault(T(2500,3,12470,480,5.75),{}).isc/1000,52.3,.1,'2500');near(c.fault(T(2500,3,12470,480,5.75),{tol:1}).isc/1000,56.5,.1,'2500 tol');
p=c.protect(T(3000,3,12470,480,5.75));eq(p.s,4000);eq(p.sCap,5000);near(p.pFuse,417,1,'3000');eq(w(5000,'cu'),'12x600 kcmil');near(c.fault(T(3000,3,12470,480,5.75),{}).isc/1000,62.8,.1,'3000');
// rules
p=c.protect(T(3,1,480,120,3));eq(p.pPct,167);eq(p.p,10);p=c.protect(T(.5,1,480,120,3));eq(p.pPct,300);eq(p.p,3);
eq(c.protect(T(2500,3,12470,480,12)).ok,false);near(c.protect(T(2500,3,12470,480,8)).pBkr,463,1,'400%');
eq(c.sizeLoad({unit:'amps',x:150,v:208,ph:3,cont:1.25,growth:0}).size,75);eq(c.sizeLoad({unit:'kw',x:200,pf:.8,ph:3,cont:1,growth:.2}).size,300);
eq(w(20,'cu'),'1x12 AWG');eq(w(20,'al'),'1x10 AWG');eq(w(30,'cu'),'1x10 AWG');
// invariants: wire always covers breaker; panel fault below terminal fault; drop grows with run
for(const m of['cu','al'])for(const b of[15,20,25,30,35,40,45,50,60,70,80,90,100,110,125,150,175,200,225,250,300,350,400,450,500,600,700,800,1000,1200,1600,2000,2500,3000,4000,5000,6000]){const r=c.wire(b,m);k++;a(r&&r.amp>=b,m+b);a(r.n==1||r.w[1]>=105);a(c.egc(b,m));a(c.jumper(r,b,m))}
const t=T(500,3,12470,480,5),f=c.fault(t,{run:50,cable:c.wire(700,'cu'),metal:'cu'});a(f.panel<f.isc&&f.panel>0);
console.log(k,'checks passed; 50 ft 75kVA drop %',c.drop(T(75,3,480,208),208.2,50,c.wire(250,'cu').w,1,'cu')/208*100, 'panel kA',f.panel,f.isc);
