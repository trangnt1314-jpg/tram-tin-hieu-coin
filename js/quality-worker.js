importScripts('chart-indicators.js?v=2.6.2','supertrend.js?v=2.6.2','trend.js?v=2.6.2','reversal.js?v=2.6.2','entry.js?v=2.6.2','triple.js?v=2.6.2','quality.js?v=2.6.2');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
