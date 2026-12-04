importScripts('chart-indicators.js','supertrend.js?v=2.3','trend.js?v=2.3','reversal.js','entry.js?v=2.3','quality.js?v=2.3');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
