import tempfile,unittest,json,time
from pathlib import Path
from unittest.mock import patch
from test_execution490 import Exchange,saved
from execution490 import FRAMES
from recovery491 import RecoverablePilot
from windows_vault import Vault,crypt

class TestVault(unittest.TestCase):
    def test_roundtrip_mock_dpapi(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/'vault';v=Vault(p)
            def fake(x,decrypt=False):return bytes(i^0x9a for i in x)
            with patch('windows_vault.crypt',side_effect=fake):
                self.assertIsNone(v.load());v.save('ABC123','DEF456');self.assertNotIn(b'ABC123',p.read_bytes());self.assertNotIn(b'DEF456',p.read_bytes());self.assertEqual(v.load(),('ABC123','DEF456'));v.forget();self.assertIsNone(v.load())
    def test_reject_invalid_credentials(self):
        with tempfile.TemporaryDirectory() as tmp:
            v=Vault(Path(tmp)/'vault')
            for k,s in [('','secret'),('same','same'),('bad key','secret')]:
                with self.assertRaises(ValueError):v.save(k,s)
            self.assertFalse(v.path.exists())
    def test_dpapi_fail_no_plaintext(self):
        with tempfile.TemporaryDirectory() as tmp:
            v=Vault(Path(tmp)/'vault')
            with patch('windows_vault.crypt',side_effect=OSError):
                with self.assertRaises(OSError):v.save('key','secret')
            self.assertFalse(v.path.exists())
    def test_bad_vault_schema(self):
        with tempfile.TemporaryDirectory() as tmp:
            v=Vault(Path(tmp)/'vault');v.path.write_bytes(b'{"version":2}')
            with patch('windows_vault.crypt',side_effect=lambda x,decrypt=False:x):
                with self.assertRaises(ValueError):v.load()

class TestRecovery(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.path=Path(self.tmp.name)/'journal.jsonl';self.x=Exchange();self.t=FRAMES['4h']*100000-1
        self.clock=patch('time.time',return_value=(self.t+1000)/1000);self.clock.start();self.p=self.restart()
    def tearDown(self):self.clock.stop();self.tmp.cleanup()
    def restart(self,enabled=True,tag='key1'):return RecoverablePilot(self.x,self.path,enabled,account_tag=tag)
    def start(self,mode='preview'):
        self.p.dispatch('start',{'strategy':saved(),'mode':mode});self.p.session['started']=self.t-1000
    def plan(self):return {'setup':'hull','side':'long','sg':1,'entry':100,'sl':98,'tp':104,'risk':2.2,'atr':4,'noTP':True,'regimeRisk':1}
    def enter(self):self.p.dispatch('entry',{'hash':self.p.session['hash'],'plan':self.plan(),'signalTime':self.t});self.x.pos[0]['entryPrice']='100'
    def assert_no_mutations(self):self.assertFalse(any(m!='GET' for m,p,x in self.x.calls))
    def test_flat_resume_preserves_identity_and_cursor(self):
        self.start();self.p.dispatch('entry',{'hash':self.p.session['hash'],'plan':self.plan(),'signalTime':self.t})
        old=self.p.session['id'];r=self.restart();self.assertFalse(r.armed);self.assertEqual(r.session['id'],old);self.assertEqual(r.session['cursor'],self.t)
        self.assertEqual(r.dispatch('status',{})['recovery'],'READY_FLAT');self.assertFalse(r.armed)
        r.dispatch('resume',{});self.assertTrue(r.armed);self.assertEqual(r.session['id'],old);self.assertEqual(r.session['cursor'],self.t);self.assertGreater(r.session['started'],self.t);self.assert_no_mutations()
        with self.assertRaises(ValueError):r.dispatch('entry',{'hash':r.session['hash'],'plan':self.plan(),'signalTime':self.t})
    def test_protected_position_resume_requires_explicit_action(self):
        self.start('execute');self.enter();self.x.calls=[];r=self.restart();z=r.dispatch('status',{});self.assertEqual(z['recovery'],'READY_POSITION');self.assertFalse(r.armed);self.assert_no_mutations()
        with self.assertRaises(ValueError):r.dispatch('move',{'hash':r.session['hash']})
        r.dispatch('resume',{});self.assertTrue(r.armed);self.assert_no_mutations()
    def test_readonly_does_not_resume_execute(self):
        self.start('execute');self.enter();r=self.restart(False);r.dispatch('status',{})
        with self.assertRaises(ValueError):r.dispatch('resume',{})
        with self.assertRaises(ValueError):r.dispatch('close',{})
        self.assertFalse(r.armed)
    def test_missing_protection_blocks_resume(self):
        self.start('execute');self.enter();self.x.algo=[];self.x.calls=[];r=self.restart();self.assertEqual(r.dispatch('status',{})['recovery'],'PENDING')
        with self.assertRaises(RuntimeError):r.dispatch('resume',{})
        self.assertFalse(r.armed);self.assert_no_mutations()
    def test_missed_candles_block_resume(self):
        self.start('execute');self.enter();r=self.restart();self.x.calls=[]
        with patch('time.time',return_value=(self.t+3*FRAMES['4h']+1000)/1000):
            with self.assertRaises(ValueError):r.dispatch('resume',{})
        self.assertFalse(r.armed);self.assert_no_mutations()
    def test_journal_mismatch_fail_closed(self):
        self.start();self.p.log('ENTRY_INTENT',clientId='interrupted');r=self.restart();self.assertEqual(r.recovery,'BLOCKED');self.assertFalse(r.armed)
        with self.assertRaises(ValueError):r.dispatch('start',{'strategy':saved(),'mode':'execute'})
        self.assertTrue(r.events);self.assert_no_mutations()
    def test_different_key_blocks(self):
        self.start();r=self.restart(tag='key2');self.assertEqual(r.recovery,'BLOCKED');self.assertFalse(r.armed);self.assert_no_mutations()
    def test_archive_retains_history_and_requires_flat(self):
        self.start();r=self.restart(tag='key2');self.x.pos=[{'symbol':'BTCUSDT','positionAmt':'1'}]
        with self.assertRaises(RuntimeError):r.dispatch('archive',{'confirm':'ARCHIVE FLAT SESSION'})
        self.x.pos=[];r.dispatch('archive',{'confirm':'ARCHIVE FLAT SESSION'});self.assertEqual(r.recovery,'LEGACY');self.assertFalse(r.armed);self.assertTrue(list(self.path.parent.glob('*.archive-*')));self.assertTrue(r.events);self.assert_no_mutations()
    def test_write_failure_blocks_entries(self):
        with patch('recovery491.atomic_write',side_effect=OSError):
            with self.assertRaises(RuntimeError):self.p.dispatch('start',{'strategy':saved(),'mode':'preview'})
        self.assertFalse(self.p.armed);self.assertEqual(self.p.recovery,'BLOCKED')
    def test_risk_stop_preserved(self):
        self.start();self.p.session['status']='RISK_PAUSED';self.p.session['dd']=12;self.p.save();r=self.restart();r.dispatch('status',{})
        with self.assertRaises(ValueError):r.dispatch('resume',{})
        self.assertFalse(r.armed)
    def test_stopped_session_resumes_without_reset(self):
        self.start();old=self.p.session['id'];self.p.dispatch('stop',{});self.p.dispatch('resume',{});self.assertTrue(self.p.armed);self.assertEqual(self.p.session['id'],old);self.assert_no_mutations()
    def test_legacy_journal_retained(self):
        self.p.log('OLD_EVENT');r=self.restart();self.assertEqual(r.recovery,'LEGACY');self.assertEqual(len(r.events),1);self.assertFalse(r.armed)
    def test_protected_position_closed_offline_not_adopted(self):
        self.start('execute');self.enter();self.x.pos=[];self.x.algo=[];self.x.calls=[];r=self.restart();self.assertEqual(r.dispatch('status',{})['recovery'],'PENDING');self.assertFalse(r.armed);self.assert_no_mutations()

if __name__=='__main__':unittest.main()
