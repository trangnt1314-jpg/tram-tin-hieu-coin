"""Pause new entries via local bridge; never close positions or kill the server."""
import json,urllib.request
URL='http://127.0.0.1:8765'
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None
OPENER=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
def main():
    try:
        with OPENER.open(URL+'/demo/execution',timeout=20) as r:z=json.load(r)
        req=urllib.request.Request(URL+'/demo/execution',data=b'{"action":"stop","payload":{}}',headers={'Content-Type':'application/json','Origin':URL,'X-Demo-Token':z['token']},method='POST')
        with OPENER.open(req,timeout=30) as r:z=json.load(r)
        if z.get('armed') is not False:raise ValueError('Stop not confirmed')
        print('NEW ENTRIES: STOPPED. No positions were closed.')
        if (z.get('session') or {}).get('position') or z.get('recovery') in ('PENDING','READY_POSITION','BLOCKED'):
            print('Keep Bridge/browser open; inspect positions and protective orders directly on Binance Demo.')
        else:print('Check Binance Demo is flat with no open orders before closing the Bridge window (Ctrl+C).')
    except Exception as e:print('Stop not confirmed: '+type(e).__name__+'. Inspect Binance Demo directly; do not assume orders are stopped.')
if __name__=='__main__':main()
