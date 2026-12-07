/* Closed-bar paper execution, independent account per frozen strategy. */
(function(root){'use strict';
const G=typeof module==='object'?require('./triple'):root.TripleGate;
function stepLegacy(m,k,signal,ctx,Q){const o=m.opt;if(k.ct<=m.cursor)return;if(m.cursor&&k.t!==m.cursor+1)throw Error('Missing candles; monitor paused');m.cursor=k.ct;let p=m.position;
if(!p&&m.pending){const plan=Q.plan(m.pending,k.o,o);m.pending=null;if(plan&&m.equity>0){p=m.position={plan,state:{sl:plan.sl,tp:plan.tp,weak:0,extensions:0},entryTime:k.t,qty:Math.min(m.equity*m.config.riskPct/100*(plan.regimeRisk??1)/plan.risk,m.equity*m.config.leverage/plan.fill),bars:0};}}
if(p){const a=p.plan,s=p.state,g=a.sg;p.bars++;let exit=null,reason='';if(g*(k.o-s.sl)<=0){exit=k.o;reason='SL gap';}else if(s.pending){exit=k.o;reason=s.pending;}else if(g===1?k.l<=s.sl:k.h>=s.sl){exit=s.sl;reason='SL';}else if(!a.noTP&&(g===1?k.h>=s.tp:k.l<=s.tp)){exit=s.tp;reason='TP';}else if(!a.noTP&&p.bars>=a.maxBars){exit=k.c;reason='TIME';}if(exit!==null){const cb=Q.costBreakdown(a,exit,p.entryTime,reason==='SL gap'||s.pending?k.t:k.ct),net=cb.net*p.qty;m.equity+=net;m.peak=Math.max(m.peak,m.equity);m.dd=Math.max(m.dd,100*(m.peak-m.equity)/m.peak);m.trades.push({entryTime:p.entryTime,exitTime:k.ct,entry:a.entry,exit,reason,net,R:cb.net/a.risk});m.position=null;}else if(a.exitMode==='adaptive'){const mp=a.noTP&&a.fundingByTime?{...a,reserve:Math.max(a.reserve,Math.max(0,Math.floor(k.ct/28800000)-Math.floor(p.entryTime/28800000))*Math.abs(a.fundingRate))}:a;p.state=Q.manage(mp,s,k,ctx);}}
if(!m.position&&signal)m.pending=signal;
}
// New frozen V4.8 monitors only; existing stored strategies retain original rules.
function step(m,k,signal,ctx,Q){
 if(!m.opt.riskState480||!m.opt.hull464)return stepLegacy(m,k,signal,ctx,Q);
 if(k.ct<=m.cursor)return;
 if(m.cursor&&k.t!==m.cursor+1)throw Error('Missing candles; monitor paused');
 const rs=m.riskState||(m.riskState=G.riskState(m.equity));const i=m.riskBar=(m.riskBar||0)+1;
 G.riskAdvance(rs,i);const prev=m.trades.length,mode=rs.mode;
 if(mode==='PAUSED'||mode==='HALTED'){
  m.pending=null;stepLegacy(m,k,null,ctx,Q);
  if(mode==='PAUSED'){
   let sh=m.shadowBook;if(!sh)sh=m.shadowBook={opt:m.opt,config:{...m.config,riskPct:1},equity:100,peak:100,dd:0,position:null,pending:null,trades:[],cursor:k.t-1};
   const n=sh.trades.length;stepLegacy(sh,k,signal,ctx,Q);if(sh.trades.length>n){G.shadowClose(rs,sh.trades.at(-1).R,i);m.shadowCount=(m.shadowCount||0)+1;sh.trades=[];sh.equity=sh.peak=100;sh.dd=0;}
   if(rs.mode!=='PAUSED'){m.shadowBook=null;m.pending=signal||null;}
  }
 }else{
  m.shadowBook=null;const config=m.config;m.config={...config,riskPct:config.riskPct*rs.multiplier};try{stepLegacy(m,k,signal,ctx,Q);}finally{m.config=config;}
 }
 if(m.trades.length>prev){G.riskClose(rs,m.trades.at(-1).net,i);if(rs.mode==='PAUSED'||rs.mode==='HALTED')m.pending=null;}
}
const api={step};if(typeof module==='object')module.exports=api;else root.ForwardEngine=api;})(globalThis);
