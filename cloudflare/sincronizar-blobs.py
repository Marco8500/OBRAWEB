# Trae a D1 lo que se haya guardado en Netlify Blobs después de la migración
# (mientras los DNS cambian, parte del equipo sigue entrando por Netlify).
# - Claves que no están en D1: se copian.
# - Claves que están en los dos con campo "actualizado": gana la más reciente.
# - Lo demás no se toca.
import json,urllib.request,urllib.parse
S="9a54162c-c7bf-477e-8a8b-88fe5bb7fdc8"; A="2ed758a9e9733f749069530482d2765e"; DB="56eefe05-1e6d-4e73-ac68-9593be67fa82"
H={"Authorization":"Bearer proxy-injected"}
def get(url): return urllib.request.urlopen(urllib.request.Request(url,headers=H)).read()
def d1(sql,params=None):
    r=urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{A}/d1/database/{DB}/query",data=json.dumps({"sql":sql,"params":params or []}).encode(),method="POST",headers={**H,"content-type":"application/json"})
    d=json.load(urllib.request.urlopen(r)); assert d["success"],d["errors"]; return d["result"][0]["results"]
claves=[]; cursor=None
while True:
    q={"per_page":1000, **({"cursor":cursor} if cursor else {})}
    d=json.loads(get(f"https://api.netlify.com/api/v1/blobs/{S}/site:equipo?"+urllib.parse.urlencode(q)))
    claves+=[b["key"] for b in d["blobs"]]; cursor=d.get("next_cursor")
    if not cursor: break
en_d1={r["k"]:r["v"] for r in d1("SELECT k, v FROM kv")}
nuevas=act=0
for k in claves:
    if k.startswith("intentos/"): continue
    v=get(f"https://api.netlify.com/api/v1/blobs/{S}/site:equipo/"+urllib.parse.quote(k,safe="/")).decode()
    if k not in en_d1:
        d1("INSERT INTO kv (k,v,bin) VALUES (?,?,0)",[k,v]); nuevas+=1; continue
    try: a,b=json.loads(v),json.loads(en_d1[k])
    except Exception: continue
    if isinstance(a,dict) and isinstance(b,dict) and a.get("actualizado","")>b.get("actualizado",""):
        d1("UPDATE kv SET v=? WHERE k=?",[v,k]); act+=1
print("nuevas",nuevas,"actualizadas",act)
