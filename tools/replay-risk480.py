"""Replay an exported Hull CSV without obtaining or simulating new OHLCV.
Usage: python tools/replay-risk480.py path/to/backtest.csv 4
Second argument = timeframe hours (1 or 4; other positive numeric values possible).
"""
import csv, datetime, json, pathlib, subprocess, sys

def stamp(text):
    return int(datetime.datetime.fromisoformat(text.replace('Z', '+00:00')).timestamp()*1000)

def read(path, tf):
    rows=[]
    with open(path, newline='', encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            n=lambda k: float(r[k]); sg=1 if r['side']=='long' else -1
            risk=n('net_per_unit')/n('R') if abs(n('R'))>1e-9 else sg*(n('exit')-n('entry'))/n('gross_R') if abs(n('gross_R'))>1e-9 else n('cost_per_unit')/n('total_cost_R') if abs(n('total_cost_R'))>1e-9 else None
            if not risk or risk<=0: raise ValueError('Cannot reconstruct risk for row '+r['id'])
            rows.append(dict(i=stamp(r['signal_time_utc'])//tf,endIndex=stamp(r['exit_candle_utc'])//tf,entryTime=stamp(r['entry_time_utc']),group=r['side']+'/hull',configKey=r['config'],side=r['side'],setup=r['setup'],sg=sg,entry=n('entry'),fill=n('fill'),sl=n('sl'),tp=n('tp'),rr=n('rr_net'),risk=risk,R=n('R'),net=n('net_per_unit'),gross=sg*(n('exit')-n('entry')),feeCost=n('fee_R')*risk,slippageCost=n('slippage_R')*risk,fundingCost=n('funding_R')*risk,fold=int(r['fold'])))
    return rows

if __name__=='__main__':
    tf=int(float(sys.argv[2])*3600000)
    if tf<=0: raise ValueError('Timeframe must be positive')
    rows=read(sys.argv[1],tf)
    js="""const Q=require('./js/quality'),fs=require('fs');const {rows,tf}=JSON.parse(fs.readFileSync(0,'utf8'));for(const mode of ['legacy','none','new']){const a=rows.map(x=>({...x}));const v=Q.replay(a,{triple:true,hull464:true,riskState480:mode!=='legacy',layers:'3',profile:'balanced',ms:tf},mode==='none'),ac=Q.account(a);console.log(JSON.stringify({mode,n:v.n,R:v.total,pf:v.pf,equity:ac.equity,dd:ac.dd,last:a.filter(t=>t.qualified).at(-1)?.entryTime,state:v.riskState?.mode,shadow:v.riskState?.shadowCount}));}"""
    subprocess.run(['node','-e',js],input=json.dumps(dict(rows=rows,tf=tf)),text=True,cwd=pathlib.Path(__file__).resolve().parents[1],check=True)
