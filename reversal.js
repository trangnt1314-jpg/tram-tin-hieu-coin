/* Reversal Engine V1 — directional evidence, causal at evaluation time, not probabilities. */
(function(root){
'use strict';
const config=[['structure','Structure break',30],['divergence','RSI divergence',25],['momentum','Momentum shift',20],['rejection','Volume / wick rejection',15],['flow','CVD divergence',10]];
const clip=x=>Math.max(0,Math.min(1,x));
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const valid=x=>Number.isFinite(x);
const row=(bull=0,bear=0,detail='Không có dấu hiệu')=>({bull:bull==null?null:100*clip(bull),bear:bear==null?null:100*clip(bear),detail});
function rsi(c,n=14){let g=0,l=0;const r=Array(c.length).fill(null);for(let i=1;i<c.length;i++){const d=c[i].c-c[i-1].c,u=Math.max(d,0),v=Math.max(-d,0);if(i<=n){g+=u/n;l+=v/n;}else{g=(g*(n-1)+u)/n;l=(l*(n-1)+v)/n;}if(i>=n)r[i]=g+l?100*g/(g+l):50;}return r;}
function pivots(c){const hi=[],lo=[];for(let i=Math.max(2,c.length-70);i<c.length-2;i++){const w=c.slice(i-2,i+3);if(w.every((x,j)=>j===2||(j<2?c[i].h>=x.h:c[i].h>x.h)))hi.push(i);if(w.every((x,j)=>j===2||(j<2?c[i].l<=x.l:c[i].l<x.l)))lo.push(i);}return {hi,lo};}
function divergence(c,p,osc,scale,atr){function side(indices,sg){if(indices.length<2)return null;const b=indices.at(-1),a=indices.at(-2);if(!valid(osc[a])||!valid(osc[b]))return null;if(c.length-1-b>12||b-a<4||b-a>40)return 0;const key=sg===1?'l':'h',price=sg*(c[a][key]-c[b][key]),delta=sg*(osc[b]-osc[a]);return price>.1*atr&&delta>0?clip(price/atr)*clip(delta/scale):0;}return [side(p.lo,1),side(p.hi,-1)];}
function analyze(candles,{now=Date.now(),preview=false,enabled=config.map(x=>x[0])}={}){
 const c=[...new Map(candles.filter(k=>valid(k.t)&&valid(k.ct)&&k.t<=now&&((k.final!==false&&k.ct<now)||(preview&&k.ct>=now&&k.final!==true))&&[k.o,k.h,k.l,k.c].every(v=>valid(v)&&v>0)&&k.h>=Math.max(k.o,k.c)&&k.l<=Math.min(k.o,k.c)).map(k=>[k.t,k])).values()].sort((a,b)=>a.t-b.t).slice(-150);
 const n=c.length,empty={bull:null,bear:null,coverageBull:0,coverageBear:0,rows:[],context:'unknown',state:'Chưa đủ dữ liệu',asof:c.at(-1)?.ct,preview};if(n<60)return empty;
 const k=c.at(-1);const tr=c.slice(1).map((x,i)=>Math.max(x.h-x.l,Math.abs(x.h-c[i].c),Math.abs(x.l-c[i].c)));const atr=Math.max(mean(tr.slice(-15,-1)),k.c*1e-8);
 // Prior move excludes the last three candles; a reversal cannot define its own preceding trend.
 const past=c.slice(-23,-3),move=(past.at(-1).c-past[0].c)/atr;const context=move>=2?'up':move<=-2?'down':'range';
 const p=pivots(c),h=p.hi.at(-1),l=p.lo.at(-1),recent=c.slice(-4),before=c.at(-5).c;
 const up=h==null?null:before<=c[h].h&&k.c>c[h].h&&recent.some(x=>x.c>c[h].h)?clip(.65+(k.c-c[h].h)/atr*.35):0;
 const dn=l==null?null:before>=c[l].l&&k.c<c[l].l&&recent.some(x=>x.c<c[l].l)?clip(.65+(c[l].l-k.c)/atr*.35):0;
 const struct=row(up,dn,`Đỉnh/đáy pivot 2+2 · phá bằng giá đóng trong 4 nến gần nhất`);
 const [rb,rs]=divergence(c,p,rsi(c),8,atr);const div=row(rb,rs,'RSI Wilder 14 · phân kỳ thường tại 2 pivot xác nhận (tối đa 12 nến tuổi)');
 const old=(c.at(-4).c-c.at(-10).c)/atr, fresh=(k.c-c.at(-4).c)/atr;const mom=row(old<-.5&&fresh>.25?clip(-old/2)*clip(fresh/1.5):0,old>.5&&fresh<-.25?clip(old/2)*clip(-fresh/1.5):0,`Động lượng 6 nến trước ${old.toFixed(2)} ATR · 3 nến mới ${fresh.toFixed(2)} ATR`);
 const vols=c.slice(-21,-1).map(x=>x.v);let wick=row(null,null,'Thiếu volume');if(vols.every(x=>valid(x)&&x>=0)&&valid(k.v)&&k.v>=0&&mean(vols)>0){const range=k.h-k.l,vr=k.v/mean(vols),lower=range?(Math.min(k.o,k.c)-k.l)/range:0,upper=range?(k.h-Math.max(k.o,k.c))/range:0,pos=range?(k.c-k.l)/range:.5;const vol=clip((vr-1)/1.5),size=clip(range/atr);wick=row(lower>=.4&&pos>=.6?clip(lower/.6)*vol*size:0,upper>=.4&&pos<=.4?clip(upper/.6)*vol*size:0,`Volume ${vr.toFixed(2)}× MA20 · râu dưới ${(100*lower).toFixed(0)}% / trên ${(100*upper).toFixed(0)}%`);}
 // CVD divergence uses delta sums normalized by volume strictly between each pair of price pivots.
 function flowSide(indices,sg){if(indices.length<2)return null;const b=indices.at(-1),a=indices.at(-2),w=c.slice(a+1,b+1);if(w.some(x=>!valid(x.tb)||!valid(x.v)||x.v<0||x.tb<0||x.tb>x.v))return null;const v=w.reduce((s,x)=>s+x.v,0);if(!v)return null;if(n-1-b>12||b-a<4||b-a>40)return 0;const price=sg*(c[a][sg===1?'l':'h']-c[b][sg===1?'l':'h']),delta=sg*w.reduce((s,x)=>s+2*x.tb-x.v,0)/v;return price>.1*atr&&delta>0?clip(price/atr)*clip(delta/.2):0;}
 const flow=row(flowSide(p.lo,1),flowSide(p.hi,-1),'Delta taker giữa 2 pivot · bỏ nếu thiếu dữ liệu thực');
 const raw=[struct,div,mom,wick,flow];const rows=config.map(([id,name,weight],i)=>({id,name,weight,enabled:enabled.includes(id),...raw[i]}));
 function aggregate(key){const a=rows.filter(x=>x.enabled&&valid(x[key])),w=a.reduce((s,x)=>s+x.weight,0);return {score:w>=50?a.reduce((s,x)=>s+x.weight*x[key],0)/w:null,coverage:w,count:a.filter(x=>x[key]>=25).length};}
 const b=aggregate('bull'),s=aggregate('bear');const bull=b.score,bear=s.score;const eligible=context==='down'?b:context==='up'?s:null;const direction=context==='down'?'bull':context==='up'?'bear':null;let state='Không có cảnh báo đảo chiều';let level='none';if(!eligible)state='Chưa có xu hướng trước rõ ràng';else if(eligible.score==null)state='Thiếu dữ liệu / trọng số < 50';else if(eligible.count>=2&&eligible.score>=60){level='strong';state=direction==='bull'?'Cảnh báo đảo chiều tăng mạnh':'Cảnh báo đảo chiều giảm mạnh';}else if(eligible.count>=2&&eligible.score>=35){level='watch';state=direction==='bull'?'Theo dõi đảo chiều tăng':'Theo dõi đảo chiều giảm';}
 return {bull,bear,coverageBull:b.coverage,coverageBear:s.coverage,rows,context,state,level,direction,asof:k.ct,preview,count:n};
}
const api={config,analyze};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ReversalEngine=api;
})(globalThis);
