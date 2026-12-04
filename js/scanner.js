/* Scanner filtering and live eligibility, shared by browser and tests. */
(function(root){'use strict';
const Q=typeof module==='object'?require('./quality'):root.QualityEngine;
function filterRows(rows,{side='all',setup='all',status='gate',minWin=0,minPF=0,minEV=-Infinity,minRR=0,maxDD=Infinity}={}){return rows.filter(r=>{if(side!=='all'&&r.side!==side||setup!=='all'&&r.setup!==setup)return false;if(status==='live'&&!r.live||status==='gate'&&!r.gate||status==='candidate'&&!r.side)return false;if((status==='gate'||status==='live')&&(!(r.st?.win>=minWin)||!(r.st?.pf>=minPF)||!(r.st?.expectancy>=minEV)||minRR>0&&!(r.plan?.rr+1e-9>=minRR)||maxDD<Infinity&&!(r.st?.drawdown<=maxDD)))return false;return true;}).sort((a,b)=>Number(!!b.live)-Number(!!a.live)||Number(!!b.gate)-Number(!!a.gate)||(b.st?.expectancy??-Infinity)-(a.st?.expectancy??-Infinity)||a.sym.localeCompare(b.sym));}
function livePlan(sig,st,opt,last,px,now){if(!st?.pass||!last||last.final===true||last.ct<now||last.t!==sig.asof+1||now<last.t||now-last.t>=Math.min(300000,opt.ms)||!(px>0)||Math.abs(px-last.o)>Q.cfg.maxGapATR*sig.atr)return null;return Q.plan(sig,px,{...opt,...st.config});}
const api={filterRows,livePlan};if(typeof module==='object')module.exports=api;else root.MarketScanner=api;
})(globalThis);
