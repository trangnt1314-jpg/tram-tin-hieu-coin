/* Entry Engine V1 — rule-based setups, no execution or probabilities. */
(function(root){
'use strict';
const finite=Number.isFinite;
const cfg=Object.freeze({lookback:10,volumePeriod:20,volumeRatio:1.2,minTrendCoverage:60,minReversalCoverage:50,trendMin:40,higherMin:25,reversalMin:60,maxExtensionATR:1.5});
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
function analyze(candles,{now=Date.now(),preview=false,trend=null,reversal=null,higher=null,higherRequired=true,allowShort=true}={}){
 const c=[...new Map(candles.filter(k=>finite(k.t)&&finite(k.ct)&&k.t<=now&&(k.final!==false&&k.ct<now||preview&&k.final!==true&&k.ct>=now)&&[k.o,k.h,k.l,k.c].every(v=>finite(v)&&v>0)&&k.h>=Math.max(k.o,k.c)&&k.l<=Math.min(k.o,k.c)).map(k=>[k.t,k])).values()].sort((a,b)=>a.t-b.t);
 const k=c.at(-1),out={status:'unavailable',side:null,setup:null,preview,asof:k?.ct,reference:null,rows:[],message:'Chưa đủ dữ liệu hợp lệ'};
 if(c.length<60||!k||preview&&k.ct<now||trend?.asof!==k.ct||reversal?.asof!==k.ct||!finite(trend?.score)||trend.coverage<cfg.minTrendCoverage||trend.demo)return out;
 if(higherRequired&&(!finite(higher?.score)||higher.coverage<cfg.minTrendCoverage||!finite(higher.asof)||higher.asof>=now||higher.demo))return {...out,message:'Chờ xu hướng xác nhận khung lớn hơn'};
 const prev=c.slice(-cfg.lookback-1,-1),base=c.slice(-cfg.volumePeriod-1,-1),tr=c.slice(-15,-1).map((x,i)=>{const p=c[c.length-16+i].c;return Math.max(x.h-x.l,Math.abs(x.h-p),Math.abs(x.l-p));});
 const atr=mean(tr),vol=base.every(x=>finite(x.v)&&x.v>=0)&&finite(k.v)&&k.v>=0&&mean(base.map(x=>x.v))>0?k.v/mean(base.map(x=>x.v)):null;
 if(!(atr>0))return {...out,message:'Biến động quá thấp / thiếu ATR'};
 const range=k.h-k.l;
 function evaluate(side){const sg=side==='long'?1:-1,key=sg===1?'bull':'bear',opp=sg===1?'bear':'bull',cap=sg===1?'Bull':'Bear',oppCap=sg===1?'Bear':'Bull',score=sg*trend.score,hs=higherRequired?sg*higher.score:null;
  const oppOK=finite(reversal[opp])&&reversal['coverage'+oppCap]>=cfg.minReversalCoverage&&!(reversal.direction===opp&&['watch','strong'].includes(reversal.level));
  const follow=score>=(higherRequired?cfg.trendMin:60)&&(!higherRequired||hs>=cfg.higherMin)&&oppOK;
  const turn=finite(reversal[key])&&reversal['coverage'+cap]>=cfg.minReversalCoverage&&reversal.direction===key&&reversal.level==='strong'&&reversal[key]>=cfg.reversalMin&&score>=-15&&(!higherRequired||hs>=-25)&&oppOK;
  const level=sg===1?Math.max(...prev.map(x=>x.h)):Math.min(...prev.map(x=>x.l)),ext=sg*(k.c-level)/atr,position=range?sg===1?(k.c-k.l)/range:(k.h-k.c)/range:0;
  const allowed=side==='long'||allowShort;
  const checks=[{name:'Hướng giao dịch khả dụng',ok:allowed},{name:'Bối cảnh trend / reversal',ok:follow||turn},{name:'Phá vùng 10 nến trước',ok:ext>0},{name:'Nến đúng hướng, đóng gần cực trị',ok:sg*(k.c-k.o)>0&&position>=.65},{name:'Volume ≥ 1.2× MA20 trước nến',ok:vol!==null&&vol>=cfg.volumeRatio},{name:'Không đuổi giá > 1.5 ATR',ok:ext>0&&ext<=cfg.maxExtensionATR}];
  return {side,setup:follow?'continuation':turn?'reversal':null,checks,level,extension:ext,volumeRatio:vol,ready:checks.every(x=>x.ok),watch:allowed&&(follow||turn)};
 }
 const rows=[evaluate('long'),evaluate('short')],ready=rows.filter(x=>x.ready),watch=rows.filter(x=>x.watch);let status='wait',message='Chờ bối cảnh và điểm kích hoạt',side=null,setup=null,reference=null;
 if(ready.length===1){status=preview?'preview':'confirmed';const r=ready[0];side=r.side;setup=r.setup;reference=k.c;message=preview?'Kích hoạt tạm thời — nến chưa đóng':'Điều kiện kích hoạt trên nến đã đóng';}else if(ready.length>1){message='Xung đột hướng — bỏ qua';}else if(watch.length){status='watch';message='Có bối cảnh — chờ breakout và xác nhận nến / volume';}
 return {...out,status,message,side,setup,reference,rows,atr,volumeRatio:vol};
}
const api={config:cfg,analyze};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EntryEngine=api;
})(globalThis);
