const {test}=require('node:test'),assert=require('node:assert/strict'),B=require('../js/market-behavior'),L=require('../js/selection-lab');
const c=Array.from({length:400},(_,i)=>({t:i*3600000,ct:(i+1)*3600000-1,o:100+i*.1,h:102+i*.1,l:99+i*.1,c:101+i*.1,v:100,final:true}));
test('selected Hull replaces conflicting supertrend direction',()=>{const t={rows:[{id:'supertrend',dir:-1}]};assert.equal(B.state(c,t,null,'HMA').dir,1);assert.equal(B.state(c,t,null,'supertrend').dir,-1);});
test('entry comparison excludes future candles and returns nine variants',()=>{const opt={now:400*3600000,ms:3600000,fee:.001,allowShort:true};const a=L.run(c,[],opt);assert.equal(a.length,9);assert.deepEqual(a,L.run([...c,{...c.at(-1),ct:opt.now+1}],[],opt));});
