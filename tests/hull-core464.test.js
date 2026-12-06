const test=require('node:test'),assert=require('node:assert/strict'),Q=require('../js/quality'),E=require('../js/entry');
const ms=900000,a=Array.from({length:800},(_,i)=>{const c=100+8*Math.sin(i/14);return {t:i*ms,ct:(i+1)*ms-1,o:c,h:c+1,l:c-1,c,v:100,final:true}});
const opt={hull464:true,ms,strict:true,allowShort:true,now:800*ms,fee:.001,slippage:0,fundingRate:0,derivative:false,adaptive461:true,triple:true,enabled:['hull'],auto:false};
test('Hull core produces only causal Hull signals in both directions',()=>{let sides=new Set();for(let i=200;i<300;i++){const r=Q.candidate(a.slice(i-200,i),[],{...opt,now:i*ms});for(const x of r.signals){assert.equal(x.setup,'hull');sides.add(x.side);assert.equal(x.asof,a[i-1].ct);}}assert.equal(sides.size,2);});
test('Hull backtest uses only Hull groups',()=>{const r=Q.backtest(a,[],opt);assert.deepEqual(Object.keys(r.groups).sort(),['long/hull','short/hull']);assert.ok(r.trades.every(t=>t.setup==='hull'));});
