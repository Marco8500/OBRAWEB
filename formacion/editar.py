"""Edición de los vídeos de la mini formación OBRAWEB (vertical 1080x1920, estilo reel).

Hace: voz (piper) o voz grabada, subtítulos animados palabra a palabra (faster-whisper),
zoom hacia lo que se toca en la grabación de pantalla, intro con golpe, cierre con logo,
whoosh/golpes/pops sintetizados y sonido normalizado a -14 LUFS.

Uso:  python3 -I formacion/editar.py formacion/guiones/1-editor.json pantalla.webm salida.mp4
"""
import json, math, os, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
GUION, PANTALLA, SALIDA = (os.path.abspath(a) for a in sys.argv[1:4])
MARCAS = {m["n"]: m for m in json.load(open(sys.argv[4]))} if len(sys.argv) > 4 else {}
ORDEN = sorted(MARCAS.values(), key=lambda m: m["t"])
B = os.path.join(os.environ.get("TMPDIR", "/tmp"), "obw-edicion", os.path.splitext(os.path.basename(GUION))[0])
os.makedirs(B, exist_ok=True)
G = json.load(open(GUION)); E = G["escenas"]
HORIZ = G.get("formato") == "horizontal"
CALMA = bool(G.get("sincro"))                         # curso largo: la grabación ya va al ritmo de la voz
W, H, FPS, SR = (1920, 1080, 30, 24000) if HORIZ else (1080, 1920, 30, 24000)
PIPER = os.path.join(D, "..", "instagram", "scripts", "modelos", "vits-piper-es_ES-davefx-medium", "es_ES-davefx-medium.onnx")
FNT = lambda peso, t: ImageFont.truetype(os.path.join(D, "fuentes", f"PlusJakartaSans-{peso}.ttf"), t)

NAVY, NAVY2, CARD = (6, 16, 40), (12, 30, 72), (18, 36, 78)
NARANJA, BLANCO, GRIS, VERDE = (249, 115, 22), (255, 255, 255), (176, 190, 220), (37, 211, 102)
CX0, CY0, CW, CH = (36, 36, 1848, 1008) if HORIZ else (40, 330, 1000, 1250)   # tarjeta donde va la pantalla
SUB_Y, SUB_T = (H - 130, 64) if HORIZ else (1700, 92)

ease = lambda x: 1 - (1 - min(max(x, 0.0), 1.0)) ** 3
inout = lambda x: (lambda x: 3 * x * x - 2 * x * x * x)(min(max(x, 0.0), 1.0))
def back(x, c=1.9):
    x = min(max(x, 0.0), 1.0); return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
sh = lambda *a: subprocess.run(a, check=True, capture_output=True)

# escenas de pantalla por marca: trozo [marca, siguiente marca] y foco calculado de la caja
for e in E:
    if "marca" in e:
        m = MARCAS[e["marca"]]; sig = next((x for x in ORDEN if x["t"] > m["t"]), None)
        e["pantalla"] = e.get("pantalla") or [m["t"], sig["t"] if sig else m["t"] + 4]
        if "foco" not in e and m.get("r"):
            r = m["r"]; sw, shh = 1920, 1080
            z = min(sw / max(r["width"] * (2.0 if CALMA else 1.35), 1), shh / max(r["height"] * (2.0 if CALMA else 1.35), 1), 1.6 if CALMA else 2.1)
            e["foco"] = [(r["x"] + r["width"] / 2) / sw, (r["y"] + r["height"] / 2) / shh, max(1.0, z)]
            e["caja"] = r
        e.setdefault("foco", [0.5, 0.5, 1.0])

# ---------------- voz ----------------
def leer(p):
    with wave.open(p) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
voces = []
for i, e in enumerate(E):
    v = os.path.join(B, f"v{i}.wav")
    if not e.get("texto"):
        voces.append(np.zeros(int(SR * 1.5), np.float32)); continue
    if e.get("voz") and not os.path.exists(v):
        sh("ffmpeg", "-y", "-i", e["voz"], "-ar", str(SR), "-ac", "1", v)
    if not os.path.exists(v):
        raw = os.path.join(B, f"raw{i}.wav")
        subprocess.run(["piper", "-m", PIPER, "-c", PIPER + ".json", "--length_scale", "0.86", "--sentence_silence", "0.08", "-f", raw],
                       input=e["texto"].encode(), check=True, capture_output=True)
        sh("ffmpeg", "-y", "-i", raw, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
           "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4dB", "-ar", str(SR), "-ac", "1", v)
    voces.append(leer(v))
