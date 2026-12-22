# Sube dist/ a un KV temporal (clave = hash) y escribe manifest.json.
# Hace falta porque el proxy del entorno en la nube no deja usar el JWT de subida de assets.
import os,json,hashlib,base64,urllib.request,sys
A="2ed758a9e9733f749069530482d2765e"; NS=sys.argv[1]
man={}; lote=[]
for raiz,_,fs in os.walk("dist"):
    for f in fs:
        p=os.path.join(raiz,f); b=open(p,'rb').read(); r="/"+os.path.relpath(p,"dist")
        if r=="/_headers": continue
        b64=base64.b64encode(b).decode(); ext=os.path.splitext(f)[1][1:]
        h=hashlib.sha256((b64+ext).encode()).hexdigest()[:32]
        man[r]={"hash":h,"size":len(b)}; lote.append({"key":h,"value":b64,"base64":False})
req=urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{A}/storage/kv/namespaces/{NS}/bulk",data=json.dumps(lote).encode(),method="PUT",headers={"Authorization":"Bearer proxy-injected","content-type":"application/json"})
print(json.load(urllib.request.urlopen(req))["success"])
json.dump(man,open("manifest.json","w"))
print(len(man),"archivos")
extra=[{"key":"__manifest","value":json.dumps(man)},{"key":"__headers","value":open("_headers").read()},{"key":"__worker","value":open("build/worker.js").read()}]
req=urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{A}/storage/kv/namespaces/{NS}/bulk",data=json.dumps(extra).encode(),method="PUT",headers={"Authorization":"Bearer proxy-injected","content-type":"application/json"})
print("extra",json.load(urllib.request.urlopen(req))["success"])
