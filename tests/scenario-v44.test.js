const test=require('node:test'),assert=require('node:assert/strict'),S=require('../js/scenario');
const row={side:'long',setup:'continuation',route:true,ready:false,asof:100,atr:2,level:100,checks:[{name:'trend',ok:true},{name:'break',ok:false}]};
test('scenario shows conditional zone and failed checks',()=>{const p=S.project({rows:[row]},'long','continuation',{ms:10},{plan:()=>({sl:97,tp:105,rr:2})});assert.equal(p.status,'FORMING');assert.equal(p.readiness,50);assert.equal(p.expires,130);assert.deepEqual(p.missing,['break']);assert.ok(p.zone[0]<p.trigger);});
test('opposite route cannot project entry',()=>{assert.equal(S.project({rows:[{...row,route:false}]},'long','continuation',{},{}).zone,undefined);});
