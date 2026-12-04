importScripts('chart-indicators.js','trend.js','reversal.js','entry.js','quality.js?v=2.1');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
