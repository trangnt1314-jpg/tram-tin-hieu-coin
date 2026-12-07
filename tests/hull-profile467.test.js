const test=require('node:test'),assert=require('node:assert/strict'),Q=require('../js/quality');
test('timeframe profiles preserve legacy and widen 4h',()=>{assert.equal(Q.hullProfile(3600000).atr,2);assert.equal(Q.hullProfile(14400000).atr,2.5);assert.equal(Q.hullProfile(14400000,true).atr,2);assert.equal(Q.hullProfile(86400000).be,2);});
test('4h plan carries profile',()=>{const p=Q.plan({side:'long',setup:'hull',reference:100,atr:2,band:{lower:90,middle:100,upper:110},swingLow:97},100,{fee:.001,slippage:0,fundingRate:0,ms:14400000});assert.equal(p.hullProfile.atr,2.5);assert.ok(p.noTP);});
