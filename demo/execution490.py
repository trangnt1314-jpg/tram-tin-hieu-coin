"""Local USD-M demo pilot. No production URL, no arbitrary order API.
Browser supplies decisions from the frozen JS engine. Server owns execution,
limits, exchange reconciliation and append-only journal. Never auto-resumes.
"""
import json, time, hmac, hashlib, urllib.parse, urllib.request, urllib.error, threading, secrets, re, os
from decimal import Decimal, ROUND_DOWN, ROUND_UP
from pathlib import Path
BASE='https://demo-fapi.binance.com'
FRAMES={'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'4h':14400000,'1d':86400000}
ALLOW={('GET','/fapi/v1/time'),('GET','/fapi/v1/exchangeInfo'),('GET','/fapi/v2/ticker/price'),('GET','/fapi/v3/account'),('GET','/fapi/v1/positionSide/dual'),('GET','/fapi/v1/openOrders'),('GET','/fapi/v1/openAlgoOrders'),('GET','/fapi/v1/userTrades'),('GET','/fapi/v1/order'),('POST','/fapi/v1/order/test'),('POST','/fapi/v1/leverage'),('POST','/fapi/v1/order'),('POST','/fapi/v1/algoOrder'),('DELETE','/fapi/v1/algoOrder')}
PUBLIC={'/fapi/v1/time','/fapi/v1/exchangeInfo','/fapi/v2/ticker/price'}
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**kw): return None
class API:
    def __init__(self,key,secret): self.key=key;self.secret=secret;self.opener=urllib.request.build_opener(NoRedirect())
    def call(self,method,path,params=None):
        if (method,path) not in ALLOW: raise ValueError('Endpoint blocked')
        p=dict(params or {}); headers={'Accept':'application/json','User-Agent':'TramTinHieu-Demo/4.9.0','Content-Type':'application/x-www-form-urlencoded'}
        if path not in PUBLIC:
            p.update(timestamp=int(self.call('GET','/fapi/v1/time')['serverTime']),recvWindow=5000)
        q=urllib.parse.urlencode(p)
        if path not in PUBLIC:
            q+='&signature='+hmac.new(self.secret.encode(),q.encode(),hashlib.sha256).hexdigest();headers['X-MBX-APIKEY']=self.key
        req=urllib.request.Request(BASE+path+('?' + q if q and method!='POST' else ''),data=q.encode() if method=='POST' else None,headers=headers,method=method)
        try:
            with self.opener.open(req,timeout=12) as r: out=json.load(r)
        except urllib.error.HTTPError as e:
            code=None
            try: code=json.loads(e.read(8192)).get('code')
            except Exception: pass
            raise RuntimeError(f'Demo {method} {path}: HTTP {e.code}, code {code if type(code) is int else "unknown"}') from None
        if isinstance(out,dict) and type(out.get('code')) is int and out['code']<0: raise RuntimeError(f'Demo {path}: code {out["code"]}')
        return out

def d(x):
    a=Decimal(str(x))
    if not a.is_finite(): raise ValueError('Non-finite numeric value')
    return a

