importScripts('chart-indicators.js?v=4.5.8','supertrend.js?v=4.5.8','trend.js?v=4.5.8','reversal.js?v=4.5.8','opportunity.js?v=4.5.8','market-behavior.js?v=4.5.8','entry.js?v=4.5.8','triple.js?v=4.5.8','quality.js?v=4.5.8');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
