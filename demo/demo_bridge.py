"""Local-only Binance USD-M Demo bridge. Execution is explicitly opt-in; no production host."""
import os, sys, json, time, hmac, hashlib, getpass, urllib.parse, urllib.request, urllib.error, subprocess
from execution490 import API
from recovery491 import RecoverablePilot
from windows_vault import Vault, app_dir
import webbrowser
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
BASE='https://demo-fapi.binance.com'
ROOT=Path(__file__).resolve().parent.parent
HOST='127.0.0.1'; PORT=8765
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
OPENER=urllib.request.build_opener(NoRedirect())
ERROR_HINTS={
    -1002:'Không được cấp quyền đọc tài khoản Demo.',
    -1021:'Timestamp ngoài cửa sổ cho phép; kiểm tra mạng và thời gian.',
    -1022:'Chữ ký không hợp lệ; kiểm tra API Secret HMAC đúng cặp với API Key.',
    -2014:'Định dạng API Key không hợp lệ.',
    -2015:'API Key, IP hoặc quyền truy cập không hợp lệ; kiểm tra key Futures Demo và IP whitelist.',
    -1020:'Endpoint không được hỗ trợ.',
    -1099:'Endpoint hoặc quyền truy cập không hợp lệ.',
    -1102:'Thiếu hoặc sai định dạng tham số.',
    -1003:'Vượt giới hạn API; không bấm liên tục.',
    -2010:'Yêu cầu bị từ chối.',
}
class DemoAPIError(Exception):
    def __init__(self,status,code,stage,kind="JSON",previous=None):
        self.status=status; self.code=code; self.stage=stage; self.kind=kind; self.previous=previous
        # Only expose numeric codes and local, fixed text; never echo upstream payload or credentials.
        hint=ERROR_HINTS.get(code,'Mã lỗi chưa được phân loại; gửi mã lỗi này để kiểm tra.')
        super().__init__(f'Demo API HTTP {status} · bước {stage} · Binance code {code if code is not None else "không có"} · phản hồi {kind} · {hint}' + (f" · V3 trước đó: HTTP {previous.status}, code {previous.code}, {previous.kind}" if previous else ""))

def request_json(path,params=None,key=None,secret=None):
    if path not in ('/fapi/v1/time','/fapi/v3/account','/fapi/v2/account'): raise ValueError('Endpoint not allowed')
    query=urllib.parse.urlencode(params or {})
    headers={'Accept':'application/json','User-Agent':'TramTinHieu-DemoBridge/4.9.1'}
    if key is not None:
        query+='&signature='+hmac.new(secret.encode(),query.encode(),hashlib.sha256).hexdigest()
        headers['X-MBX-APIKEY']=key
    req=urllib.request.Request(BASE+path+('?' + query if query else ''),headers=headers,method='GET')
    stage='server time' if path=='/fapi/v1/time' else ('Futures account V3' if path=='/fapi/v3/account' else 'Futures account V2')
    try:
        with OPENER.open(req,timeout=12) as r: data=json.load(r)
    except urllib.error.HTTPError as e:
        code=None; kind='không đọc được'
        try:
            raw=e.read(8192)
            kind='rỗng' if not raw.strip() else ('HTML' if raw.lstrip().startswith(b'<') else 'text/không JSON')
            try:
                obj=json.loads(raw)
                kind='JSON'
                if isinstance(obj,dict):
                    value=obj.get('code')
                    if type(value) is int: code=value
                    elif isinstance(value,str) and len(value)<=8 and value.lstrip('-').isdigit(): code=int(value)
            except (ValueError,UnicodeError): pass
        except OSError: pass
        finally: e.close()
        raise DemoAPIError(e.code,code,stage,kind) from None
    if isinstance(data,dict) and type(data.get('code')) is int and data['code']<0:
        raise DemoAPIError(200,data['code'],stage)
    return data