HUECO = 0.18
ini, t = [], 0.25                                   # el golpe de la intro va antes de la voz
for e, v in zip(E, voces):
    ini.append(t); dv = len(v) / SR + HUECO
    if "pantalla" in e: dv = (e["pantalla"][1] - e["pantalla"][0]) if CALMA else max(dv, min(e["pantalla"][1] - e["pantalla"][0], dv * 1.8))
    t += dv
FIN_VOZ = t; TOTAL = FIN_VOZ + 1.2
voz = np.zeros(int(TOTAL * SR) + SR, np.float32)
for s, v in zip(ini, voces):
    voz[int(s * SR):int(s * SR) + len(v)] += v

# ---------------- subtítulos (palabras con tiempos) ----------------
cache = os.path.join(B, "palabras.json")
if os.path.exists(cache):
    palabras = json.load(open(cache))
else:
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    palabras = []
    for i, v in enumerate(voces):
        if not E[i].get("texto"): continue
        a16 = os.path.join(B, f"w{i}.wav"); sh("ffmpeg", "-y", "-i", os.path.join(B, f"v{i}.wav"), "-ar", "16000", "-ac", "1", a16)
        segs, _ = m.transcribe(leer(a16), language="es", word_timestamps=True, initial_prompt=E[i]["texto"])
        for sgm in segs:
            for w in sgm.words:
                palabras.append({"e": i, "w": w.word.strip(), "a": ini[i] + w.start, "b": ini[i] + w.end})
    json.dump(palabras, open(cache, "w"), ensure_ascii=False)
norm = lambda s: re.sub(r"[^\wáéíóúñü]", "", s.lower())
trozos, cur = [], []
for k, p in enumerate(palabras):
    cur.append(p)
    sig = palabras[k + 1] if k + 1 < len(palabras) else None
    corta = (len(cur) >= 3 or sum(len(x["w"]) for x in cur) > 13 or re.search(r"[.,?:!]$", p["w"])
             or not sig or sig["e"] != p["e"] or sig["a"] - p["b"] > 0.25)
    if corta:
        trozos.append({"ps": cur, "a": cur[0]["a"], "e": p["e"]}); cur = []
for k, tz in enumerate(trozos):
    sig = trozos[k + 1]["a"] if k + 1 < len(trozos) else TOTAL
    tz["b"] = min(sig, tz["ps"][-1]["b"] + 0.6)
    claves = {norm(c) for c in E[tz["e"]].get("clave", [])}
    tz["clave"] = any(norm(x["w"]) in claves for x in tz["ps"])

