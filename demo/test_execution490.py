import unittest,tempfile,time,json
from pathlib import Path
from unittest.mock import patch
from decimal import Decimal
from execution490 import Pilot,API,round_step,BASE,FRAMES

def saved():return {'id':'strategy1','version':'4.8.7','label':'S0 P4','config':{'mk':'futures','sym':'BTCUSDT','tf':'4h','side':'both','setup':'hull','capital':100,'riskPct':1,'leverage':1},'opt':{'hull464':True,'riskState480':True,'ms':FRAMES['4h']}}
class Exchange:
    def __init__(self):self.calls=[];self.pos=[];self.algo=[];self.wallet='1000';self.fail_sl=False;self.unknown=False
    def call(self,m,p,x=None):
        x=x or {};self.calls.append((m,p,x))
        if p.endswith('/account'):return {'positions':self.pos,'totalWalletBalance':self.wallet,'availableBalance':'1000'}
        if p.endswith('openOrders'):return []
        if p.endswith('openAlgoOrders'):return self.algo.copy()
        if p.endswith('/dual'):return {'dualSidePosition':False}
        if p.endswith('/price'):return {'price':'100'}
        if p.endswith('exchangeInfo'):return {'symbols':[{'symbol':'BTCUSDT','status':'TRADING','quoteAsset':'USDT','contractType':'PERPETUAL','filters':[{'filterType':'PRICE_FILTER','tickSize':'0.1'},{'filterType':'MARKET_LOT_SIZE','minQty':'0.01','maxQty':'100','stepSize':'0.01'},{'filterType':'MIN_NOTIONAL','notional':'5'}]}]}
        if p.endswith('leverage'):return {'leverage':1}
        if p.endswith('/test'):return {}
        if p.endswith('/order') and m=='POST':
            if self.unknown:raise TimeoutError('unknown result')
            if x.get('reduceOnly')=='true':self.pos=[]
            else:self.pos=[{'symbol':'BTCUSDT','positionAmt':str(Decimal(x['quantity'])*(1 if x['side']=='BUY' else -1))}]
            return {'status':'FILLED','executedQty':x['quantity'],'avgPrice':'100','orderId':1}
        if p.endswith('/algoOrder') and m=='POST':
            if self.fail_sl:raise RuntimeError('algo failure')
            a={'algoId':len(self.calls),'algoStatus':'NEW','symbol':x['symbol'],'side':x['side'],'orderType':x['type'],'closePosition':True,'triggerPrice':x['triggerPrice']};self.algo.append(a);return a
        if p.endswith('/algoOrder') and m=='DELETE':self.algo=[a for a in self.algo if str(a['algoId'])!=str(x['algoId'])];return {'code':200}
        if p.endswith('/userTrades'):return [{'id':1,'realizedPnl':'1','commission':'0.05'}]
        raise AssertionError((m,p,x))
class TestPilot(unittest.TestCase):
    def setUp(self):self.tmp=tempfile.TemporaryDirectory();self.x=Exchange();self.p=Pilot(self.x,Path(self.tmp.name)/'j.jsonl',True);self.t=FRAMES['4h']*100000-1;self.clock=patch('execution490.time.time',return_value=(self.t+1000)/1000);self.clock.start()
    def tearDown(self):self.clock.stop();self.tmp.cleanup()
    def start(self,mode='execute'):
        self.p.start(saved(),mode);self.p.session['started']=self.t-1000
    def plan(self,sg=1):return {'setup':'hull','side':'long' if sg==1 else 'short','sg':sg,'entry':100,'sl':98 if sg==1 else 102,'tp':104 if sg==1 else 96,'risk':2.2,'atr':4,'noTP':True,'regimeRisk':1}
    def test_preview_no_mutations(self):
        self.start('preview');self.p.enter(self.plan(),self.t);self.assertFalse(any(m!='GET' for m,_,_ in self.x.calls));self.assertIsNone(self.p.session['position'])
    def test_disabled(self):
        self.p.enabled=False
        with self.assertRaises(ValueError):self.p.start(saved(),'execute')
    def test_live_host_blocked(self):
        self.assertEqual(BASE,'https://demo-fapi.binance.com')
        with self.assertRaises(ValueError):API('k','s').call('GET','https://fapi.binance.com')
    def test_long_stop_and_close(self):
        self.start();self.p.enter(self.plan(),self.t);self.assertEqual(self.p.session['status'],'HOLDING');self.assertTrue(self.p.session['position']['slId']);self.assertEqual(self.x.algo[0]['orderType'],'STOP_MARKET');self.p.close();self.assertEqual(self.p.session['closed'],1);self.assertFalse(self.x.pos);self.assertFalse(self.x.algo);self.assertFalse(self.p.armed)
    def test_short_and_fixed_tp(self):
        self.start();plan=self.plan(-1);plan['noTP']=False;self.p.enter(plan,self.t);self.assertEqual(len(self.x.algo),2);self.assertTrue(all(a['side']=='BUY' for a in self.x.algo))
    def test_duplicate(self):
        self.start();self.p.enter(self.plan(),self.t)
        with self.assertRaises(ValueError):self.p.enter(self.plan(),self.t)
        self.assertEqual(sum(m=='POST' and p.endswith('/order') for m,p,_ in self.x.calls),1)
    def test_stop_failure_closes(self):
        self.start();self.x.fail_sl=True
        with self.assertRaises(RuntimeError):self.p.enter(self.plan(),self.t)
        self.assertFalse(self.p.armed);self.assertFalse(self.x.pos);self.assertTrue(any(x.get('reduceOnly')=='true' for _,_,x in self.x.calls))
    def test_uncertain_fill_no_retry(self):
        self.start();self.x.unknown=True
        with self.assertRaises(RuntimeError):self.p.enter(self.plan(),self.t)
        self.assertFalse(self.p.armed);self.assertEqual(sum(m=='POST' and p.endswith('/order') for m,p,_ in self.x.calls),1)
    def test_no_widen_and_replace_before_cancel(self):
        self.start();self.p.enter(self.plan(),self.t);bar=self.t+FRAMES['4h']
        with patch('execution490.time.time',return_value=(bar+1000)/1000):
            with self.assertRaises(ValueError):self.p.move(97,104,bar)
            self.p.move(99,105,bar)
        self.assertEqual(Decimal(self.p.session['position']['sl']),Decimal('99'));self.assertEqual(len(self.x.algo),1);self.assertEqual([m for m,p,_ in self.x.calls if p.endswith('/algoOrder')][-2:],['POST','DELETE'])
    def test_missing_protection_halts(self):
        self.start();self.p.enter(self.plan(),self.t);self.x.algo=[]
        with self.assertRaises(RuntimeError):self.p.dispatch('status',{})
        self.p.stop();self.assertEqual(self.p.session['status'],'RECONCILE_REQUIRED')
    def test_external_position_blocks(self):
        self.x.pos=[{'symbol':'ETHUSDT','positionAmt':'1'}]
        with self.assertRaises(RuntimeError):self.start()
    def test_stale_signal(self):
        self.start()
        with self.assertRaises(ValueError):self.p.enter(self.plan(),self.t-FRAMES['4h'])
    def test_rounding(self):self.assertEqual(round_step('0.019','0.01'),Decimal('0.01'))
    def test_journal_restart(self):
        self.start('preview');self.p.enter(self.plan(),self.t);r=Pilot(self.x,self.p.path,True);self.assertFalse(r.armed);self.assertIsNone(r.session);self.assertTrue(r.events)
if __name__=='__main__':unittest.main()
