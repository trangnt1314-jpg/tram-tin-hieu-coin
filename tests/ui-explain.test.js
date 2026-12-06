const test=require('node:test'),assert=require('node:assert/strict'),{viSignal}=require('../js/ui-explain');
test('Vietnamese decision trace',()=>assert.equal(viSignal('BEARISH / PULLBACK · Entry trigger'),'Giảm / Nhịp hồi · Tín hiệu kích hoạt vào lệnh'));
test('unknown diagnostics preserved',()=>assert.equal(viSignal('custom diagnostic'),'custom diagnostic'));