def img_trozo(tz):
    f = FNT(800, SUB_T)
    while True:
        tam = [f.getlength(x["w"]) for x in tz["ps"]]; esp = f.getlength(" ")
        ancho = sum(tam) + esp * (len(tam) - 1)
        if ancho < W - 100 or f.size < 40: break
        f = FNT(800, f.size - 6)
    im = Image.new("RGBA", (int(ancho) + 40, f.size + 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = 20
    claves = {norm(c) for c in E[tz["e"]].get("clave", [])}
    for p, a in zip(tz["ps"], tam):
        col = NARANJA if norm(p["w"]) in claves else BLANCO
        d.text((x, 18), p["w"], font=f, fill=col, stroke_width=max(5, f.size // 12), stroke_fill=(5, 10, 25))
        x += a + esp
    sombra = Image.new("RGBA", im.size, (0, 0, 0, 0)); sombra.putalpha(im.getchannel("A").filter(ImageFilter.GaussianBlur(10)).point(lambda v: v * 0.6))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(sombra, (0, 8)); out.alpha_composite(im)
    return out
for tz in trozos: tz["img"] = img_trozo(tz)

# ---------------- pantalla: fotogramas ----------------
FR = os.path.join(B, "fr")
if not os.path.isdir(FR):
    os.makedirs(FR); sh("ffmpeg", "-y", "-i", PANTALLA, "-vf", f"fps={FPS}", "-q:v", "2", os.path.join(FR, "%05d.jpg"))
NFR = len(os.listdir(FR)); _cache = {}
def fotograma(ts):
    k = min(max(int(round(ts * FPS)) + 1, 1), NFR)
    if k not in _cache:
        if len(_cache) > 40: _cache.clear()
        _cache[k] = Image.open(os.path.join(FR, f"{k:05d}.jpg")).convert("RGB")
    return _cache[k]
SW, SH = fotograma(0).size

# ---------------- capas fijas ----------------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
fondo = np.zeros((H, W, 3), np.float32)
for c in range(3): fondo[..., c] = NAVY[c] + (NAVY2[c] - NAVY[c]) * (yy / H)
fondo = Image.fromarray(fondo.astype(np.uint8)).convert("RGBA")
brillo = Image.new("RGBA", (900, 900), (0, 0, 0, 0)); ImageDraw.Draw(brillo).ellipse((150, 150, 750, 750), fill=NARANJA + (70,))
brillo = brillo.filter(ImageFilter.GaussianBlur(140))
cab = Image.new("RGBA", (W, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(cab)
if HORIZ:                                             # marca de agua arriba a la derecha
    f = FNT(800, 34); wo = f.getlength("OBRA"); wt = wo + f.getlength("WEB"); x0 = CX0 + CW - wt - 46
    d.rounded_rectangle((x0 - 22, CY0 + 22, x0 + wt + 22, CY0 + 82), 30, fill=(6, 16, 40, 200))
    d.text((x0, CY0 + 31), "OBRA", font=f, fill=BLANCO); d.text((x0 + wo, CY0 + 31), "WEB", font=f, fill=NARANJA)
else:
    f = FNT(800, 64); wo = f.getlength("OBRA"); x0 = (W - wo - f.getlength("WEB")) / 2
    d.text((x0, 120), "OBRA", font=f, fill=BLANCO); d.text((x0 + wo, 120), "WEB", font=f, fill=NARANJA)
    fp = FNT(600, 30); tw = fp.getlength(G["serie"]); d.rounded_rectangle(((W - tw) / 2 - 24, 210, (W + tw) / 2 + 24, 262), 26, outline=(255, 255, 255, 70), width=2)
    d.text(((W - tw) / 2, 217), G["serie"], font=fp, fill=GRIS)
n_cap = 0
for e in E:
    if e["tipo"] == "capitulo": n_cap += 1; e["n"] = n_cap
    e["cap"] = n_cap
CAPS = {e["n"]: e["titulo"] for e in E if e["tipo"] == "capitulo"}
def pastilla(n):                                      # capítulo actual, arriba a la izquierda
    if n not in CAPS: return None
    f = FNT(800, 30); txt = f"{n:02d}  ·  {CAPS[n]}"; tw = f.getlength(txt)
    im = Image.new("RGBA", (int(tw) + 60, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, im.width - 1, 63), 32, fill=(6, 16, 40, 215)); d.text((30, 14), f"{n:02d}", font=f, fill=NARANJA)
    d.text((30 + f.getlength(f"{n:02d}"), 14), f"  ·  {CAPS[n]}", font=f, fill=BLANCO); return im
PAST = {n: pastilla(n) for n in CAPS}
mascara = Image.new("L", (CW, CH), 0); ImageDraw.Draw(mascara).rounded_rectangle((0, 0, CW - 1, CH - 1), 36, fill=255)
sombra = Image.new("RGBA", (CW + 160, CH + 160), (0, 0, 0, 0)); ImageDraw.Draw(sombra).rounded_rectangle((80, 100, CW + 80, CH + 100), 40, fill=(0, 0, 0, 150))
sombra = sombra.filter(ImageFilter.GaussianBlur(30))
borde = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); ImageDraw.Draw(borde).rounded_rectangle((0, 0, CW - 1, CH - 1), 36, outline=(255, 255, 255, 60), width=3)

def tarjeta_pantalla(i, lt):
    e = E[i]; a, b = e["pantalla"]; dur = (ini[i + 1] if i + 1 < len(E) else FIN_VOZ) - ini[i]
    src_t = a + min(lt * max(1.0, (b - a) / dur), b - a)
    prev = E[i - 1]["foco"] if i > 0 and "foco" in E[i - 1] else [0.5, 0.5, 1.0]
    k = inout(lt / (1.1 if CALMA else 0.5))
    cx, cy, z = (p + (q - p) * k for p, q in zip(prev, e["foco"]))
    if not CALMA: z *= 1 + 0.05 * min(lt / dur, 1)    # empuje lento
    ch = SH / z; cw = ch * CW / CH
    if cw > SW: cw = SW; ch = cw * CH / CW
    x = min(max(cx * SW - cw / 2, 0), SW - cw); y = min(max(cy * SH - ch / 2, 0), SH - ch)
    src = fotograma(src_t)
    for tx, ty, tw_, th in e.get("tapar", []):        # códigos y datos que no deben verse
        src = src.copy(); zona = (int(tx), int(ty), int(tx + tw_), int(ty + th))
        src.paste(src.crop(zona).filter(ImageFilter.GaussianBlur(18)).filter(ImageFilter.GaussianBlur(18)), zona[:2])
    im = src.resize((CW, CH), Image.BICUBIC, box=(x, y, x + cw, y + ch)).convert("RGBA")
    if e.get("caja") and 0.6 < lt < (4.5 if CALMA else 3.2):             # resalta lo que se toca
        r = e["caja"]; k = CW / cw; fin_ = 4.5 if CALMA else 3.2; al = min(1, (lt - 0.6) / 0.25) * min(1, (fin_ - lt) / 0.4); g = 6 + 4 * math.sin(lt * 7)
        x0, y0 = (r["x"] - x) * k - g, (r["y"] - y) * k - g; x1, y1 = x0 + r["width"] * k + 2 * g, y0 + r["height"] * k + 2 * g
        capa = Image.new("RGBA", im.size, (0, 0, 0, 0)); dd = ImageDraw.Draw(capa)
        dd.rounded_rectangle((x0, y0, x1, y1), 16, outline=NARANJA + (int(255 * al),), width=6)
        im.alpha_composite(capa)
    return im

_bw = min(SW, SH * CW / CH); fondo_intro = fotograma(20.0).resize((CW, CH), Image.BICUBIC, box=(0, 0, _bw, _bw * CH / CW)).filter(ImageFilter.GaussianBlur(14))
fondo_intro = Image.blend(fondo_intro, Image.new("RGB", (CW, CH), CARD), 0.72)
def tarjeta_intro(lt):
    im = fondo_intro.copy().convert("RGBA"); d = ImageDraw.Draw(im)
    for n, (txt, t0, col) in enumerate(zip(G["titulo"], (0.05, 0.4), (BLANCO, NARANJA))):
        if lt < t0: continue
        s = 1 + 0.9 * (1 - ease((lt - t0) / 0.18)); f = FNT(800, 150 if HORIZ else 128)
        capa = Image.new("RGBA", (CW, 200), (0, 0, 0, 0)); ImageDraw.Draw(capa).text((CW / 2, 100), txt, font=f, fill=col, anchor="mm", stroke_width=4, stroke_fill=(5, 10, 25))
        if s != 1: capa = capa.resize((int(CW * s), int(200 * s)), Image.BILINEAR)
        capa.putalpha(capa.getchannel("A").point(lambda v: int(v * min(1, (lt - t0) / 0.08))))
        im.alpha_composite(capa, (int((CW - capa.width) / 2), int(CH * 0.5 - 230 + n * 185 - (capa.height - 200) / 2)))
    if lt > 0.9:
        f = FNT(600, 44); al = int(255 * ease((lt - 0.9) / 0.3))
        d.text((CW / 2, CH * 0.5 + 200), G.get("subtitulo", ""), font=f, fill=GRIS + (al,), anchor="mm")
    return im
def tarjeta_outro(lt):
    im = Image.new("RGBA", (CW, CH), CARD + (255,)); s = back(lt / 0.45)
    f = FNT(800, 150); wo = f.getlength("OBRA"); wt = wo + f.getlength("WEB")
    capa = Image.new("RGBA", (int(wt) + 20, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(capa)
    d.text((10, 10), "OBRA", font=f, fill=BLANCO); d.text((10 + wo, 10), "WEB", font=f, fill=NARANJA)
    if s > 0.02:
        c2 = capa.resize((max(1, int(capa.width * s)), max(1, int(capa.height * s))), Image.BILINEAR)
        im.alpha_composite(c2, (int((CW - c2.width) / 2), int(CH * 0.38 - c2.height / 2)))
    d = ImageDraw.Draw(im); al = int(255 * ease((lt - 0.5) / 0.3))
    d.text((CW / 2, CH * 0.38 + 150), "¿Dudas? Escríbenos", font=FNT(600, 50), fill=GRIS + (al,), anchor="mm")
    if lt > 0.8:
        k = back((lt - 0.8) / 0.4); bw, bh = 640 * k, 120 * k
        yb = CH * 0.38 + 290; d.rounded_rectangle((CW / 2 - bw / 2, yb - bh / 2, CW / 2 + bw / 2, yb + bh / 2), 60, fill=VERDE)
        if k > 0.9: d.text((CW / 2, yb), "WhatsApp 641 409 181", font=FNT(800, 46), fill=BLANCO, anchor="mm")
    return im

def tarjeta_capitulo(e, lt):
    im = Image.new("RGBA", (CW, CH), CARD + (255,)); d = ImageDraw.Draw(im)
    for k in range(0, CW, 80): d.line((k, 0, k, CH), fill=(255, 255, 255, 8))
    s = 1 + 1.2 * (1 - ease(lt / 0.2)); f = FNT(800, 260 if HORIZ else 220)
    capa = Image.new("RGBA", (700, 320), (0, 0, 0, 0)); ImageDraw.Draw(capa).text((350, 160), f"{e['n']:02d}", font=f, fill=NARANJA, anchor="mm")
    capa = capa.resize((int(700 * s), int(320 * s)), Image.BILINEAR)
    im.alpha_composite(capa, (int(CW / 2 - capa.width / 2), int(CH * 0.36 - capa.height / 2)))
    if lt > 0.22:
        al = int(255 * ease((lt - 0.22) / 0.25)); dy = 40 * (1 - ease((lt - 0.22) / 0.3))
        d.text((CW / 2, CH * 0.36 + 210 + dy), e["titulo"], font=FNT(800, 100 if HORIZ else 84), fill=BLANCO + (al,), anchor="mm")
        d.text((CW / 2, CH * 0.36 - 190), "CAPÍTULO", font=FNT(600, 34), fill=GRIS + (al,), anchor="mm")
    return im

# ---------------- render ----------------
def escena(t):
    for i in range(len(E) - 1, -1, -1):
        if t >= ini[i] - (0.25 if i == 0 else 0.12): return i
    return 0
N = int(TOTAL * FPS)
enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", os.path.join(B, "video.mp4")], stdin=subprocess.PIPE)
golpes = [0.05, 0.4] + [ini[i] - 0.12 + 0.02 for i, e in enumerate(E) if e["tipo"] == "capitulo"]
for n in range(N):
    t = n / FPS; i = escena(t); e = E[i]; lt = t - (ini[i] - (0.25 if i == 0 else 0.12))
    fr = fondo.copy()
    fr.alpha_composite(brillo, (int(W / 2 - 450 + 260 * math.sin(t * 0.5)), int(H / 2 - 450 + 300 * math.cos(t * 0.37))))
    if not HORIZ: fr.alpha_composite(cab)
    card = {"intro": lambda: tarjeta_intro(lt), "outro": lambda: tarjeta_outro(lt), "capitulo": lambda: tarjeta_capitulo(e, lt)}.get(e["tipo"], lambda: tarjeta_pantalla(i, lt))().convert("RGBA")
    k = ease(lt / 0.22); esc = 0.93 + 0.07 * k             # entrada de cada plano
    if CALMA and e["tipo"] == "pantalla" and i > 0 and E[i - 1]["tipo"] == "pantalla": esc = 1.0
    card.putalpha(mascara); card.alpha_composite(borde)
    if esc < 0.999:
        card = card.resize((int(CW * esc), int(CH * esc)), Image.BILINEAR)
    ox, oy = CX0 + (CW - card.width) // 2, CY0 + (CH - card.height) // 2
    fr.alpha_composite(sombra, (CX0 - 80, CY0 - 80)); fr.alpha_composite(card, (ox, oy))
    if HORIZ:
        if e["tipo"] != "pantalla": fr.alpha_composite(cab)
        if e["tipo"] == "pantalla" and PAST.get(e["cap"]): fr.alpha_composite(PAST[e["cap"]], (CX0 + 26, CY0 + 22))
    for tz in trozos:                                         # subtítulo activo
        if tz["a"] <= t < tz["b"]:
            p = back((t - tz["a"]) / 0.16) if tz["clave"] else ease((t - tz["a"]) / 0.12)
            s = 0.55 + 0.45 * p; im = tz["img"]
            im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BILINEAR)
            if HORIZ:                                 # fondo oscuro para leer sobre la web blanca
                bg = Image.new("RGBA", (im.width + 20, int(im.height * 0.85)), (0, 0, 0, 0))
                ImageDraw.Draw(bg).rounded_rectangle((0, 0, bg.width - 1, bg.height - 1), 26, fill=(6, 16, 40, 205))
                fr.alpha_composite(bg, (int((W - bg.width) / 2), int(SUB_Y - bg.height / 2 + 4)))
            fr.alpha_composite(im, (int((W - im.width) / 2), int(SUB_Y - im.height / 2)))
            break
    yb = H - 22 if HORIZ else 1866
    d = ImageDraw.Draw(fr); d.rounded_rectangle((60, yb, W - 60, yb + 8), 4, fill=(255, 255, 255, 40))
    d.rounded_rectangle((60, yb, 60 + (W - 120) * min(t / FIN_VOZ, 1), yb + 8), 4, fill=NARANJA)
    temblor = max((1 - (t - g) / 0.3 for g in golpes if 0 <= t - g < 0.3), default=0)
    out = fr.convert("RGB")
    if temblor:
        r = np.random.default_rng(n); out = Image.fromarray(np.roll(np.asarray(out), (int(r.integers(-14, 15) * temblor), int(r.integers(-14, 15) * temblor)), (0, 1)))
    if t < 0.12:                                              # destello inicial
        out = Image.blend(out, Image.new("RGB", (W, H), BLANCO), 1 - t / 0.12)
    enc.stdin.write(out.tobytes())
    if n % 150 == 0: print(f"{n}/{N}", flush=True)
enc.stdin.close(); enc.wait()

# ---------------- sonido ----------------
rng = np.random.default_rng(7)
def whoosh(d=0.38):
    n = int(d * SR); x = rng.standard_normal(n).astype(np.float32); out = np.zeros(n, np.float32); y = 0
    a = np.linspace(0.02, 0.35, n) ** 1.5                     # filtro que se abre: barrido
    for k in range(n): y += a[k] * (x[k] - y); out[k] = y
    env = np.sin(np.linspace(0, math.pi, n)) ** 2
    return out * env * 0.5 / (np.abs(out).max() + 1e-6)
def golpe():
    tt = np.arange(int(0.7 * SR)) / SR
    sub = np.sin(2 * math.pi * (48 + 60 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 5)
    click = rng.standard_normal(len(tt)) * np.exp(-tt * 60) * 0.4
    return (sub + click).astype(np.float32) * 0.8
def pop():
    tt = np.arange(int(0.07 * SR)) / SR
    return (np.sin(2 * math.pi * (700 + 9000 * tt) * tt) * np.exp(-tt * 55) * 0.18).astype(np.float32)
sfx = np.zeros_like(voz)
def pon(s, t):
    a = int(max(t, 0) * SR); sfx[a:a + len(s)] += s[: len(sfx) - a]
for g in golpes: pon(golpe(), g)
for i in range(1, len(E)):
    if not CALMA or E[i]["tipo"] != "pantalla" or E[i - 1]["tipo"] != "pantalla": pon(whoosh(), ini[i] - 0.3)
for tz in trozos:
    if tz["clave"]: pon(pop(), tz["a"])
mezcla = np.clip(voz + sfx * 0.55, -1, 1)
with wave.open(os.path.join(B, "audio.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mezcla * 32767).astype(np.int16).tobytes())
sh("ffmpeg", "-y", "-i", os.path.join(B, "video.mp4"), "-i", os.path.join(B, "audio.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
   "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", SALIDA)
print("hecho", SALIDA, round(TOTAL, 1), "s")

# capítulos para la descripción de YouTube
caps = [(ini[i] - 0.12, e["titulo"]) for i, e in enumerate(E) if e["tipo"] == "capitulo"]
if caps:
    lineas = ["0:00 Intro"] + [f"{int(t // 60)}:{int(t % 60):02d} {n}" for t, n in caps]
    open(os.path.splitext(SALIDA)[0] + "-capitulos.txt", "w").write("\n".join(lineas) + "\n"); print("\n".join(lineas))
