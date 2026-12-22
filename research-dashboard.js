/* V4.9.3 visual research. Presentation only; no trade decisions. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ResearchDashboard493=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const num=x=>typeof x==='number'&&(Number.isFinite(x)||x===Infinity)?x:null;
const fmt=(x,d=2)=>x===Infinity?'∞':Number.isFinite(x)?x.toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const gateLabels={active:'Đang áp dụng',conservative:'Thận trọng',balanced:'Cân bằng',aggressive:'Linh hoạt',none:'Không Gate'};
function accountRow(id,label,a){return {id,label,net:num(a.net),dd:num(a.dd),win:a.stats.n?num(a.stats.win):null,pf:a.stats.n?num(a.stats.pf):null,n:num(a.stats.n),long:num(a.long.n),short:num(a.short.n),curve:a.curve,unit:'USDT',ddUnit:'%'};}
function gateRow(id,v){return {id,label:gateLabels[id]||id,net:num(v.total),dd:num(v.drawdown),win:v.n?num(v.win):null,pf:v.n?num(v.pf):null,n:num(v.n),long:num(v.long),short:num(v.short),unit:'R',ddUnit:'R'};}
function rows(job,group,engine,verified){if(!verified||job?.state!=='ready'||!job.result)return [];const q=job.result;if(group==='gate')return [['active',q.active],...Object.entries(q.comparison||{})].filter(([,v])=>v).map(([k,v])=>gateRow(k,v));if(group==='current')return [accountRow('current','Danh mục đang áp dụng',engine.account(q.trades,job.opt?.replayAccount))];return Object.values(job.dashboard493?.[group]||{});}
function order(rows,key,asc){return [...rows].sort((a,b)=>{const x=a[key],y=b[key];if(x==null)return y==null?0:1;if(y==null)return -1;if(x===y)return 0;return (typeof x==='string'?x.localeCompare(y):x>y?1:-1)*(asc?1:-1);});}
function split(r){return r&&Number.isFinite(r.long)&&Number.isFinite(r.short)&&r.long>=0&&r.short>=0&&r.long+r.short===r.n&&r.n>0?{long:r.long/r.n,short:r.short/r.n}:null;}
return {num,fmt,accountRow,rows,order,split};
});
