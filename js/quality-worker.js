importScripts('chart-indicators.js','supertrend.js?v=2.5','trend.js?v=2.5','reversal.js','entry.js?v=2.5','triple.js?v=2.5','quality.js?v=2.5');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
