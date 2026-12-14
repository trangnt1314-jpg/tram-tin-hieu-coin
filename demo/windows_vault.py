"""Current Windows user DPAPI storage, never plaintext on disk or CLI."""
import ctypes, json, os, sys, tempfile
from pathlib import Path
from ctypes import wintypes

class Blob(ctypes.Structure):
    _fields_=[('cbData',wintypes.DWORD),('pbData',ctypes.POINTER(ctypes.c_ubyte))]

def crypt(data, decrypt=False):
    if sys.platform!='win32': raise RuntimeError('DPAPI is only available on Windows')
    buf=(ctypes.c_ubyte*len(data)).from_buffer_copy(data)
    inp=Blob(len(data),ctypes.cast(buf,ctypes.POINTER(ctypes.c_ubyte)));out=Blob()
    dll=ctypes.WinDLL('crypt32',use_last_error=True);kernel=ctypes.WinDLL('kernel32',use_last_error=True)
    fn=dll.CryptUnprotectData if decrypt else dll.CryptProtectData
    fn.argtypes=[ctypes.POINTER(Blob),ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p,wintypes.DWORD,ctypes.POINTER(Blob)]
    fn.restype=wintypes.BOOL
    kernel.LocalFree.argtypes=[ctypes.c_void_p];kernel.LocalFree.restype=ctypes.c_void_p
    # CRYPTPROTECT_UI_FORBIDDEN; no LOCAL_MACHINE flag (user scope).
    if not fn(ctypes.byref(inp),None,None,None,None,1,ctypes.byref(out)):
        raise OSError('Windows DPAPI operation failed')
    try:return ctypes.string_at(out.pbData,out.cbData)
    finally:kernel.LocalFree(ctypes.cast(out.pbData,ctypes.c_void_p))

def app_dir():
    return Path(os.environ.get('LOCALAPPDATA') or str(Path.home()))/'TramTinHieuCoin'

def atomic_write(path,data):
    path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    fd,name=tempfile.mkstemp(prefix='.'+path.name+'.',dir=path.parent)
    try:
        with os.fdopen(fd,'wb') as f:f.write(data);f.flush();os.fsync(f.fileno())
        os.replace(name,path)
    finally:
        if os.path.exists(name):os.unlink(name)

class Vault:
    def __init__(self,path=None):self.path=Path(path) if path is not None else app_dir()/'demo-credentials.dpapi'
    def save(self,key,secret):
        if not all(isinstance(x,str) and x and x.isascii() and x.isalnum() for x in (key,secret)) or key==secret:raise ValueError('Invalid Demo credentials')
        raw=json.dumps({'version':1,'environment':'BINANCE_USDM_DEMO','key':key,'secret':secret},separators=(',',':')).encode()
        atomic_write(self.path,crypt(raw))
    def load(self):
        if not self.path.exists():return None
        obj=json.loads(crypt(self.path.read_bytes(),decrypt=True))
        if obj.get('version')!=1 or obj.get('environment')!='BINANCE_USDM_DEMO':raise ValueError('Invalid Demo vault')
        k,s=obj['key'],obj['secret']
        if not all(isinstance(x,str) and x and x.isascii() and x.isalnum() for x in (k,s)) or k==s:raise ValueError('Invalid saved credentials')
        return k,s
    def forget(self):self.path.unlink(missing_ok=True)
