/* Display-only causal indicators. No entry or backtest dependencies. */
(function(root){'use strict';
function bollinger(c,n=20,m=2){return c.map((_,i)=>{if(i<n-1)return null;const a=c.slice(i-n+1,i+1).map(x=>x.c);if(!a.every(Number.isFinite))return null;const middle=a.reduce((s,x)=>s+x,0)/n,sd=Math.sqrt(a.reduce((s,x)=>s+(x-middle)**2,0)/n);return {middle,upper:middle+m*sd,lower:middle-m*sd};});}
function stochRSI(c,r=14,n=14,k=3,d=3){const rs=Array(c.length).fill(null),raw=rs.slice(),ks=rs.slice(),ds=rs.slice();let gain=0,loss=0;for(let i=1;i<c.length;i++){const z=c[i].c-c[i-1].c,g=Math.max(0,z),l=Math.max(0,-z);if(i<=r){gain+=g/r;loss+=l/r;}else{gain=(gain*(r-1)+g)/r;loss=(loss*(r-1)+l)/r;}if(i>=r)rs[i]=loss===0?(gain===0?50:100):100-100/(1+gain/loss);}
const sma=(a,i,len)=>{const q=a.slice(Math.max(0,i-len+1),i+1);return q.length===len&&q.every(Number.isFinite)?q.reduce((s,v)=>s+v,0)/len:null;};for(let i=0;i<c.length;i++){const a=rs.slice(Math.max(0,i-n+1),i+1);if(a.length===n&&a.every(Number.isFinite)){const lo=Math.min(...a),hi=Math.max(...a);raw[i]=hi===lo?50:100*(rs[i]-lo)/(hi-lo);}ks[i]=sma(raw,i,k);ds[i]=sma(ks,i,d);}return c.map((_,i)=>({k:ks[i],d:ds[i]}));}
const api={bollinger,stochRSI};if(typeof module==='object')module.exports=api;else root.ChartIndicators=api;
})(globalThis);
