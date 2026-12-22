# Copia el store "equipo" de Netlify Blobs a la tabla kv de D1 (obraweb-panel).
# Uso: python3 migrar-blobs.py   (los tokens los pone el proxy; no se imprimen valores)
import json,urllib.request,urllib.parse,base64
S="9a54162c-c7bf-477e-8a8b-88fe5bb7fdc8"; A="2ed758a9e9733f749069530482d2765e"; DB="56eefe05-1e6d-4e73-ac68-9593be67fa82"
H={"Authorization":"Bearer proxy-injected"}
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers=H)).read()
def d1(sql,params=None):
    body=json.dumps({"sql":sql,"params":params or []}).encode()
    r=urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{A}/d1/database/{DB}/query",data=body,method="POST",headers={**H,"content-type":"application/json"})
    d=json.load(urllib.request.urlopen(r)); assert d["success"],d["errors"]; return d
d1("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, bin INTEGER NOT NULL DEFAULT 0)")
claves=[]; cursor=None
while True:
    q={"per_page":1000}
    if cursor: q["cursor"]=cursor
    d=json.loads(get(f"https://api.netlify.com/api/v1/blobs/{S}/site:equipo?"+urllib.parse.urlencode(q)))
    claves+= [b["key"] for b in d["blobs"]]; cursor=d.get("next_cursor")
    if not cursor: break
filas=[]
for k in claves:
    raw=get(f"https://api.netlify.com/api/v1/blobs/{S}/site:equipo/"+urllib.parse.quote(k,safe="/"))
    try: filas.append((k,raw.decode("utf-8"),0))
    except UnicodeDecodeError: filas.append((k,base64.b64encode(raw).decode(),1))
for i in range(0,len(filas),30):
    lote=filas[i:i+30]
    sql="INSERT OR REPLACE INTO kv (k,v,bin) VALUES "+",".join(["(?,?,?)"]*len(lote))
    d1(sql,[x for f in lote for x in f])
n=d1("SELECT COUNT(*) AS n FROM kv")["result"][0]["results"][0]["n"]
print("copiadas",len(filas),"binarias",sum(f[2] for f in filas),"en D1",n)
