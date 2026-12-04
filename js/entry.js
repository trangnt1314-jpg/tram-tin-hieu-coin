/* Intraday V2: independent causal setups, shared chart indicator formulas. */
(function(root){'use strict';
const I=typeof module==='object'?require('./chart-indicators'):root.ChartIndicators;
const names={pullback:'Trend Pullback',bollinger:'Bollinger Reversal',momentum:'Momentum Entry',structure:'Structure Reversal',breakout:'Breakout',continuation:'Strong Trend Continuation'};
const setups=Object.keys(names),finite=Number.isFinite,mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const cfg=Object.freeze({minTrendCoverage:60,minReversalCoverage:50,maxExtensionATR:1.5});
function analyze(candles,{now=Date.now(),preview=false,trend=null,reversal=null,higher=null,higherRequired=true,allowShort=true,breakout=5,enabled=setups,entryStyle="strict"}={}){
 const c=[...new Map(candles.filter(k=>finite(k.t)&&finite(k.ct)&&k.t<=now&&(k.final!==false&&k.ct<now||preview&&k.final!==true&&k.ct>=now)&&[k.o,k.h,k.l,k.c].every(v=>finite(v)&&v>0)&&k.h>=Math.max(k.o,k.c)&&k.l<=Math.min(k.o,k.c)).map(k=>[k.t,k])).values()].sort((a,b)=>a.t-b.t);
 const k=c.at(-1),out={status:'unavailable',side:null,setup:null,preview,asof:k?.ct,reference:k?.c,rows:[],signals:[],message:'Chưa đủ dữ liệu hợp lệ'};
 if(c.length<60||!k||preview&&k.ct<now||trend?.asof!==k.ct||reversal?.asof!==k.ct||!finite(trend?.score)||trend.coverage<cfg.minTrendCoverage||trend.demo)return out;
 if(higherRequired&&(!finite(higher?.score)||higher.coverage<cfg.minTrendCoverage||!finite(higher.asof)||higher.asof>=now||higher.demo))return {...out,message:'Chờ xu hướng xác nhận khung lớn hơn'};
 const tr=c.slice(-15,-1).map((x,i)=>{const p=c[c.length-16+i].c;return Math.max(x.h-x.l,Math.abs(x.h-p),Math.abs(x.l-p));}),atr=mean(tr),base=c.slice(-21,-1),vol=base.every(x=>finite(x.v)&&x.v>=0)&&finite(k.v)&&k.v>=0&&mean(base.map(x=>x.v))>0?k.v/mean(base.map(x=>x.v)):null;
 if(!(atr>0))return out;
 const bb=I.bollinger(c),st=I.stochRSI(c),b=bb.at(-1),p=bb.at(-2),a=st.at(-1),z=st.at(-2);if(!b||!p||![a.k,a.d,z.k,z.d].every(finite))return out;
 const kal=trend.rows?.find(x=>x.id==='kalman'&&x.enabled!==false),flow=trend.rows?.find(x=>x.id==='cvd'&&x.enabled!==false),roc=(k.c/c.at(-11).c-1),oldROC=(c.at(-2).c/c.at(-12).c-1);
 const pivot={long:null,short:null};for(let i=Math.max(2,c.length-35);i<c.length-2;i++){const w=c.slice(i-2,i+3);if(w.every((x,j)=>j===2||x.h<c[i].h))pivot.long=c[i].h;if(w.every((x,j)=>j===2||x.l>c[i].l))pivot.short=c[i].l;}
 const flexible=entryStyle==="flexible";
 const rows=[];for(const side of ['long','short']){const sg=side==='long'?1:-1,key=sg===1?'bull':'bear',opp=sg===1?'bear':'bull',cap=sg===1?'Bull':'Bear',oc=sg===1?'Bear':'Bull',score=sg*trend.score,hs=higherRequired?sg*higher.score:0;
 const cross=sg*(a.k-a.d)>0&&sg*(z.k-z.d)<=0,low=sg===1?Math.min(z.k,z.d,a.k)<25:Math.max(z.k,z.d,a.k)>75,aligned=sg*(a.k-a.d)>0&&sg*(a.k-z.k)>0;
 const oppOK=finite(reversal[opp])&&reversal['coverage'+oc]>=50&&!(reversal.direction===opp&&reversal.level==='strong');
 const candle=sg*(k.c-k.o)>0,range=k.h-k.l,position=range?sg===1?(k.c-k.l)/range:(k.h-k.c)/range:0;
 const prev=c.slice(-breakout-1,-1),level=sg===1?Math.max(...prev.map(x=>x.h)):Math.min(...prev.map(x=>x.l));
 const midTouch=c.slice(-4).some((x,j)=>{const q=bb[c.length-4+j];return q&&(sg===1?x.l<=q.middle+.15*atr:x.h>=q.middle-.15*atr);}),kalTouch=finite(kal?.line?.at(-1))&&(sg===1?k.l<=kal.line.at(-1)+.15*atr:k.h>=kal.line.at(-1)-.15*atr)&&sg*(k.c-kal.line.at(-1))>=0;
 const band=sg===1?b.lower:b.upper,oldBand=sg===1?p.lower:p.upper,touch=(sg===1?k.l<=band:k.h>=band)||(sg===1?c.at(-2).l<=oldBand:c.at(-2).h>=oldBand),inside=k.c>=b.lower&&k.c<=b.upper;
 const div=reversal.rows?.some(x=>x.enabled!==false&&['divergence','flow'].includes(x.id)&&x[key]>=25),swing=pivot[side],swingBreak=finite(swing)&&sg*(k.c-swing)>0&&sg*(c.at(-2).c-swing)<=0;
 const add=(setup,context,checks,ref)=>{if(!enabled.includes(setup))return;const common=[['Hướng khả dụng',side==='long'||allowShort],['Bối cảnh chiến lược',context],['Nến đúng hướng',candle&&position>=.5],['Không đuổi giá (≤1.5 ATR từ giá mở)',sg*(k.c-k.o)<=1.5*atr]];const all=[...common,...checks].map(([name,ok])=>({name,ok:!!ok}));const stScore=trend.rows?.find(x=>x.id==='supertrend'&&x.enabled!==false)?.score;const qualityInputs={trend:Math.max(0,Math.min(100,50+(finite(stScore)?(.75*score+.25*sg*stScore):score)/2)),higher:higherRequired?Math.max(0,Math.min(100,50+hs/2)):50,entry:Math.max(0,Math.min(100,50+position*35+(cross?10:aligned?5:0)))};rows.push({side,setup,qualityInputs,checks:all,level:ref,stopAnchor:pivot[side==='long'?'short':'long'],extension:finite(ref)?sg*(k.c-ref)/atr:null,volumeRatio:vol,ready:all.every(x=>x.ok),watch:context&&(side==='long'||allowShort)});};
 add('pullback',score>=(flexible?20:25)&&hs>=(flexible?-35:-10)&&oppOK,[['Hồi về BB giữa hoặc Kalman',midTouch&&sg*(k.c-b.middle)>=0||kalTouch],['Stoch RSI cắt từ vùng thấp/cao',cross&&(low||flexible&&(sg===1?Math.min(z.k,z.d)<50:Math.max(z.k,z.d)>50))]],b.middle);
 add('bollinger',score>=-30&&hs>=(flexible?-55:-40),[['Chạm biên và đóng lại trong Bollinger',touch&&inside],['Stoch RSI cắt từ vùng quá bán/mua',cross&&(low||flexible&&(sg===1?Math.min(z.k,z.d)<35:Math.max(z.k,z.d)>65))]],band);
 add('momentum',score>=10&&hs>=(flexible?-35:-15)&&oppOK,[['ROC đổi dấu',sg*roc>0&&(sg*oldROC<=0||flexible&&sg*(roc-oldROC)>0&&cross)],['Kalman cùng hướng',finite(kal?.score)&&sg*kal.score>0],['Stoch RSI đồng thuận',aligned],['CVD hoặc volume đồng thuận',finite(flow?.score)&&sg*flow.score>10||vol>=1.05]],k.o);
 add('structure',finite(reversal[key])&&reversal['coverage'+cap]>=50&&reversal.direction===key&&reversal[key]>=35&&score>=-25&&hs>=-35&&oppOK,[['Phá swing đã xác nhận',swingBreak],['Phân kỳ RSI hoặc CVD',div],['Stoch RSI xác nhận',aligned]],swing);
 const dmi=trend.rows?.find(x=>x.id==='dmi'&&x.enabled!==false),supertrend=trend.rows?.find(x=>x.id==='supertrend'&&x.enabled!==false),structure=trend.rows?.find(x=>x.id==='structure'&&x.enabled!==false);
 const shortLevel=sg===1?Math.max(...c.slice(-4,-1).map(x=>x.h)):Math.min(...c.slice(-4,-1).map(x=>x.l));
 const resume=sg*(k.c-shortLevel)>0||sg*(c.at(-2).c-c.at(-3).c)<=0&&sg*(k.c-c.at(-2).c)>0;
 add('continuation',score>=(flexible?30:40)&&hs>=(flexible?-20:10)&&oppOK,[[flexible?'ADX ≥20, DMI cùng hướng':'ADX ≥25, DMI cùng hướng',dmi?.adx>=(flexible?20:25)&&sg*(dmi.plus-dmi.minus)>0],['Kalman và ROC cùng hướng',sg*roc>0&&(sg*kal?.score>0||flexible&&sg*supertrend?.score>0)],['Cấu trúc hoặc Supertrend cùng hướng',sg*structure?.score>0||sg*supertrend?.score>0],['Stoch RSI đồng thuận (không cần giao cắt)',sg*(a.k-a.d)>=0||sg*(a.k-z.k)>0],['Nhịp tiếp diễn mới',resume],['Không xa vùng kích hoạt',sg*(k.c-shortLevel)<=1.5*atr]],shortLevel);
 add('breakout',score>=25&&hs>=(flexible?-20:0)&&oppOK,[['Phá vùng '+breakout+' nến',sg*(k.c-level)>0&&sg*(c.at(-2).c-level)<=0],[flexible?'Volume ≥1.05× MA20':'Volume ≥1.15× MA20',vol>=(flexible?1.05:1.15)],['Bollinger mở rộng', (b.upper-b.lower)/b.middle>(p.upper-p.lower)/p.middle],['Không vượt vùng quá 1.5 ATR',sg*(k.c-level)<=1.5*atr]],level);
 }
 const signals=rows.filter(x=>x.ready).map(x=>({...x,status:preview?'preview':'confirmed',reference:k.c,asof:k.ct,atr})),first=signals[0];return {...out,status:first?first.status:rows.some(x=>x.watch)?'watch':'wait',side:first?.side??null,setup:first?.setup??null,rows,signals,atr,volumeRatio:vol,message:first?`${signals.length} ứng viên · ${preview?'nến đang chạy':'nến đóng'}`:'Chờ điểm kích hoạt theo chiến lược'};
}
const api={config:cfg,names,setups,analyze};if(typeof module==='object')module.exports=api;else root.EntryEngine=api;
})(globalThis);
