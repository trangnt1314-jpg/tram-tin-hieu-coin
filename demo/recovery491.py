"""Persist a checkpoint after completed requests; restart is always disarmed.
Never re-submit an uncertain order. Read-only reconciliation before explicit resume.
"""
import hashlib,json,time
from pathlib import Path
from execution490 import Pilot,d,FRAMES,strategy,fingerprint
from windows_vault import atomic_write

class RecoverablePilot(Pilot):
    def __init__(self,api,path,enabled=False,account_tag='',checkpoint=None):
        super().__init__(api,path,enabled)
        self.checkpoint=Path(checkpoint) if checkpoint else self.path.with_suffix('.state.json')
        self.account_tag=account_tag;self.recovery='NEW';self.recovery_detail='No saved session'
        self.loaded=False
        if self.checkpoint.exists():
            try:
                obj=json.loads(self.checkpoint.read_text(encoding='utf-8'))
                if obj.get('schema')!=1 or obj.get('account')!=account_tag:raise ValueError('Saved session belongs to another API key or schema')
                self.session=obj.get('session')
                if self.session:
                    strategy(self.session['strategy'])
                    if fingerprint(self.session['strategy'])!=self.session['hash']:raise ValueError('Strategy hash mismatch')
                if obj.get('journalCount')!=len(self.events) or obj.get('journalTail')!=self.tail():raise ValueError('Journal and checkpoint differ; possible interrupted order')
                if self.session:
                    self.loaded=True
                    if self.session.get('status') in ('RECONCILE_REQUIRED','ORDER_PENDING'):raise ValueError('Previous execution was uncertain')
                    self.recovery='PENDING';self.recovery_detail='Saved session; reconcile before resuming'
            except Exception as e:
                self.recovery='BLOCKED';self.recovery_detail=str(e)[:180]
                self.session=None # never expose unvalidated state to trading logic
        elif self.events:
            self.recovery='LEGACY';self.recovery_detail='Old journal retained; start only after confirming flat account'
        self.armed=False
    def tail(self):
        return hashlib.sha256(json.dumps(self.events[-1] if self.events else None,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
    def save(self):
        if self.recovery=='BLOCKED':return # retain original checkpoint/evidence
        atomic_write(self.checkpoint,json.dumps({'schema':1,'account':self.account_tag,'journalCount':len(self.events),'journalTail':self.tail(),'session':self.session},ensure_ascii=False,allow_nan=False).encode())
    def status(self):
        z=super().status();z.update(recovery=self.recovery,recoveryDetail=self.recovery_detail);return z
    def inspect(self):
        """No POST/DELETE. Check all positions and all account orders."""
        a=self.account();pos=self.positions(a);normal=self.call('GET','/fapi/v1/openOrders');algo=self.call('GET','/fapi/v1/openAlgoOrders')
        if not isinstance(normal,list) or not isinstance(algo,list):raise RuntimeError('Invalid exchange order list')
        p=self.session and self.session.get('position')
        if not p:
            if pos or normal or algo:raise RuntimeError('Account not flat; inspect Binance before starting')
            return 'FLAT'
        sym=self.session['strategy']['config']['sym']
        if len(pos)!=1 or pos[0]['symbol']!=sym or d(pos[0]['positionAmt'])!=d(p['qty'])*p['sg'] or d(pos[0].get('entryPrice',0))!=d(p['fill']):raise RuntimeError('Saved fill/position does not match exchange; inspect Binance')
        if normal or len(algo)!=(2 if p.get('tpId') else 1) or not self.active_protection(p,algo):raise RuntimeError('Protection/order mismatch; inspect Binance')
        return 'PROTECTED'
    def check_recovery(self):
        if self.recovery in ('BLOCKED','MANUAL','NEW','LEGACY','ACTIVE'):return self.status()
        try:
            result=self.inspect();self.recovery='READY_FLAT' if result=='FLAT' else 'READY_POSITION';self.recovery_detail='Saved session verified; explicit Resume required' if result=='FLAT' else 'Position and protection verified; resume only without missed candles, or close manually'
        except Exception as e:
            self.recovery='PENDING';self.recovery_detail=str(e)[:180]
        return self.status()
    def resume(self):
        if self.recovery=='ACTIVE' and not self.armed and self.session and self.session.get('status')=='STOPPED':
            self.recovery='PENDING';self.recovery_detail='Stopped session; reconcile before resuming'
        if not self.session or self.recovery not in ('PENDING','READY_FLAT','READY_POSITION'):raise ValueError('No recoverable paused session')
        self.check_recovery()
        if self.recovery not in ('READY_FLAT','READY_POSITION'):raise RuntimeError('Recovery not verified; check exchange')
        s=self.session
        if s['mode']=='execute' and not self.enabled:raise ValueError('Launch execution mode explicitly to resume')
        if s.get('status') in ('RECONCILE_REQUIRED','ORDER_PENDING','RISK_PAUSED') or s.get('dd',0)>=12:raise ValueError('Previous safety stop; do not resume')
        now=int(time.time()*1000);p=s.get('position')
        if p:
            latest=now//FRAMES[s['strategy']['config']['tf']]*FRAMES[s['strategy']['config']['tf']]-1
            if latest-p.get('managed',p['signalTime'])>FRAMES[s['strategy']['config']['tf']]:raise ValueError('Missed management candles. Keep exchange SL, close manually or use Binance. No automatic replay.')
        else:
            # Ignore signals formed while offline; original wallet and DD preserved.
            s['started']=now
        a=self.account()
        if not self.risk(a):raise ValueError('Risk limit reached')
        self.recovery='ACTIVE';self.recovery_detail='Explicitly resumed';s['status']='HOLDING' if p else 'WATCH';self.armed=True;self.log('RESUME',cursor=s['cursor']);return self.status()
    def dispatch(self,action,payload):
        with self.lock:
            try:
                if action=='status' and self.recovery not in ('NEW','LEGACY','ACTIVE'):return self.check_recovery()
                if action=='resume':return self.resume()
                if action=='archive':
                    if payload.get('confirm')!='ARCHIVE FLAT SESSION' or self.armed or self.recovery not in ('BLOCKED','PENDING','READY_FLAT','READY_POSITION'):raise ValueError('Archive requires explicit confirmation and paused recovery')
                    a=self.account();normal=self.call('GET','/fapi/v1/openOrders');algo=self.call('GET','/fapi/v1/openAlgoOrders')
                    if not isinstance(normal,list) or not isinstance(algo,list) or self.positions(a) or normal or algo:raise RuntimeError('Account must be flat with no orders; verify on Binance')
                    if self.checkpoint.exists():
                        archived=self.checkpoint.with_name(self.checkpoint.name+'.archive-'+str(time.time_ns()))
                        atomic_write(archived,self.checkpoint.read_bytes())
                    self.log('ARCHIVE_RECOVERY',reason='Explicit archive after flat account verification')
                    self.session=None;self.loaded=False;self.recovery='LEGACY';self.recovery_detail='Previous checkpoint archived; journal retained; new session requires explicit Start';return self.status()
                if self.recovery=='BLOCKED':
                    if action=='journal':return {'events':self.events}
                    raise ValueError('Checkpoint blocked; inspect Binance and preserve files')
                if action=='start':
                    if self.recovery=='READY_FLAT' and self.session and (self.session.get('status')=='RISK_PAUSED' or self.session.get('dd',0)>=12):raise ValueError('Prior session hit safety limit; do not restart it')
                    if self.recovery not in ('NEW','LEGACY','ACTIVE','READY_FLAT'):raise ValueError('Resolve recovered session first')
                    z=super().dispatch(action,payload);self.recovery='ACTIVE';self.recovery_detail='Session running';return self.status()
                if self.recovery in ('PENDING','READY_FLAT','READY_POSITION'):
                    if action=='journal':return {'events':self.events}
                    if action=='stop':return self.status() # already disarmed, preserve original state
                    if action=='close' and self.enabled and self.recovery=='READY_POSITION':
                        if self.inspect()!='PROTECTED':raise ValueError('Position not verified')
                        z=super().dispatch(action,payload);self.recovery='READY_FLAT';self.recovery_detail='Closed; explicit resume required';return self.status()
                    raise ValueError('Recovery paused; no automatic execution')
                return super().dispatch(action,payload)
            finally:
                # A failed durable write must disable further entries. Journal remains evidence.
                try:self.save()
                except Exception:
                    self.armed=False;self.recovery='BLOCKED';self.recovery_detail='Checkpoint write failed; inspect Binance';raise RuntimeError('Checkpoint write failed; new entries disabled') from None
