importScripts('chart-indicators.js?v=4.5.9','supertrend.js?v=4.5.9','trend.js?v=4.5.9','reversal.js?v=4.5.9','opportunity.js?v=4.5.9','market-behavior.js?v=4.5.9','entry.js?v=4.5.9','triple.js?v=4.5.9','quality.js?v=4.5.9');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
