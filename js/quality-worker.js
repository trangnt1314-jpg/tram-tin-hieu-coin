importScripts('chart-indicators.js?v=2.7.0','supertrend.js?v=2.7.0','trend.js?v=2.7.0','reversal.js?v=2.7.0','entry.js?v=2.7.0','triple.js?v=2.7.0','quality.js?v=2.7.0');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
