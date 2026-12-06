importScripts('chart-indicators.js?v=4.5.3','supertrend.js?v=4.5.3','trend.js?v=4.5.3','reversal.js?v=4.5.3','market-behavior.js?v=4.5.3','entry.js?v=4.5.3','triple.js?v=4.5.3','quality.js?v=4.5.3');
self.onmessage=e=>{try{const {c,h,opt}=e.data;self.postMessage({result:QualityEngine.backtest(c,h,opt)});}catch(err){self.postMessage({error:String(err.message||err)});}};