def snapshot(key,secret):
    def account(version):
        ts=int(request_json('/fapi/v1/time')['serverTime'])
        a=request_json('/fapi/'+version+'/account',{'timestamp':ts,'recvWindow':5000},key,secret)
        if not isinstance(a,dict) or 'totalWalletBalance' not in a or 'availableBalance' not in a or not isinstance(a.get('positions'),list):
            raise DemoAPIError(200,None,'Futures account '+version.upper(),'JSON sai cấu trúc')
        return ts,a
    version='v3'; previous=None
    try: ts,a=account(version)
    except DemoAPIError as e:
        # No alternate host, no retry for credential/permission/rate-limit errors.
        if not ((e.code is None and e.status in (400,404,405,200)) or e.code in (-1020,-1099)) or e.stage!='Futures account V3': raise
        previous=e; version='v2'
        try: ts,a=account(version)
        except DemoAPIError as second:
            raise DemoAPIError(second.status,second.code,second.stage,second.kind,previous) from None
    print('Demo account OK: '+version.upper(),flush=True)
    return {'wallet':a.get('totalWalletBalance','—'),'available':a.get('availableBalance','—'),'unrealized':a.get('totalUnrealizedProfit','—'),'positions':[{'symbol':p.get('symbol'),'side':p.get('positionSide'),'qty':p.get('positionAmt'),'entry':p.get('entryPrice'),'pnl':p.get('unrealizedProfit')} for p in a.get('positions',[]) if float(p.get('positionAmt',0))!=0], 'environment':'BINANCE_USDM_DEMO_READ_ONLY','time':ts,'account_endpoint':version}
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(ROOT),**kw)
    def log_message(self,*a): pass
    def respond(self,status,obj):
        b=json.dumps(obj,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.end_headers();self.wfile.write(b)
    def do_GET(self):
        if self.headers.get('Host') not in (f'127.0.0.1:{PORT}',f'localhost:{PORT}') or self.headers.get('Sec-Fetch-Site')=='cross-site':
            return self.respond(403,{'error':'Local origin only'})
        path=urllib.parse.urlparse(self.path).path
        if path=='/demo/execution':
            with self.server.pilot.lock: return self.respond(200,self.server.pilot.status())
        if path=='/demo/account':
            try: return self.respond(200,snapshot(self.server.key,self.server.secret))
            except DemoAPIError as e:
                print(str(e),flush=True)
                return self.respond(502,{'error':str(e),'binance_code':e.code,'upstream_http':e.status,'stage':e.stage})
            except Exception: return self.respond(502,{'error':'Demo API không phản hồi hoặc dữ liệu không hợp lệ.'})
        if path in ('/','/index.html') or path.startswith('/js/') and Path(path).suffix=='.js' and len(Path(path).parts)==3 or path.startswith('/data/') and len(Path(path).parts)==3 and Path(path).suffix in ('.json','.csv'):
            return super().do_GET()
        return self.respond(404,{'error':'Not found'})
    def do_POST(self):
        if self.headers.get('Host') not in (f'127.0.0.1:{PORT}',f'localhost:{PORT}') or self.headers.get('Origin') != 'http://'+self.headers.get('Host','') or self.headers.get('Sec-Fetch-Site')=='cross-site':
            return self.respond(403,{'error':'Local origin only'})
        if self.path!='/demo/execution' or not hmac.compare_digest(self.headers.get('X-Demo-Token',''),self.server.pilot.token):return self.respond(403,{'error':'Invalid local session'})
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=200000 or self.headers.get('Content-Type')!='application/json':raise ValueError('Invalid request')
            obj=json.loads(self.rfile.read(n));return self.respond(200,self.server.pilot.dispatch(obj['action'],obj.get('payload',{})))
        except (ValueError,KeyError,TypeError,RuntimeError) as e:return self.respond(409,{'error':str(e)[:300]})
        except Exception:
            with self.server.pilot.lock:
                self.server.pilot.armed=False
                if self.server.pilot.session:self.server.pilot.session['status']='RECONCILE_REQUIRED'
                try:self.server.pilot.save()
                except Exception:pass
            return self.respond(502,{'error':'Unknown Demo state. New entries disabled; inspect Binance.'})
    def list_directory(self,path): self.send_error(403);return None

def valid_credential(value):
    return bool(value and value.isascii() and value.isalnum())

def read_credential(label, previous=None):
    for attempt in range(3):
        if sys.platform == 'win32':
            input('Copy FULL Demo '+label+' using Binance Copy button, then return here and press Enter (do NOT paste): ')
            try:
                result=subprocess.run(['powershell.exe','-NoProfile','-NonInteractive','-Command', '$ErrorActionPreference = "Stop"; Get-Clipboard -Raw'],capture_output=True,timeout=10,check=True)
                value=result.stdout.decode('utf-8', errors='replace').strip().lstrip('\ufeff')
            except (OSError,subprocess.SubprocessError):
                print('Clipboard read failed. No credential printed.'); continue
        else:
            value=getpass.getpass('Demo '+label+': ').strip()
        if not valid_credential(value):
            print(label+': INVALID (empty or contains non-ASCII-alphanumeric characters). Copy again.'); continue
        if previous is not None and hmac.compare_digest(value,previous):
            print(label+': matches API Key. Copy the separate Secret Key.'); continue
        print(label+': local format OK (not yet authenticated).')
        return value
    print('Stopped: local credential validation failed. No signed request sent.')
    return None

def preflight(key,secret):
    # Only retry transient read failures. Never retry credentials errors or any order.
    for attempt in range(3):
        try:return snapshot(key,secret)
        except DemoAPIError as e:
            if e.status<500 or attempt==2:raise
        except (OSError,TimeoutError):
            if attempt==2:raise
        print('Temporary network error; retrying account read...',flush=True);time.sleep(2*(attempt+1))

def main():
    print('Demo Bridge 4.9.1 | demo only | demo-fapi.binance.com',flush=True)
    vault=Vault()
    if '--forget-key' in sys.argv:
        if input('Remove saved local Demo credentials? Type YES: ').strip()=='YES':
            vault.forget(); print('Saved local credentials removed. Binance key not revoked.')
        return
    saved=None
    if sys.platform=='win32' and '--new-key' not in sys.argv:
        try:saved=vault.load()
        except Exception:print('Saved credentials cannot be read. Use RESET_DEMO_KEY.bat to replace them.');return
    if saved:
        key,secret=saved;print('Saved credentials loaded for this Windows user (DPAPI).')
    else:
        key=read_credential('API Key')
        if key is None:return
        secret=read_credential('HMAC Secret Key',previous=key)
        if secret is None:return
    try:preflight(key,secret)
    except DemoAPIError as e:
        print(str(e),flush=True)
        if saved:print('Saved key kept unchanged. If revoked or replaced, use RESET_DEMO_KEY.bat.')
        return
    except Exception as e:
        print('Demo preflight failed: '+type(e).__name__,flush=True);return
    print('ACCOUNT READ: OK (values hidden). Clear clipboard and clipboard history locally.',flush=True)
    if not saved and sys.platform=='win32':
        if input('Save verified Demo key encrypted for this Windows user? [Y/N]: ').strip().upper()=='Y':
            try:vault.save(key,secret);print('Saved using Windows DPAPI (current user).')
            except Exception:print('DPAPI save failed. Continuing without saving.')
    enabled='--enable-demo-orders' in sys.argv
    if enabled:enabled=input('Type DEMO ONLY to enable simulated exchange orders: ').strip()=='DEMO ONLY'
    # Keep the prior append-only journal. Bind first, so another process cannot run against it.
    server=ThreadingHTTPServer((HOST,PORT),Handler)
    try:
        tag=hashlib.sha256(key.encode()).hexdigest()
        pilot=RecoverablePilot(API(key,secret),app_dir()/'demo490-journal.jsonl',enabled,account_tag=tag)
        server.key=key;server.secret=secret;server.pilot=pilot
        if pilot.loaded and pilot.recovery=='PENDING':pilot.check_recovery()
        print('Recovery: '+pilot.recovery+' | '+pilot.recovery_detail,flush=True)
        print('DEMO execution permission: '+('enabled (requires separate UI start/resume)' if enabled else 'preview only'),flush=True)
        print(f'Mo http://{HOST}:{PORT}/ | Forward Testing > Demo. Ctrl+C to stop; inspect positions first.')
        if '--open-browser' in sys.argv:
            try:webbrowser.open(f'http://{HOST}:{PORT}/')
            except Exception:print('Open local address manually.')
        server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
if __name__=='__main__':
    try: main()
    except KeyboardInterrupt: print('\nCancelled.')
    except Exception as e: print('Bridge stopped: '+type(e).__name__)
    finally:
        if sys.platform=='win32':
            try: input('Press Enter to close.')
            except (EOFError,KeyboardInterrupt): pass
