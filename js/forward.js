/* Closed-bar paper execution, independent account per frozen strategy. */
(function(root){'use strict';
const G=typeof module==='object'?require('./triple'):root.TripleGate;
function stepLegacy(m,k,signal,ctx,Q){const o=m.opt;if(k.ct<=m.cursor)return;if(m.cursor&&k.t!==m.cursor+1)throw Error('Missing candles; monitor paused');m.cursor=k.ct;let p=m.position;
m.lastAction='WAIT';
if(!p&&m.pending){const pending=m.pending,plan=Q.plan(pending,k.o,o);m.pending=null;const qty=plan&&m.equity>0?Math.min(m.equity*m.config.riskPct/100*(plan.regimeRisk??1)/plan.risk,m.equity*m.config.leverage/plan.fill):0;if(plan&&Number.isFinite(qty)&&qty>0){p=m.position={plan,state:{sl:plan.sl,tp:plan.tp,weak:0,extensions:0},signalTime:pending.asof,entryTime:k.t,qty,bars:0,events:[]};m.lastAction='OPEN';}else m.lastAction='PLAN_REJECTED';}
if(p){const a=p.plan,s=p.state,g=a.sg;p.bars++;let exit=null,reason='';if(g*(k.o-s.sl)<=0){exit=k.o;reason=['4.8.5','4.8.6','4.8.7'].includes(m.engineVersion)&&s.sl!==a.sl?'TRAIL SL gap':'SL gap';}else if(s.pending){exit=k.o;reason=s.pending;}else if(g===1?k.l<=s.sl:k.h>=s.sl){exit=s.sl;reason=['4.8.5','4.8.6','4.8.7'].includes(m.engineVersion)&&s.sl!==a.sl?'TRAIL SL':'SL';}else if(!a.noTP&&(g===1?k.h>=s.tp:k.l<=s.tp)){exit=s.tp;reason='TP';}else if(!a.noTP&&p.bars>=a.maxBars){exit=k.c;reason='TIME';}if(exit!==null){const exitBarTime=k.t,exitTime=reason.endsWith('gap')||s.pending||reason==='TP'&&g*(k.o-s.tp)>=0?k.t:k.ct,cb=Q.costBreakdown(a,exit,p.entryTime,['4.8.5','4.8.6','4.8.7'].includes(m.engineVersion)?exitTime:reason==='SL gap'||s.pending?k.t:k.ct),net=cb.net*p.qty;let R=cb.net/a.risk;if(['4.8.5','4.8.6','4.8.7'].includes(m.engineVersion)&&reason==='TRAIL SL'){reason=Math.abs(R)<1e-8?'BREAK EVEN':R<0?'TRAIL SL LOSS':'TRAIL SL';}if(Math.abs(R)<1e-8)R=0;m.equity+=net;m.peak=Math.max(m.peak,m.equity);m.dd=Math.max(m.dd,100*(m.peak-m.equity)/m.peak);m.trades.push({signalTime:p.signalTime,entryTime:p.entryTime,exitTime:['4.8.5','4.8.6','4.8.7'].includes(m.engineVersion)?exitTime:k.ct,exitBarTime,entry:a.entry,fill:a.fill,exit,initialSL:a.sl,initialTP:a.tp,finalSL:s.sl,finalTP:s.tp,qty:p.qty,bars:p.bars,profitMode486:a.profitMode486||'P0',closePeak486:s.closePeak486??null,side:a.side|| (a.sg===1?'long':'short'),entryType:a.entryType,alignment:a.tradeAlignment,exitProfile:a.exitProfile481,reason,net,R,fee:cb.feeCost==null?null:cb.feeCost*p.qty,funding:cb.fundingCost==null?null:cb.fundingCost*p.qty,equity:m.equity,events:p.events||[]});m.position=null;m.lastAction='CLOSE';}else if(a.exitMode==='adaptive'){const mp=a.noTP&&a.fundingByTime?{...a,reserve:Math.max(a.reserve,Math.max(0,Math.floor(k.ct/28800000)-Math.floor(p.entryTime/28800000))*Math.abs(a.fundingRate))}:a;p.state=Q.manage(mp,s,k,ctx);if(['4.8.5','4.8.6','4.8.7'].includes(m.engineVersion)&&p.state.events?.length)(p.events||=[]).push(...p.state.events.map(e=>({...e,time:k.ct}))); }}
if(!m.position&&signal){m.pending=signal;if(m.lastAction==='WAIT')m.lastAction='READY';}else if(m.position&&signal&&m.lastAction==='WAIT')m.lastAction='POSITION_OPEN';
}
// New frozen V4.8 monitors only; existing stored strategies retain original rules.
function step(m,k,signal,ctx,Q){
 if(!m.opt.riskState480||!m.opt.hull464)return stepLegacy(m,k,signal,ctx,Q);
 if(k.ct<=m.cursor)return;
 if(m.cursor&&k.t!==m.cursor+1)throw Error('Missing candles; monitor paused');
 const rs=m.riskState||(m.riskState=G.riskState(m.equity));const i=m.riskBar=(m.riskBar||0)+1;
 G.riskAdvance(rs,i);const prev=m.trades.length,mode=rs.mode;
 if(mode==='PAUSED'||mode==='HALTED'){
  m.pending=null;stepLegacy(m,k,null,ctx,Q);if(m.lastAction==='WAIT')m.lastAction=mode;
  if(mode==='PAUSED'){
   let sh=m.shadowBook;if(!sh)sh=m.shadowBook={engineVersion:m.engineVersion,opt:m.opt,config:{...m.config,riskPct:1},equity:100,peak:100,dd:0,position:null,pending:null,trades:[],cursor:k.t-1};
   const n=sh.trades.length;stepLegacy(sh,k,signal,ctx,Q);if(sh.trades.length>n){G.shadowClose(rs,sh.trades.at(-1).R,i);m.shadowCount=(m.shadowCount||0)+1;sh.trades=[];sh.equity=sh.peak=100;sh.dd=0;}
   if(rs.mode!=='PAUSED'){m.shadowBook=null;m.pending=signal||null;}
  }
 }else{
  m.shadowBook=null;const config=m.config;m.config={...config,riskPct:config.riskPct*rs.multiplier};try{stepLegacy(m,k,signal,ctx,Q);}finally{m.config=config;}
 }
 if(m.trades.length>prev){G.riskClose(rs,m.trades.at(-1).net,i);if(rs.mode==='PAUSED'||rs.mode==='HALTED')m.pending=null;}
}
// Keep a bounded recent decision journal; closed trades are never truncated.
function journal(m,k,r,signal){const raw=(r?.rawSignals||[]).find(z=>(m.config.side==='both'||z.side===m.config.side)&&z.setup===m.config.setup),row=(r?.rows||[]).find(z=>(m.config.side==='both'||z.side===m.config.side)&&z.setup===m.config.setup);let reason=m.lastAction||'WAIT';if(reason==='WAIT')reason=raw&&!signal?'FILTERED':!r?'DATA_UNAVAILABLE':m.config.side!=='both'&&(r.signals||[]).some(z=>z.side!==m.config.side)?'OTHER_DIRECTION':'NO_SIGNAL';const a={time:k.ct,status:reason,detail:row?.checks?.filter(z=>!z.ok).map(z=>z.name).join(' · ')||raw?.policyReason||r?.message||'',entryType:raw?.entryType||signal?.entryType||null,regime:r?.market?.state||r?.market?.kind||null};m.audit ||= [];m.audit.push(a);if(m.audit.length>1000)m.audit.splice(0,m.audit.length-1000);m.auditTotals ||= {};m.auditTotals[reason]=(m.auditTotals[reason]||0)+1;return a;}
const api={step,journal};if(typeof module==='object')module.exports=api;else root.ForwardEngine=api;})(globalThis);
