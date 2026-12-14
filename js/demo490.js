/* Demo pilot: frozen registry strategy, closed bars only, no stale entries. */
(function(root){'use strict';
function decision(s,c,h,now,Q,E){
 const {config:x,opt:o}=s.strategy,w=c.filter(k=>k.ct<now&&k.final!==false).slice(-Q.cfg.window),k=w.at(-1);if(w.length<Q.cfg.window||!k||k.ct!==Math.floor(now/o.ms)*o.ms-1)return {kind:'WAIT',reason:'Thiếu nến'};
 if(w.some((a,i)=>i&&a.t!==w[i-1].ct+1))return {kind:'WAIT',reason:'Thiếu nến liên tục'};
 const ht=h.filter(k=>k.ct<=kTime(w)&&k.final!==false).slice(-Q.cfg.window);
 if(o.ht&&(ht.length<Q.cfg.window||ht.some((a,i)=>i&&a.t!==ht[i-1].ct+1)||k.ct-ht.at(-1).ct>=o.hms))return {kind:'WAIT',reason:'Thiếu nến xác nhận khung lớn'};
 const p=s.position,t=k.ct+1;
 if(p){if(k.ct< p.opened || k.ct<= (p.managed||p.signalTime))return {kind:'WAIT',reason:'Chờ nến đóng tiếp theo'};
  // Actual fill is the basis for R; same fee model, no duplicate assumed entry slippage.
  const a={...p.plan,entry:+p.fill,fill:+p.fill,s:0};a.risk=-Q.pnl(a,+(p.initialSL||p.plan.sl));if(!(a.risk>0))return {kind:'STOP',reason:'Risk from actual fill invalid'};
  if(!a.noTP&&Math.floor((k.ct-p.signalTime)/o.ms)>=a.maxBars)return {kind:'EXIT',reason:'TIME'};
  if(k.ct-(p.managed||p.signalTime)>o.ms+120000)return {kind:'STOP',reason:'Gián đoạn nhiều nến; kiểm tra vị thế'};
  const ctx=E.hullExitContext483(w,o),state=Q.manage(a,{sl:+p.sl,tp:+p.tp,extensions:p.extensions||0,closePeak486:p.closePeak||0},k,ctx);
  if(state.pending)return {kind:'EXIT',reason:state.pending};
  return {kind:'MOVE',sl:state.sl,tp:state.tp,bar:k.ct,extensions:state.extensions||0,closePeak:state.closePeak486||0};
 }
 if(!s.started||k.ct<=s.started||k.ct<=s.cursor||now-k.ct>120000)return {kind:'WAIT',reason:'Chờ tín hiệu mới (không khớp lệnh quá khứ)'};
 const r=Q.candidate(w,ht,{...o,now:t,fast483:false,enabledDirections:null});const signal=r?.signals?.find(z=>(x.side==='both'||z.side===x.side)&&z.setup===x.setup);
 if(!signal)return {kind:'WAIT',reason:r?.message||'Hull chưa có tín hiệu'};
 const current=c.find(z=>z.t===t),reference=current?.o??k.c;const plan=Q.plan(signal,reference,o);if(!plan)return {kind:'WAIT',reason:'Entry/SL/TP không hợp lệ'};
 return {kind:'ENTRY',plan,signalTime:k.ct};
}
function kTime(w){return w.at(-1).ct;}
const api={decision};if(typeof module==='object')module.exports=api;else root.Demo490=api;})(globalThis);