def fmt(x): return format(x,'f')
def round_step(x,step,up=False): return (d(x)/d(step)).to_integral_value(rounding=ROUND_UP if up else ROUND_DOWN)*d(step)
def fingerprint(s): return hashlib.sha256(json.dumps(s,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()[:20]
def strategy(s):
    if not isinstance(s,dict) or s.get('version')!='4.8.7' or not isinstance(s.get('id'),str): raise ValueError('Import saved V4.8.7 strategy')
    c=s['config'];o=s['opt'];sym=c['sym'];tf=c['tf']
    if c['mk']!='futures' or not re.fullmatch('[A-Z0-9]{2,24}USDT',sym) or tf not in FRAMES or c['side'] not in ('long','short','both') or c['setup']!='hull' or not o.get('hull464') or o.get('auto') or not o.get('riskState480'): raise ValueError('Only frozen Hull Futures + Risk State')
    if not (0<d(c['capital'])<=10000 and 0<d(c['riskPct'])<=1 and d(c['leverage'])==1 and o['ms']==FRAMES[tf]): raise ValueError('Pilot requires 1x, risk <=1%, capital <=10000 USDT')
    return c,o

class Pilot:
    def __init__(self,api,path,enabled=False):
        self.api=api;self.path=Path(path);self.enabled=enabled;self.lock=threading.RLock();self.session=None;self.armed=False;self.token=secrets.token_urlsafe(32);self.events=[]
        # Journal only; on restart do not adopt or resume any position automatically.
        if self.path.exists():
            for line in self.path.read_text(encoding='utf-8').splitlines():
                try: self.events.append(json.loads(line))
                except ValueError: raise RuntimeError('Demo journal damaged; preserve file and inspect manually')
    def log(self,event,**kw):
        a={'time':int(time.time()*1000),'event':event,'session':self.session and self.session['id'],**kw};self.path.parent.mkdir(parents=True,exist_ok=True)
        with self.path.open('a',encoding='utf-8') as f: f.write(json.dumps(a,ensure_ascii=False,allow_nan=False)+'\n');f.flush();os.fsync(f.fileno())
        self.events.append(a)
    def call(self,m,p,params=None): return self.api.call(m,p,params)
    def account(self):
        a=self.call('GET','/fapi/v3/account');
        if not isinstance(a.get('positions'),list) or 'totalWalletBalance' not in a or 'availableBalance' not in a: raise RuntimeError('Account response invalid')
        return a
    def positions(self,a): return [p for p in a['positions'] if d(p['positionAmt'])!=0]
    def orders(self,sym):
        a=self.call('GET','/fapi/v1/openOrders',{'symbol':sym}); b=self.call('GET','/fapi/v1/openAlgoOrders',{'symbol':sym})
        if not isinstance(a,list) or not isinstance(b,list): raise RuntimeError('Order list invalid')
        return a,b
    def price(self,sym): return d(self.call('GET','/fapi/v2/ticker/price',{'symbol':sym})['price'])
    def rules(self,sym):
        xs=self.call('GET','/fapi/v1/exchangeInfo')['symbols'];x=next((x for x in xs if x['symbol']==sym),None)
        if not x or x['status']!='TRADING' or x.get('quoteAsset')!='USDT' or x.get('contractType')!='PERPETUAL': raise ValueError('Unsupported symbol')
        fs={f['filterType']:f for f in x['filters']};return {'tick':fs['PRICE_FILTER']['tickSize'],'step':fs['MARKET_LOT_SIZE']['stepSize'],'min':fs['MARKET_LOT_SIZE']['minQty'],'max':fs['MARKET_LOT_SIZE']['maxQty'],'notional':fs['MIN_NOTIONAL']['notional']}
    def status(self):
        return {'enabled':self.enabled,'armed':self.armed,'session':self.session,'events':self.events[-100:],'token':self.token,'environment':'BINANCE_DEMO_ONLY'}
    def start(self,s,mode):
        c,o=strategy(s);sym=c['sym']
        if self.armed or self.session and self.session.get('position'): raise RuntimeError('Stop/reconcile current session first')
        if mode not in ('preview','execute') or mode=='execute' and not self.enabled: raise ValueError('Execution not enabled at terminal startup')
        a=self.account(); normal=self.call('GET','/fapi/v1/openOrders');algo=self.call('GET','/fapi/v1/openAlgoOrders')
        if not isinstance(normal,list) or not isinstance(algo,list):raise RuntimeError('Order list invalid')
        if self.positions(a) or normal or algo: raise RuntimeError('Pilot requires a flat dedicated Demo account and no open orders for symbol')
        if d(a['availableBalance'])<d(c['capital']): raise ValueError('Insufficient Demo balance')
        if self.call('GET','/fapi/v1/positionSide/dual')['dualSidePosition'] is not False: raise ValueError('One-way position mode required')
        rules=self.rules(sym);sid=secrets.token_hex(8);now=int(time.time()*1000)
        self.session={'id':sid,'strategy':s,'hash':fingerprint(s),'mode':mode,'started':now,'cursor':0,'walletStart':str(a['totalWalletBalance']),'walletPeak':str(a['totalWalletBalance']),'rules':rules,'position':None,'status':'WATCH','closed':0,'net':0,'dd':0}
        self.log('START',strategy=s,mode=mode,hash=self.session['hash']);self.armed=True;return self.status()
    def stop(self):
        self.armed=False
        if self.session:
            if self.session['status'] not in ('RECONCILE_REQUIRED','RISK_PAUSED'):self.session['status']='STOPPED'
            self.log('STOP_NEW_ENTRIES',position_open=bool(self.session['position']))
        return self.status()
    def fail(self,reason):
        self.armed=False
        if self.session:self.session['status']='RECONCILE_REQUIRED'
        self.log('HALT',reason=str(reason)[:200]);raise RuntimeError(str(reason)[:200])
    def risk(self,a):
        s=self.session;c=s['strategy']['config'];base=d(c['capital']);wallet=d(a['totalWalletBalance']);net=wallet-d(s['walletStart']);eq=base+net;peak=max(d(s['walletPeak']),wallet);s['walletPeak']=fmt(peak);dd=(peak-wallet)/(base+peak-d(s['walletStart']))*100;s['net']=float(net);s['dd']=float(dd)
        if eq<=0 or dd>=12:
            self.armed=False
            if s['status'] not in ('RISK_PAUSED','RECONCILE_REQUIRED'):s['status']='RISK_PAUSED';self.log('RISK_PAUSED',dd=float(dd))
            return Decimal(0)
        return min(eq,base,d(a['availableBalance']))*(Decimal('.5') if dd>=6 else 1)*d(c['riskPct'])/100
    def market_order(self,sym,side,qty,cid,reduce=False,test=False):
        p={'symbol':sym,'side':side,'type':'MARKET','quantity':fmt(qty),'newClientOrderId':cid,'newOrderRespType':'RESULT'}
        if reduce:p['reduceOnly']='true'
        return self.call('POST','/fapi/v1/order/test' if test else '/fapi/v1/order',p)
    def protect(self,p,kind,trigger,cid):
        sym=self.session['strategy']['config']['sym'];r=self.call('POST','/fapi/v1/algoOrder',{'algoType':'CONDITIONAL','symbol':sym,'side':'SELL' if p['sg']==1 else 'BUY','type':kind,'triggerPrice':fmt(trigger),'closePosition':'true','workingType':'CONTRACT_PRICE','clientAlgoId':cid})
        if not r.get('algoId'): raise RuntimeError('Protection acknowledgement missing')
        return str(r['algoId'])
    def cancel(self,aid): return self.call('DELETE','/fapi/v1/algoOrder',{'algoId':aid})
    def active_protection(self,p,algo):
        def ok(field,kind):
            aid=p.get(field+'Id')
            return bool(aid) and any(str(a.get('algoId'))==str(aid) and a.get('algoStatus')=='NEW' and a.get('symbol')==self.session['strategy']['config']['sym'] and a.get('side')==('SELL' if p['sg']==1 else 'BUY') and a.get('orderType')==kind and a.get('closePosition') in (True,'true') and d(a.get('triggerPrice'))==d(p[field]) for a in algo)
        return ok('sl','STOP_MARKET') and (not p.get('tpId') or ok('tp','TAKE_PROFIT_MARKET'))
    def reconcile(self):
        s=self.session;c=s['strategy']['config'];sym=c['sym'];a=self.account();pos=self.positions(a);normal,algo=self.orders(sym);p=s['position']
        if not p:
            if pos or normal or algo:self.fail('Unexpected positions/orders: inspect Demo account')
        elif s['mode']=='execute':
            if not pos:
                for v in algo:
                    if str(v.get('algoId')) in {str(p.get('slId')),str(p.get('tpId'))}:self.cancel(v['algoId'])
                    else:self.fail('Unexpected conditional order after close')
                fills=self.call('GET','/fapi/v1/userTrades',{'symbol':sym,'startTime':p['opened'],'limit':1000})
                # Only the single dedicated account/symbol window; wallet delta includes funding if posted.
                if not isinstance(fills,list) or not fills:self.fail('Closed position but fill history not confirmed')
                rp=sum((d(t.get('realizedPnl',0)) for t in fills),Decimal(0));fees=sum((d(t.get('commission',0)) for t in fills if t.get('commissionAsset')=='USDT'),Decimal(0));self.log('CLOSED_EXCHANGE',fills=fills,entry=p['plan'],qty=p['qty'],wallet=a['totalWalletBalance'],realizedPnl=fmt(rp),commissionUSDT=fmt(fees),funding='not attributed');s['position']=None;s['closed']+=1;s['status']='WATCH' if self.armed else 'STOPPED'
            elif len(pos)!=1 or pos[0]['symbol']!=sym or d(pos[0]['positionAmt'])!=d(p['qty'])*p['sg'] or normal or not self.active_protection(p,algo) or len(algo)!=(2 if p.get('tpId') else 1): self.fail('Position or protection mismatch: inspect Binance immediately')
        self.risk(a);return a
    def enter(self,plan,signal_time):
        s=self.session;c=s['strategy']['config'];sym=c['sym'];sg=plan.get('sg');now=int(time.time()*1000)
        if not self.armed or s['position'] or sg not in (-1,1) or c['side']!='both' and c['side']!=('long' if sg==1 else 'short'): raise ValueError('Entry not eligible')
        if plan.get('setup')!='hull' or plan.get('side')!=('long' if sg==1 else 'short') or not isinstance(plan.get('noTP'),bool):raise ValueError('Invalid Hull plan')
        if not isinstance(signal_time,int) or (signal_time+1)%FRAMES[c['tf']]!=0 or signal_time<=s['started'] or not 0<=now-signal_time<=120000 or signal_time<=s['cursor']: raise ValueError('Stale/duplicate signal')
        a=self.reconcile();risk=self.risk(a)
        if not risk:return self.status()
        r=s['rules'];price=self.price(sym);ref=d(plan['entry']);sl=round_step(plan['sl'],r['tick'],up=sg<0);tp=round_step(plan['tp'],r['tick'],up=sg>0);atr=d(plan['atr']);
        if not (atr>0 and abs(price-ref)<=atr/4 and sg*(price-sl)>0 and sg*(tp-price)>0):raise ValueError('Demo price diverges or invalid SL/TP')
        # Round quantity down and include conservative model cost; do not increase to minimum notional.
        unit=max(d(plan['risk']),abs(price-sl)+price*Decimal('.002'));reg=d(plan.get('regimeRisk',1));
        if not 0<reg<=1:raise ValueError('Invalid regime risk')
        qty=round_step(min(risk*reg/unit,d(c['capital'])/price,d(a['availableBalance'])*Decimal('.98')/price,d(r['max'])),r['step'])
        s['cursor']=signal_time
        if qty<d(r['min']) or qty*price<d(r['notional']):self.log('SKIP_MIN_NOTIONAL',qty=fmt(qty));return self.status()
        cid='tth'+s['id']+str(signal_time)[-9:];p={'sg':sg,'qty':fmt(qty),'plan':plan,'sl':fmt(sl),'tp':fmt(tp),'opened':now,'signalTime':signal_time,'slId':None,'tpId':None};s['status']='ORDER_PENDING'
        self.log('ENTRY_INTENT',clientId=cid,plan=plan,qty=fmt(qty),signalTime=signal_time)
        if s['mode']=='preview':self.log('PREVIEW_SIGNAL',qty=fmt(qty),plan=plan);s['status']='WATCH';return self.status()
        try:
            self.call('POST','/fapi/v1/leverage',{'symbol':sym,'leverage':1});self.market_order(sym,'BUY' if sg==1 else 'SELL',qty,cid+'t',test=True)
            result=self.market_order(sym,'BUY' if sg==1 else 'SELL',qty,cid)
            if result.get('status')!='FILLED' or d(result.get('executedQty',0))!=qty or d(result.get('avgPrice',0))<=0: self.fail('Market fill uncertain; verify account manually')
            p['fill']=result['avgPrice'];p['initialSL']=p['sl'];p['orderId']=str(result['orderId']);s['position']=p;self.log('FILLED',order=result)
            # Attach protection before any further strategy action. Failure => reduce-only emergency attempt.
            try:
                p['slId']=self.protect(p,'STOP_MARKET',sl,cid+'s')
                if not plan.get('noTP'):p['tpId']=self.protect(p,'TAKE_PROFIT_MARKET',tp,cid+'p')
                _,algo=self.orders(sym)
                if not self.active_protection(p,algo):raise RuntimeError('SL/TP not confirmed open')
                self.log('PROTECTED',slId=p['slId'],tpId=p['tpId'],sl=p['sl'],tp=p['tp']);s['status']='HOLDING'
                actual=d(p['fill'])
                if sg*(actual-sl)<=0 or abs(actual-ref)>atr/4 or qty*(abs(actual-sl)+actual*Decimal('.002'))>risk*reg*Decimal('1.05'):
                    self.close('FILL_RISK_LIMIT');self.fail('Actual fill outside risk tolerance; position closed if confirmed')
            except Exception as e:
                self.log('PROTECTION_FAILED',reason=type(e).__name__)
                try:self.close('PROTECTION_FAILED')
                except Exception:self.log('EMERGENCY_CLOSE_UNCONFIRMED')
                self.fail('Protection failed; check Demo position and orders now')
        except Exception as e:
            self.fail('Execution stopped: '+str(e))
        return self.status()
    def close(self,reason='MANUAL_STOP'):
        s=self.session;p=s and s['position'];was_armed=self.armed;self.armed=False
        if not p:return self.status()
        sym=s['strategy']['config']['sym'];a=self.account();pos=self.positions(a)
        if len(pos)!=1 or pos[0]['symbol']!=sym or d(pos[0]['positionAmt'])!=d(p['qty'])*p['sg']:self.fail('Position mismatch; use Binance directly')
        cid='tth'+secrets.token_hex(12);self.log('CLOSE_INTENT',reason=reason,clientId=cid)
        out=self.market_order(sym,'SELL' if p['sg']==1 else 'BUY',d(p['qty']),cid,reduce=True)
        self.log('CLOSE_ACK',order=out);self.reconcile();
        if s['position']:self.fail('Close not confirmed; inspect Binance')
        if reason=='STRATEGY_EXIT' and was_armed and s['status']!='RISK_PAUSED':self.armed=True;s['status']='WATCH'
        else:s['status']='STOPPED'
        return self.status()
    def move(self,sl,tp,bar,extensions=0,closePeak=0):
        s=self.session;p=s['position'];sym=s['strategy']['config']['sym']
        if not p or s['mode']!='execute' or s['status']=='RECONCILE_REQUIRED':raise ValueError('No confirmed execution position')
        self.reconcile();p=s['position']
        if not p:return self.status()
        if not isinstance(bar,int) or (bar+1)%FRAMES[s['strategy']['config']['tf']]!=0 or bar<=p.get('managed',p['signalTime']) or bar>=int(time.time()*1000):raise ValueError('Stale management bar')
        sg=p['sg'];r=s['rules'];sl=round_step(sl,r['tick'],up=sg<0);tp=round_step(tp,r['tick'],up=sg>0);price=self.price(sym)
        if sg*(sl-d(p['sl']))<0 or sg*(tp-d(p['tp']))<0:raise ValueError('Cannot loosen SL or reduce TP')
        try:
            for field,typ,v in [('sl','STOP_MARKET',sl),('tp','TAKE_PROFIT_MARKET',tp)]:
                if v==d(p[field]):continue
                if field=='tp' and not p.get('tpId'):p['tp']=fmt(v);continue
                if (field=='sl' and sg*(price-v)<=0) or (field=='tp' and sg*(v-price)<=0):raise RuntimeError('Trigger already crossed; inspect or close position')
                old=p[field+'Id'];new=self.protect(p,typ,v,'tth'+secrets.token_hex(12));_,algo=self.orders(sym)
                trial={**p,field+'Id':new,field:fmt(v)}
                if not self.active_protection(trial,algo):raise RuntimeError('Replacement not confirmed')
                self.log('REPLACEMENT_CONFIRMED',oldId=old,newId=new,field=field);self.cancel(old);p[field+'Id']=new;p[field]=fmt(v);self.log('MOVE_'+field.upper(),price=fmt(v),algoId=new,bar=bar)
            p['managed']=bar;p['extensions']=max(p.get('extensions',0),int(extensions));p['closePeak']=max(p.get('closePeak',0),float(closePeak))
        except Exception as e:self.fail('Protection update uncertain: '+str(e))
        return self.status()
    def dispatch(self,action,payload):
        with self.lock:
            if action=='start':return self.start(payload['strategy'],payload['mode'])
            if action=='stop':return self.stop()
            if action=='close':return self.close()
            if action=='status':
                if self.session and self.session.get('position') and self.session['status']!='RECONCILE_REQUIRED':self.reconcile()
                return self.status()
            if action=='journal':return {'events':self.events}
            if not self.session or payload.get('hash')!=self.session['hash']:raise ValueError('Frozen strategy mismatch')
            if action=='entry':return self.enter(payload['plan'],payload['signalTime'])
            if action in ('move','exit'):
                p=self.session.get('position')
                if not p or str(payload.get('orderId'))!=p.get('orderId'):raise ValueError('Position ID changed; refresh state')
                if action=='move':return self.move(payload['sl'],payload['tp'],payload['bar'],payload.get('extensions',0),payload.get('closePeak',0))
                return self.close('STRATEGY_EXIT')
            if action=='audit':
                bar=payload.get('bar')
                if type(bar) is int and bar>self.session.get('auditBar',0):
                    self.session['auditBar']=bar;self.log('DECISION',bar=bar,reason=str(payload.get('reason','WAIT'))[:160])
                return self.status()
            raise ValueError('Unknown action')
