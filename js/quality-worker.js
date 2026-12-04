importScripts('chart-indicators.js?v=2.6.1','supertrend.js?v=2.6.1','trend.js?v=2.6.1','reversal.js?v=2.6.1','entry.js?v=2.6.1','triple.js?v=2.6.1','quality.js?v=2.6.1');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
