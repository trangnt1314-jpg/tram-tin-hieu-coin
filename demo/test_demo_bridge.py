import unittest
import io, urllib.error
from unittest.mock import patch
import demo_bridge as b
class TestBridge(unittest.TestCase):
    def test_snapshot(self):
        with patch.object(b,'request_json',side_effect=[{'serverTime':123},{'totalWalletBalance':'100','availableBalance':'99','totalUnrealizedProfit':'1','positions':[{'symbol':'BTCUSDT','positionAmt':'0.001','positionSide':'BOTH','entryPrice':'50000','unrealizedProfit':'1'},{'symbol':'ETHUSDT','positionAmt':'0'}]}]) as f:
            r=b.snapshot('test','secret');self.assertEqual(r['wallet'],'100');self.assertEqual(len(r['positions']),1);self.assertEqual(f.call_args.args[0],'/fapi/v3/account');self.assertEqual(f.call_args.args[1]['timestamp'],123)
    def test_allowlist(self):
        with self.assertRaises(ValueError): b.request_json('/fapi/v1/order')
        self.assertEqual(b.BASE,'https://demo-fapi.binance.com')
    def test_error_code_no_secret_leak(self):
        err=urllib.error.HTTPError('https://example.invalid',400,'Bad Request',{},io.BytesIO(b'{"code":-1022,"msg":"secret-value"}'))
        with patch.object(b.OPENER,'open',side_effect=err):
            with self.assertRaises(b.DemoAPIError) as cm: b.request_json('/fapi/v3/account',{'timestamp':123},'key','secret')
        self.assertEqual(cm.exception.code,-1022); self.assertEqual(cm.exception.stage,'Futures account V3'); self.assertNotIn('secret-value',str(cm.exception))
    def test_non_json_error(self):
        err=urllib.error.HTTPError('https://example.invalid',400,'Bad Request',{},io.BytesIO(b'<html>error</html>'))
        with patch.object(b.OPENER,'open',side_effect=err):
            with self.assertRaises(b.DemoAPIError) as cm: b.request_json('/fapi/v1/time')
        self.assertIsNone(cm.exception.code); self.assertEqual(cm.exception.stage,'server time')
    def test_fallback_v2_fresh_time(self):
        with patch.object(b,'request_json',side_effect=[{'serverTime':123},b.DemoAPIError(400,None,'Futures account V3','HTML'),{'serverTime':456},{'totalWalletBalance':'100','availableBalance':'99','positions':[]}]) as f:
            r=b.snapshot('key','secret'); self.assertEqual(r['account_endpoint'],'v2'); self.assertEqual(f.call_args.args[0],'/fapi/v2/account'); self.assertEqual(f.call_args.args[1]['timestamp'],456)
    def test_auth_error_no_fallback(self):
        with patch.object(b,'request_json',side_effect=[{'serverTime':123},b.DemoAPIError(400,-1022,'Futures account V3')]) as f:
            with self.assertRaises(b.DemoAPIError): b.snapshot('key','secret')
            self.assertEqual(f.call_count,2)
    def test_both_fail(self):
        with patch.object(b,'request_json',side_effect=[{'serverTime':123},b.DemoAPIError(400,None,'Futures account V3','HTML'),{'serverTime':456},b.DemoAPIError(400,None,'Futures account V2','rỗng')]):
            with self.assertRaises(b.DemoAPIError) as cm: b.snapshot('key','secret')
            self.assertIn('V3 trước đó',str(cm.exception));self.assertIn('rỗng',str(cm.exception));self.assertIn('HTML',str(cm.exception))
    def test_string_error_code(self):
        err=urllib.error.HTTPError('https://example.invalid',400,'Bad Request',{},io.BytesIO(b'{"code":"-2015","msg":"private"}'))
        with patch.object(b.OPENER,'open',side_effect=err):
            with self.assertRaises(b.DemoAPIError) as cm: b.request_json('/fapi/v2/account',{'timestamp':123},'key','secret')
        self.assertEqual(cm.exception.code,-2015);self.assertNotIn('private',str(cm.exception))
    def test_clipboard_input(self):
        with patch.object(b.sys,'platform','win32'), patch('builtins.input'), patch.object(b.subprocess,'run',return_value=type('Result',(),{'stdout':b'abc123\r\n'})()):
            self.assertEqual(b.read_credential('API Key'),'abc123')
    def test_reject_duplicate_and_invalid(self):
        with patch.object(b.sys,'platform','linux'), patch.object(b.getpass,'getpass',side_effect=['bad key','same','newsecret']):
            self.assertEqual(b.read_credential('HMAC Secret Key',previous='same'),'newsecret')
    def test_preflight_retries_only_reads(self):
        with patch.object(b,'snapshot',side_effect=[OSError('network'),{'ok':True}]) as f,patch.object(b.time,'sleep'):
            self.assertEqual(b.preflight('key','secret'),{'ok':True});self.assertEqual(f.call_count,2)
    def test_saved_credentials_no_clipboard(self):
        with patch.object(b.sys,'platform','win32'),patch.object(b.sys,'argv',['demo_bridge.py']),patch.object(b.Vault,'load',return_value=('key','secret')),patch.object(b,'read_credential') as read,patch.object(b,'snapshot',side_effect=b.DemoAPIError(400,-2015,'Futures account V3')),patch.object(b,'ThreadingHTTPServer') as server:
            b.main();read.assert_not_called();server.assert_not_called()
    def test_preflight_failure_no_server(self):
        with patch.object(b,'read_credential',side_effect=['key','secret']), patch.object(b,'snapshot',side_effect=b.DemoAPIError(400,None,'Futures account V3')), patch.object(b,'ThreadingHTTPServer') as server:
            b.main(); server.assert_not_called()
if __name__=='__main__': unittest.main()
