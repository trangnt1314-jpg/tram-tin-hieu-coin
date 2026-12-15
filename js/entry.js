/* Intraday V2: independent causal setups, shared chart indicator formulas. */
(function(root){'use strict';
const B=typeof module==='object'?require('./market-behavior'):root.MarketBehavior;
const I=typeof module==='object'?require('./chart-indicators'):root.ChartIndicators;
const names={pullback:'Trend Pullback',bollinger:'Bollinger Reversal',momentum:'Momentum Entry',structure:'Structure Reversal',breakout:'Breakout',continuation:'Strong Trend Continuation'};
const setups=Object.keys(names),finite=Number.isFinite,mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const cfg=Object.freeze({minTrendCoverage:60,minReversalCoverage:50,maxExtensionATR:1.5});
function locationScore(c,k,b,atr,sg,pivot,ref,setup){const cap=x=>Math.max(0,Math.min(100,x)),past=c.slice(-21,-1),lo=Math.min(...past.map(x=>x.l)),hi=Math.max(...past.map(x=>x.h)),pos=hi>lo?(k.c-lo)/(hi-lo):.5,breakout=setup==='breakout'||setup==='structure',zone=breakout?cap(100-50*Math.abs(k.c-(ref??k.c))/atr):cap(100*(sg===1?1-pos:pos)),anchor=pivot[sg===1?'short':'long'],distance=finite(anchor)?sg*(k.c-anchor)/atr:null,structure=distance===null?50:distance>0?cap(100-20*Math.abs(distance-1)):0,band=setup==='bollinger'?(sg===1?b.lower:b.upper):b.middle,near=cap(100-40*Math.abs(k.c-band)/atr),extension=cap(100-50*Math.max(0,sg*(k.c-(ref??k.o))/atr)),room=cap(50*(sg===1?hi-k.c:k.c-lo)/atr);return {score:.25*zone+.20*structure+.20*near+.20*extension+.15*room,zone,structure,near,extension,room};}
function analyze(candles,{now=Date.now(),preview=false,trend=null,reversal=null,higher=null,higherRequired=true,allowShort=true,breakout=5,enabled=setups,entryStyle="strict",smartIntraday=false,enabledDirections=null}={}){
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
 const add=(setup,context,checks,ref)=>{if(!enabled.includes(setup)||enabledDirections&&!enabledDirections.includes(side+"/"+setup))return;const common=[['Hướng khả dụng',side==='long'||allowShort],['Bối cảnh chiến lược',context],['Nến đúng hướng',candle&&position>=.5],['Không đuổi giá (≤1.5 ATR từ giá mở)',sg*(k.c-k.o)<=1.5*atr]];const all=[...common,...checks].map(([name,ok])=>({name,ok:!!ok}));const loc=locationScore(c,k,b,atr,sg,pivot,ref,setup);const stScore=trend.rows?.find(x=>x.id==='supertrend'&&x.enabled!==false)?.score;const qualityInputs={trend:Math.max(0,Math.min(100,50+(finite(stScore)?(.75*score+.25*sg*stScore):score)/2)),higher:higherRequired?Math.max(0,Math.min(100,50+hs/2)):50,entry:smartIntraday?.65*loc.score+.35*Math.max(0,Math.min(100,50+position*35+(cross?10:aligned?5:0))):Math.max(0,Math.min(100,50+position*35+(cross?10:aligned?5:0)))};rows.push({side,setup,qualityInputs,location:loc,checks:all,level:ref,stopAnchor:pivot[side==='long'?'short':'long'],extension:finite(ref)?sg*(k.c-ref)/atr:null,volumeRatio:vol,ready:all.every(x=>x.ok),watch:context&&(side==='long'||allowShort)});};
 if(smartIntraday&&flexible){
 const stRow=trend.rows?.find(x=>x.id==='supertrend'&&x.enabled!==false),struct=trend.rows?.find(x=>x.id==='structure'&&x.enabled!==false),trendOK=Number.isFinite(stRow?.dir)?stRow.dir===sg:score>=20,context=trendOK&&hs>=-25&&score>=0,turn=cross||aligned&&sg*(z.k-st.at(-3)?.k)<=0,nearMid=Math.abs(k.c-b.middle)<=1.2*atr,notChase=sg*(k.c-b.middle)<=1.5*atr,prior=c.slice(-4,-1),small=sg===1?Math.max(...prior.map(x=>x.h)):Math.min(...prior.map(x=>x.l)),resume=sg*(k.c-small)>0&&sg*(c.at(-2).c-small)<=0||sg*(c.at(-2).c-c.at(-3).c)<=0&&sg*(k.c-c.at(-2).c)>0;
 add('pullback',context,[['Vùng hồi BB giữa / Kalman',midTouch&&nearMid||kalTouch],['Stoch RSI quay theo trend',turn],['Không đuổi giá',notChase]],b.middle);
 add('bollinger',Math.abs(trend.score)<=35&&hs>=-45,[['Chạm biên và trở lại dải',touch&&inside],['Stoch RSI đổi hướng',cross&&(low||(sg===1?z.k<40:z.k>60))]],band);
 add('momentum',context,[['Động lượng cùng hướng',sg*roc>0&&sg*(roc-oldROC)>0],['Stoch RSI đồng thuận',aligned],['Không đuổi giá',notChase]],k.o);
 add('structure',finite(reversal[key])&&reversal['coverage'+cap]>=50&&reversal[key]>=35&&hs>=-35,[['Phá swing xác nhận',swingBreak],['Stoch RSI xác nhận',aligned]],swing);
 add('continuation',context,[['Cấu trúc không ngược trend',!finite(struct?.score)||sg*struct.score>=-20],['Nhịp tiếp diễn mới',resume],['Stoch RSI / động lượng',aligned||sg*roc>0],['Không đuổi giá',notChase&&sg*(k.c-small)<=1.2*atr]],small);
 add('breakout',context||Math.abs(trend.score)<25&&hs>=-25,[['Phá vùng '+breakout+' nến',sg*(k.c-level)>0&&sg*(c.at(-2).c-level)<=0],['Động lượng hoặc volume',aligned||vol>=1.05],['Không đuổi giá',sg*(k.c-level)<=1.2*atr]],level);
 continue;
 }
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
// V4 direction-first research: independent causal triggers, then routing.
// Independent closed-bar market context. Hull is not an input to classification.
function regime481(c,h=[],opt={}){
 const k=c.at(-1); if(!k||c.length<60)return {kind:'unknown',state:'UNKNOWN',mainDir:0,localDir:0,higherDir:0};
 const ST=typeof module==='object'?require('./supertrend'):root.Supertrend;
 const localSeries=ST.series(c),localDir=localSeries.at(-1)?.dir||0,previousLocalDir=localSeries.at(-2)?.dir||0;
 const closed=h.filter(x=>x.final!==false&&x.ct<=k.ct).slice(-200),last=closed.at(-1);
 const higherDir=closed.length>=200&&(!opt.hms||k.ct-last.ct<opt.hms)?ST.series(closed).at(-1)?.dir||0:0;
 const mainDir=opt.hms?higherDir:localDir;
 const bb=I.bollinger(c),width=b=>b&&b.middle>0?(b.upper-b.lower)/b.middle:null;
 const widths=bb.slice(-61,-1).map(width).filter(Number.isFinite).sort((a,b)=>a-b),w=width(bb.at(-1)),wp=width(bb.at(-2)),q=widths[Math.floor(widths.length*.2)],median=widths[Math.floor(widths.length*.5)];
 const erAt=end=>{const a=c.slice(end-20,end+1);let travel=0;for(let i=1;i<a.length;i++)travel+=Math.abs(a[i].c-a[i-1].c);return travel?Math.abs(a.at(-1).c-a[0].c)/travel:0;};
 const adxAt=end=>{let tr=0,p=0,m=0,adx=0,n=14,count=0;for(let i=1;i<=end;i++){const a=c[i],b=c[i-1],u=a.h-b.h,d=b.l-a.l,t=Math.max(a.h-a.l,Math.abs(a.h-b.c),Math.abs(a.l-b.c)),pp=u>d&&u>0?u:0,mm=d>u&&d>0?d:0;if(i<=n){tr+=t;p+=pp;m+=mm;}else{tr=tr-tr/n+t;p=p-p/n+pp;m=m-m/n+mm;}if(i<n)continue;const dx=p+m?100*Math.abs(p-m)/(p+m):0;count++;adx=count<=n?adx+dx/n:(adx*(n-1)+dx)/n;}return adx;};
 const j=c.length-1,adx=adxAt(j),priorADX=adxAt(j-1),er=erAt(j),prevQuiet=priorADX<25&&erAt(j-1)<.25||wp<=q;
 const prior=c.slice(-21,-1),hi=Math.max(...prior.map(x=>x.h)),lo=Math.min(...prior.map(x=>x.l)),breakDir=k.c>hi?1:k.c<lo?-1:0;
 const structure=c.slice(-21,-1),first=structure.slice(0,10),second=structure.slice(10),hi1=Math.max(...first.map(x=>x.h)),lo1=Math.min(...first.map(x=>x.l)),hi2=Math.max(...second.map(x=>x.h)),lo2=Math.min(...second.map(x=>x.l)),structureDir=hi2>hi1&&lo2>lo1?1:hi2<hi1&&lo2<lo1?-1:0;
 const compression=w<=q&&er<.35,quiet=adx<25&&er<.25;
 const expansion=!!breakDir&&(prevQuiet||compression||quiet)&&w>=wp;
 const state=expansion?'EXPANSION':compression?'COMPRESSION':quiet?'SIDEWAY':adx>=25&&er>=.25&&localDir===structureDir?(localDir>0?'UPTREND':'DOWNTREND'):'TRANSITION';
 return {state,kind:state==='SIDEWAY'||state==='COMPRESSION'?'range':state==='UPTREND'?'bull':state==='DOWNTREND'?'bear':state==='EXPANSION'?'expansion':'mixed',mainDir,localDir,previousLocalDir,higherDir,adx,priorADX,er,width:w,widthMedian:median,structureDir,breakDir,rangeHigh:hi,rangeLow:lo,quiet:state==='SIDEWAY'||state==='COMPRESSION',priorQuiet:prevQuiet};
}
function regimePolicy481(m,d,mode='S0',c=[]){
 if(mode==='S1'&&m.state==='EXPANSION'&&m.priorQuiet)return {allowed:false,multiplier:0,profile:'runner',reason:'S1: chờ qua nến phá tích lũy'};
 if(mode==='S3'&&(m.state==='EXPANSION'||m.state==='TRANSITION'&&m.priorQuiet)&&m.breakDir!==d)return {allowed:false,multiplier:0,profile:'runner',reason:'Phá biên ngược tín hiệu Hull'};
 if(mode==='S0'||!m.quiet)return {allowed:true,multiplier:1,profile:'runner',reason:''};
 if(mode==='S1')return {allowed:false,multiplier:0,profile:'runner',reason:'Sideway / tích lũy: không mở lệnh'};
 if(mode==='S2')return {allowed:true,multiplier:.25,profile:'runner',reason:'Sideway: 25% rủi ro cơ sở'};
 if(mode==='S3')return {allowed:m.breakDir===d,multiplier:1,profile:'runner',reason:m.breakDir===d?'':'Sideway: chờ phá biên 20 nến cùng hướng'};
 if(mode==='S4'){const bb=I.bollinger(c),k=c.at(-1),b=bb.at(-1),touch=c.slice(-4).some((x,i)=>{const z=bb[c.length-Math.min(4,c.length)+i];return z&&(d>0?x.l<=z.lower:x.h>=z.upper);}),inside=b&&k.c>=b.lower&&k.c<=b.upper,room=b&&d*(b.middle-k.c)>0;return {allowed:!!(touch&&inside&&room),multiplier:1,profile:'range',reason:touch&&inside&&room?'':'Sideway: chờ chạm biên, đóng trong dải và còn dư địa đến giữa'};}
 return {allowed:false,multiplier:0,profile:'runner',reason:'Chế độ Sideway không hợp lệ'};
}
// V4.8.2: bounded causal replay, no persistent mutable signal state.
// A range is frozen from prior 20 closed candles. Pending Hull direction expires
// after 12 bars, or on opposite Hull direction, gap, or wrong-side break.
function lifecycle482(c,dirs,quiet,atr,ms,compression=[]){
 const end=c.length-1;let range=null,pending=null,lastBreak=null,event=null,expired=null;
 for(let i=Math.max(21,end-48);i<=end;i++){
  const k=c[i],d=dirs[i],prev=dirs[i-1],flip=!!d&&!!prev&&d!==prev;
  if(ms&&k.t-c[i-1].t!==ms){range=pending=lastBreak=null;}
  if(range&&i-range.i>24){range=pending=null;expired='Hết hạn vùng tích lũy';}
  if(pending&&(i-pending.i>12||d!==pending.d)){pending=null;expired='Hull đổi hướng / hết hạn chờ';}
  const broke=range&&(k.c>range.high?1:k.c<range.low?-1:0);
  if(broke){const old=range;lastBreak={i,d:broke};if(pending&&pending.d===broke&&d===broke){if(i===end)event={direction:d,origin:c[pending.i].ct,high:old.high,low:old.low,age:i-pending.i};}else if(flip&&d===broke){if(i===end)event={direction:d,origin:k.ct,high:old.high,low:old.low,age:0};}range=pending=null;}
  if(!broke&&quiet[i]){
   if(!range){const prior=c.slice(i-20,i);range={i,kind:compression[i]?"COMPRESSION":"SIDEWAY",high:Math.max(...prior.map(x=>x.h),k.h),low:Math.min(...prior.map(x=>x.l),k.l)};}
   if(compression[i])range.kind="COMPRESSION";
   if(flip)pending={i,d};
  }
 }
 const k=c[end],d=dirs[end],travel=range?range.high-range.low:0;
 return {range,pending:pending?{direction:pending.d,time:c[pending.i].ct,age:end-pending.i}:null,event,expired,breakNow:lastBreak?.i===end,forming:!!lastBreak&&end-lastBreak.i<=4,breakDirection:lastBreak?.d||0,rangeWidthATR:atr>0&&range?travel/atr:null};
}
function lifecycleContext482(c,h,atr,ms){
 const bb=I.bollinger(c),width=b=>b&&b.middle>0?(b.upper-b.lower)/b.middle:null,ws=bb.map(width),dirs=h.map((v,i)=>Number.isFinite(v)&&Number.isFinite(h[i-2])?Math.sign(v-h[i-2]):0),quiet=[],compression=[];let p=0,m=0,adx=0,count=0;
 for(let i=1;i<c.length;i++){
  const a=c[i],b=c[i-1],u=a.h-b.h,d=b.l-a.l,pp=u>d&&u>0?u:0,mm=d>u&&d>0?d:0;
  if(i<=14){p+=pp;m+=mm;}else{p=p-p/14+pp;m=m-m/14+mm;}
  if(i<14)continue;const dx=p+m?100*Math.abs(p-m)/(p+m):0;count++;adx=count<=14?adx+dx/14:(adx*13+dx)/14;
  if(i<60||i<c.length-50)continue;let travel=0;for(let j=i-19;j<=i;j++)travel+=Math.abs(c[j].c-c[j-1].c);const er=travel?Math.abs(a.c-c[i-20].c)/travel:0;
  const past=ws.slice(Math.max(0,i-60),i).filter(Number.isFinite).sort((x,y)=>x-y),q=past[Math.floor(past.length*.2)];compression[i]=ws[i]<=q&&er<.35;quiet[i]=(adx<25&&er<.25)||compression[i];
 }
 return lifecycle482(c,dirs,quiet,atr,ms,compression);
}
// Wide trading range: prior 40 closed bars, overlap of both halves and low directional efficiency.
// Thresholds are research defaults; breakout is judged against frozen prior boundaries.
function broadRange483(c){
 const a=c.slice(-41,-1),k=c.at(-1);if(a.length!==40||!k)return {active:false,breakDir:0};
 const bounds=x=>({hi:Math.max(...x.map(k=>k.h)),lo:Math.min(...x.map(k=>k.l))});
 const {hi,lo}=bounds(a),x=bounds(a.slice(0,20)),y=bounds(a.slice(20));let travel=0;for(let i=1;i<a.length;i++)travel+=Math.abs(a[i].c-a[i-1].c);
 const width=hi-lo,small=Math.min(x.hi-x.lo,y.hi-y.lo),overlap=small>0?Math.max(0,Math.min(x.hi,y.hi)-Math.max(x.lo,y.lo))/small:0,er=travel?Math.abs(a.at(-1).c-a[0].c)/travel:0;
 const active=width>0&&overlap>=.45&&er<=.30&&Math.abs(a.at(-1).c-a[0].c)<=.35*width;
 return {active,high:hi,low:lo,overlap,er,breakDir:active?(k.c>hi?1:k.c<lo?-1:0):0};
}
// S7: adaptive range handling. Frozen prior bounds only, no future bars.
function adaptiveRange484(m,wide,d,price,atr){
 const ok=(multiplier=1,profile='runner',reason='')=>({allowed:true,multiplier,profile,reason});
 const wait=reason=>({allowed:false,multiplier:0,profile:'runner',reason:'S7: '+reason});
 if(wide?.active&&wide.breakDir)return wide.breakDir===d?ok():wait('phá biên ngược Hull');
 if(m.breakDir===d&&m.state==='EXPANSION')return ok();
 if(!m.quiet&&!wide?.active)return ok();
 const high=wide?.active?wide.high:m.rangeHigh,low=wide?.active?wide.low:m.rangeLow,span=high-low;
 if(!(atr>0&&span>0&&price>=low&&price<=high))return wait('chưa có vùng giá hợp lệ');
 // Narrow ranges: avoid churn. Wide ranges: only favorable edge, target midpoint.
 if(span<3*atr)return wait('biên hẹp');
 const pos=(price-low)/span,mid=(high+low)/2;
 if((d>0?pos>.25:pos<.75)||d*(mid-price)<.75*atr)return wait('xa biên hoặc thiếu dư địa');
 return {...ok(.5,'range','S7: giao dịch biên, 50% rủi ro'),rangeHigh:high,rangeLow:low,rangeTarget:mid};
}
// Exact same trailing context as hullCore, without computing entry-only diagnostics.
function hullExitContext483(c,opt={}){
 const H=typeof module==='object'?require('./indicator-lab'):root.IndicatorLab,h=H.hull(c,opt.hullLength||55,opt.hullMode||'HMA'),j=c.length-1;
 const dir=Number.isFinite(h[j])&&Number.isFinite(h[j-2])?Math.sign(h[j]-h[j-2]):0;
 const atr=c.length>14?c.slice(-14).reduce((s,x,i)=>s+Math.max(x.h-x.l,Math.abs(x.h-c[c.length-15+i].c),Math.abs(x.l-c[c.length-15+i].c)),0)/14:0;
 return {hull:{dir,band:I.bollinger(c.slice(-20)).at(-1),atr,swingLow:Math.min(...c.slice(-6,-1).map(k=>k.l)),swingHigh:Math.max(...c.slice(-6,-1).map(k=>k.h))}};
}
function hullCore(c,opt={}){
 const H=typeof module==='object'?require('./indicator-lab'):root.IndicatorLab;
 const k=c.at(-1), n=opt.hullLength||55, mode=opt.hullMode||'HMA', h=H.hull(c,n,mode), j=c.length-1;
 const dir=i=>Number.isFinite(h[i])&&Number.isFinite(h[i-2])?Math.sign(h[i]-h[i-2]):0;
 const d=dir(j), prev=dir(j-1), atr=c.length>14?c.slice(-14).reduce((s,x,i)=>s+Math.max(x.h-x.l,Math.abs(x.h-c[c.length-15+i].c),Math.abs(x.l-c[c.length-15+i].c)),0)/14:0;
 const flip=!!d&&!!prev&&d!==prev, base=c.slice(-5,-1), continuation=!!d&&d===prev&&base.length===4&&(d>0?k.c>Math.max(...base.map(x=>x.h)):k.c<Math.min(...base.map(x=>x.l)))&&base.some(x=>d*(x.c-x.o)<0)&&Math.max(...base.map(x=>x.h))-Math.min(...base.map(x=>x.l))<=2.5*atr;
 const wide=opt.regime481&&['S6','S7'].includes(opt.sidewayMode)?broadRange483(c):null,wideBreak=!!wide?.active&&!!d&&wide.breakDir===d;
 // Backtest does not use WAIT diagnostics; skip them only when a signal cannot be emitted.
 if(opt.fast483&&!opt.lifecycle482&&opt.sidewayMode!=='S5'&&!flip&&!continuation&&!wideBreak)return {signals:[],rawSignals:[],rows:[],status:'wait'};
 const bb=I.bollinger(c.slice(-20)).at(-1);
 const st=(typeof module==='object'?require('./supertrend'):root.Supertrend).series(c).at(-1), main=st?.dir||0, higher=opt.higherCandles?.length>=20?(typeof module==='object'?require('./supertrend'):root.Supertrend).series(opt.higherCandles).at(-1)?.dir||0:0, osc=I.stochRSI(c).at(-1), recent=c.slice(-11,-1), vol=mean(recent.map(x=>x.v)), swingHigh=Math.max(...c.slice(-6).map(x=>x.h)), swingLow=Math.min(...c.slice(-6).map(x=>x.l));
 const market={mainDir:higher||main,higherDir:higher,localDir:main,stoch:osc,volumeRatio:vol>0?k.v/vol:null,candle:k.c>=k.o?'Tăng':'Giảm',phaseLabel:!main?'Chưa rõ':main===d?'Thuận xu hướng':'Nhịp hồi ngược xu hướng',kind:d>0?'bull':d<0?'bear':'mixed',dir:d,valid:!!d,atr,hull:h[j],phase:'Hull',score:d*100};
 if(opt.regime481){const m=regime481(c,opt.higherCandles||[],opt);Object.assign(market,m,{hullDirection:d,dir:m.localDir,score:m.localDir*100,valid:!!m.localDir,phaseLabel:m.quiet?"Đi ngang / tích lũy":!m.mainDir?"Chưa rõ xu hướng lớn":d===m.mainDir?"Thuận xu hướng":"Ngược xu hướng"});}
 const out={market,asof:k?.ct,reference:k?.c,atr,rows:[],signals:[],rawSignals:[],status:'wait',side:null,setup:null,message:d>0?'Hull tăng · chờ đổi hướng':d<0?'Hull giảm · chờ đổi hướng':'Chưa đủ dữ liệu Hull'};
 const lc=opt.regime481&&(opt.sidewayMode==='S5'||opt.lifecycle482)?lifecycleContext482(c,h,atr,opt.ms):null;if(lc){market.lifecycle=lc.breakNow?'BREAKOUT':lc.pending?'WAIT_BREAKOUT':market.state==='COMPRESSION'?'COMPRESSION':market.state==='SIDEWAY'?'SIDEWAY':market.previousLocalDir&&market.localDir!==market.previousLocalDir?'REVERSAL':lc.forming?'TREND_FORMING':market.state==='UPTREND'||market.state==='DOWNTREND'?'TREND_CONTINUATION':market.adx<market.priorADX&&market.structureDir!==market.localDir?'TREND_WEAKENING':'TRANSITION';market.pendingHull=lc.pending;market.accumulation=lc.range?{high:lc.range.high,low:lc.range.low,age:j-lc.range.i,kind:lc.range.kind}:null;if(lc.pending)out.message=opt.sidewayMode==='S5'?'Hull chờ phá vùng tích lũy':'Quan sát Hull trong vùng tích lũy';}

 const delayed=opt.sidewayMode==='S5'&&lc?.event?.direction===d;
 if(wide){market.wideRange=wide; if(wide.active&&!wide.breakDir){market.state='SIDEWAY';market.kind='range';market.quiet=true;market.phaseLabel='Sideway biên rộng';}else if(wideBreak){market.state='EXPANSION';market.kind='expansion';market.quiet=false;market.phaseLabel='Phá biên Sideway';}}
 if(!k||!d||(!flip&&!continuation&&!delayed&&!wideBreak)||!atr||!bb||opt.preview||d<0&&opt.allowShort===false)return out;
 const side=d>0?'long':'short', signal={side,setup:'hull',entryType:delayed?'pending_breakout':wideBreak&&!flip&&!continuation?'range_breakout':flip?'flip':'continuation',pendingOrigin:delayed?lc.event.origin:null,swingHigh,swingLow,reference:k.c,asof:k.ct,atr,level:k.c,stopAnchor:d>0?bb.lower:bb.upper,band:bb,hullLength:n,hullMode:mode,market,checks:[{name:delayed?'Hull chờ phá vùng đã xác nhận':flip?'Hull đổi hướng':'Hull tiếp diễn',ok:true}],ready:true,watch:true,status:'confirmed',qualityInputs:{trend:50,entry:50,higher:50}};
 if(opt.regime481){let policy=opt.sidewayMode==='S7'?adaptiveRange484(market,wide,d,k.c,atr):opt.sidewayMode==='S6'?(wideBreak||!wide?.active&&!market.quiet?{allowed:true,multiplier:1,profile:'runner',reason:''}:{allowed:false,multiplier:0,profile:'runner',reason:'S6: chờ phá biên Sideway cùng hướng Hull'}):opt.sidewayMode==='S5'?(delayed||market.breakDir===d&&!market.quiet&&!lc?.range&&!lc?.pending?{allowed:true,multiplier:1,profile:'runner',reason:''}:market.quiet||lc?.range||lc?.pending?{allowed:false,multiplier:0,profile:'runner',reason:'S5: chờ phá vùng tích lũy đã lưu'}:{allowed:true,multiplier:1,profile:'runner',reason:''}):regimePolicy481(market,d,opt.sidewayMode,c);if(opt.shortFlip482&&d<0&&flip&&!delayed&&(market.quiet||market.mainDir!==-1||market.localDir!==-1))policy={allowed:false,multiplier:0,profile:'runner',reason:'SHORT Flip: chưa thuận xu hướng chính và khung hiện tại'};if(opt.simpleTrend495&&market.mainDir!==d)policy={allowed:false,multiplier:0,profile:'runner',reason:'M2/M5: không thuận Supertrend khung lớn'};if(opt.simpleCost495&&market.state==='COMPRESSION')policy={allowed:false,multiplier:0,profile:'runner',reason:'M3/M5: vùng nén giá'};if(opt.contOnly482&&(flip||delayed))policy={allowed:false,multiplier:0,profile:'runner',reason:'Chỉ nghiên cứu Hull tiếp diễn'};const alignment=market.mainDir?d===market.mainDir?'aligned':'counter':'unknown';Object.assign(signal,{tradeAlignment:alignment,regimeRisk:policy.multiplier,exitProfile481:policy.profile==='range'?'range':opt.contextExit481&&alignment==='counter'?'counter':'runner',policyReason:policy.reason, ...(policy.rangeTarget!=null?{rangeTarget:policy.rangeTarget,rangeHigh:policy.rangeHigh,rangeLow:policy.rangeLow}:{} )});if(!policy.allowed){const row={...signal,ready:false,checks:[...signal.checks,{name:policy.reason,ok:false}]};return {...out,rows:[row],rawSignals:[signal],excludedRegime:1,message:policy.reason};}}
 return {...out,rows:[signal],signals:[signal],rawSignals:[signal],status:'confirmed',side,setup:'hull',message:(wideBreak?'Hull phá biên 40 nến':delayed?'Hull phá vùng đã lưu':flip?'Hull đổi hướng':'Hull tiếp diễn')+' · '+side.toUpperCase()};
}
function directionFirst(candles,opt={}){
 const legacy=analyze(candles,opt), c=[...new Map(candles.filter(k=>finite(k.t)&&finite(k.ct)&&k.t<=opt.now&&k.final!==false&&k.ct<opt.now&&[k.o,k.h,k.l,k.c].every(v=>finite(v)&&v>0)&&k.h>=Math.max(k.o,k.c)&&k.l<=Math.min(k.o,k.c)).map(k=>[k.t,k])).values()].sort((a,b)=>a.t-b.t),k=c.at(-1),atr=legacy.atr;
 if(!k||!(atr>0)||opt.preview)return {...legacy,signals:[],rawSignals:[],status:'wait',side:null,setup:null};
 if(opt.behavior45)return B.evaluate(c,opt,legacy)||legacy;
 const t=opt.trend, row=id=>t.rows.find(x=>x.id===id&&x.enabled!==false), st=row('supertrend'),struct=row('structure'),dmi=row('dmi');
 const direction=Number.isFinite(st?.dir)&&Number.isFinite(struct?.score)&&st.dir*struct.score>=0&&st.dir*t.score>=15?st.dir:0;
 const shock=(k.h-k.l)/atr, regime=shock>3?'volatile':direction===1?'bull':direction===-1?'bear':dmi?.adx<22?'range':'mixed';
 const health=direction?Math.max(0,Math.min(100,50+direction*((row('roc')?.score||0)+(row('kalman')?.score||0))/4)):null;
 const market={kind:regime,dir:direction,score:t.score,structure:struct?.score,supertrend:st?.dir,adx:dmi?.adx,higher:opt.higher?.score,shock,valid:true,health};
 const bb=I.bollinger(c),mid=bb.at(-1).middle, stoch=I.stochRSI(c),a=stoch.at(-1),z=stoch.at(-2), rows=[];
 for(const side of ['long','short']){if(side==='short'&&!opt.allowShort)continue;const sg=side==='long'?1:-1, aligned=direction===sg, prev=c.at(-2), n=opt.breakout||5, prior=c.slice(-n-1,-1), level=sg===1?Math.max(...prior.map(x=>x.h)):Math.min(...prior.map(x=>x.l)), turn=sg*(a.k-z.k)>0, candle=sg*(k.c-k.o)>0, volume=legacy.volumeRatio, short=c.slice(-4,-1), small=sg===1?Math.max(...short.map(x=>x.h)):Math.min(...short.map(x=>x.l));
 const add=(setup,ref,checks,route)=>{if(opt.enabled&&!opt.enabled.includes(setup)||opt.enabledDirections&&!opt.enabledDirections.includes(side+'/'+setup))return;const all=[['Nến xác nhận',candle],['Không đuổi giá',sg*(k.c-ref)<=1.2*atr],...checks].map(([name,ok])=>({name,ok:!!ok}));const old=legacy.rows.find(x=>x.side===side&&x.setup===setup)||legacy.rows.find(x=>x.side===side);rows.push({...old,side,setup,level:ref,checks:all,ready:all.every(x=>x.ok),watch:true,route,market,reference:k.c,asof:k.ct,atr,volumeRatio:volume,extension:sg*(k.c-ref)/atr});};
 add('pullback',mid,[['Hồi về vùng giữa',c.slice(-4).some((x,i)=>sg*( (sg===1?x.l:x.h)-bb[c.length-4+i].middle)<=.2*atr)],['Từ chối vùng hồi',sg*(k.c-mid)>0],['Stoch quay hướng',turn]],aligned);
 add('breakout',level,[['Phá vùng',sg*(k.c-level)>0&&sg*(prev.c-level)<=0],['Volume xác nhận',volume>=1.05]],aligned);
 add('continuation',small,[['Phá cấu trúc ngắn hạn',sg*(k.c-small)>0],['Động lượng',sg*(k.c-c.at(-11).c)>0],['Nhịp hồi hoặc tích lũy hẹp',short.some((x,i)=>i>0&&sg*(x.c-short[i-1].c)<0)||Math.max(...short.map(x=>x.h))-Math.min(...short.map(x=>x.l))<=1.2*atr]],aligned);
 let retest=null;for(let j=c.length-2;j>=Math.max(n,c.length-9);j--){const w=c.slice(j-n,j),l=sg===1?Math.max(...w.map(x=>x.h)):Math.min(...w.map(x=>x.l));if(sg*(c[j].c-l)>0&&sg*(c[j-1].c-l)<=0){retest=l;break;}}
 if(retest!==null)add('retest',retest,[['Kiểm tra vùng phá',Math.abs((sg===1?k.l:k.h)-retest)<=.4*atr],['Đóng đúng phía',sg*(k.c-retest)>0],['Không mất vùng trước đó',sg*(prev.c-retest)>=-.4*atr]],aligned);
 const range=legacy.rows.find(x=>x.side===side&&x.setup==='bollinger');if(range)rows.push({...range,route:regime==='range',market,reference:k.c,asof:k.ct,atr});
 }
 const raw=rows.filter(x=>x.ready).map(x=>({...x,status:'confirmed'})),signals=raw.filter(x=>x.route&&regime!=='volatile');const diagnostics=rows.map(x=>({...x,ready:x.ready&&x.route&&regime!=='volatile',checks:[...x.checks,{name:'Direction First routing',ok:x.route&&regime!=='volatile'}]}));return {...legacy,market,rows:diagnostics,signals,rawSignals:raw,status:signals.length?'confirmed':'wait',side:signals[0]?.side??null,setup:signals[0]?.setup??null,message:signals.length?'Direction First: '+signals.length+' ứng viên':radarMessage(market,diagnostics)};
}
function radarMessage(market,rows){if(market.kind==='volatile')return 'WAIT · biến động bất thường';const eligible=rows.filter(r=>r.route);if(!eligible.length)return 'WAIT · '+market.kind+' · chưa có hướng/setup phù hợp';const ranked=eligible.map(r=>({r,missing:r.checks.filter(c=>!c.ok)})).sort((a,b)=>a.missing.length-b.missing.length);const {r,missing}=ranked[0];return (missing.length<=2?'FORMING':'WATCH')+' · '+market.kind+' · '+r.side.toUpperCase()+' '+r.setup+' · '+missing.map(c=>c.name).join(', ');}
const api={adaptiveRange484,broadRange483,hullExitContext483,lifecycle482,lifecycleContext482,regime481,regimePolicy481,hullCore,radarMessage,config:cfg,names:{...names,hull:'Hull Suite',retest:'Breakout / Breakdown Retest'},setups,locationScore,analyze,directionFirst};if(typeof module==='object')module.exports=api;else root.EntryEngine=api;
})(globalThis);
