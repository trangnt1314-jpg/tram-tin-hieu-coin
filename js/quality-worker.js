importScripts('chart-indicators.js','supertrend.js?v=2.4','trend.js?v=2.4','reversal.js','entry.js?v=2.4','quality.js?v=2.4');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
