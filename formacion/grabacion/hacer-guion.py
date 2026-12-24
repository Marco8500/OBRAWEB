"""Une pasos.json + marcas.json de la grabación en un guion para editar.py. Uso: python3 -I hacer-guion.py DIR salida.json"""
import json, os, sys
D, OUT = sys.argv[1], sys.argv[2]
pasos = json.load(open(os.path.join(D, "pasos.json"))); M = json.load(open(os.path.join(D, "marcas.json")))
import glob, subprocess
import numpy as np
v = sorted(glob.glob(os.path.join(D, "crudo", "*.*")))[0]
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-t", "40", "-i", v, "-vf", "fps=20,scale=32:18", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 18, 32, 3).astype(int)
rojo = next(i for i, x in enumerate(fr) if x[..., 0].mean() > 150 and x[..., 0].mean() - x[..., 1].mean() > 80) / 20
sinc = next(m["t"] for m in M if m["n"] == "sinc"); DESP = rojo - sinc
print("destello en", rojo, "s; desplazamiento", round(DESP, 2), "s")
M = [m for m in M if m["n"] != "sinc"]
for m in M: m["t"] = round(m["t"] + DESP, 2)
json.dump(M, open(os.path.join(D, "marcas-video.json"), "w"), indent=1)
t = {m["n"]: m["t"] for m in M}; orden = [m["n"] for m in M]
CODIGO = [819, 541, 201, 43]   # casilla del código en la pantalla de entrada (se emborrona)
META = {"titulo": ["CURSO DEL EDITOR", "PASO A PASO"], "subtitulo": "Todo lo que puedes cambiar en tu web, explicado con calma", "serie": "MINI FORMACIÓN · 1/3",
        "intro": "En este curso te enseñamos a usar el editor de tu web, paso a paso y sin prisa. Al acabar, podrás cambiar textos, fotos y botones, y añadir cosas nuevas, tú solo.", "introClave": ["paso", "tú"],
        "outro": "Y si algo no te sale, o prefieres que lo hagamos nosotros, escríbenos por WhatsApp desde tu área de cliente, y lo cambiamos.", "outroClave": ["whatsapp", "nosotros"]}
if os.path.exists(os.path.join(D, "meta.json")): META.update(json.load(open(os.path.join(D, "meta.json"))))
E = [{"tipo": "intro", "texto": META["intro"], "clave": META["introClave"]}]
cap = None
for s in pasos:
    if s["cap"] != cap:
        cap = s["cap"]; E.append({"tipo": "capitulo", "titulo": cap, "texto": ""})
    sig = orden[orden.index(s["id"]) + 1]
    e = {"tipo": "pantalla", "marca": s["id"], "pantalla": [t[s["id"]], t[sig]], "texto": s["texto"], "clave": s["clave"], "voz": os.path.join(D, "voz", s["id"] + ".wav")}
    if s["id"] in ("entrar1", "entrar2"): e["tapar"] = [CODIGO]; e["foco"] = [0.5, 0.5, 1.0]
    E.append(e)
E.append({"tipo": "outro", "texto": META["outro"], "clave": META["outroClave"]})
json.dump({"formato": "horizontal", "sincro": True, "titulo": META["titulo"], "subtitulo": META["subtitulo"],
           "serie": META["serie"], "escenas": E}, open(OUT, "w"), ensure_ascii=False, indent=1)
print(len(E), "escenas")
