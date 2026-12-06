const {test}=require('node:test'),assert=require('node:assert/strict'),L=require('../js/indicator-lab');
const c=Array.from({length:400},(_,i)=>({t:i*1000,ct:i*1000+999,o:100+i*.1,h:102+i*.1,l:99+i*.1,c:101+i*.1,v:100}));
test('Hull variants causal and finite',()=>{for(const m of ['HMA','EHMA','THMA']){const a=L.hull(c,55,m);assert.ok(Number.isFinite(a.at(-1)));assert.deepEqual(a.slice(0,300),L.hull(c.slice(0,300),55,m));}});
test('benchmark same window, fees and future exclusion',()=>{const a=L.run(c,{now:400000}),b=L.run([...c,{...c.at(-1),t:400000,ct:401000}],{now:400000});assert.deepEqual(a,b);assert.equal(a.length,8);assert.ok(a.every(x=>Number.isFinite(x.net)&&x.dd>=0));});
