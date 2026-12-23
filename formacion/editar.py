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
B = os.path.join(os.environ.get("TMPDIR", "/tmp"), "obw-edicion", os.path.splitext(os.path.basename(GUION))[0])
os.makedirs(B, exist_ok=True)
W, H, FPS, SR = 1080, 1920, 30, 24000
PIPER = os.path.join(D, "..", "instagram", "scripts", "modelos", "vits-piper-es_ES-davefx-medium", "es_ES-davefx-medium.onnx")
FNT = lambda peso, t: ImageFont.truetype(os.path.join(D, "fuentes", f"PlusJakartaSans-{peso}.ttf"), t)

NAVY, NAVY2, CARD = (6, 16, 40), (12, 30, 72), (18, 36, 78)
NARANJA, BLANCO, GRIS, VERDE = (249, 115, 22), (255, 255, 255), (176, 190, 220), (37, 211, 102)
CX0, CY0, CW, CH = 40, 330, 1000, 1250            # tarjeta de la pantalla (4:5)

ease = lambda x: 1 - (1 - min(max(x, 0.0), 1.0)) ** 3
inout = lambda x: (lambda x: 3 * x * x - 2 * x * x * x)(min(max(x, 0.0), 1.0))
def back(x, c=1.9):
    x = min(max(x, 0.0), 1.0); return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
sh = lambda *a: subprocess.run(a, check=True, capture_output=True)

G = json.load(open(GUION)); E = G["escenas"]

# ---------------- voz ----------------
def leer(p):
    with wave.open(p) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
voces = []
for i, e in enumerate(E):
    v = os.path.join(B, f"v{i}.wav")
    if not os.path.exists(v):
        raw = os.path.join(B, f"raw{i}.wav")
        subprocess.run(["piper", "-m", PIPER, "-c", PIPER + ".json", "--length_scale", "0.86", "--sentence_silence", "0.08", "-f", raw],
                       input=e["texto"].encode(), check=True, capture_output=True)
        sh("ffmpeg", "-y", "-i", raw, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
           "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4dB", "-ar", str(SR), "-ac", "1", v)
    voces.append(leer(v))
HUECO = 0.18
ini, t = [], 0.25                                   # el golpe de la intro va antes de la voz
for v in voces:
    ini.append(t); t += len(v) / SR + HUECO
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
    f = FNT(800, 92)
    while True:
        tam = [f.getlength(x["w"]) for x in tz["ps"]]; esp = f.getlength(" ")
        ancho = sum(tam) + esp * (len(tam) - 1)
        if ancho < 980 or f.size < 50: break
        f = FNT(800, f.size - 6)
    im = Image.new("RGBA", (int(ancho) + 40, f.size + 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = 20
    claves = {norm(c) for c in E[tz["e"]].get("clave", [])}
    for p, a in zip(tz["ps"], tam):
        col = NARANJA if norm(p["w"]) in claves else BLANCO
        d.text((x, 18), p["w"], font=f, fill=col, stroke_width=7, stroke_fill=(5, 10, 25))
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
f = FNT(800, 64); wo = f.getlength("OBRA"); x0 = (W - wo - f.getlength("WEB")) / 2
d.text((x0, 120), "OBRA", font=f, fill=BLANCO); d.text((x0 + wo, 120), "WEB", font=f, fill=NARANJA)
fp = FNT(600, 30); tw = fp.getlength(G["serie"]); d.rounded_rectangle(((W - tw) / 2 - 24, 210, (W + tw) / 2 + 24, 262), 26, outline=(255, 255, 255, 70), width=2)
d.text(((W - tw) / 2, 217), G["serie"], font=fp, fill=GRIS)
mascara = Image.new("L", (CW, CH), 0); ImageDraw.Draw(mascara).rounded_rectangle((0, 0, CW - 1, CH - 1), 36, fill=255)
sombra = Image.new("RGBA", (CW + 160, CH + 160), (0, 0, 0, 0)); ImageDraw.Draw(sombra).rounded_rectangle((80, 100, CW + 80, CH + 100), 40, fill=(0, 0, 0, 150))
sombra = sombra.filter(ImageFilter.GaussianBlur(30))
borde = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); ImageDraw.Draw(borde).rounded_rectangle((0, 0, CW - 1, CH - 1), 36, outline=(255, 255, 255, 60), width=3)

def tarjeta_pantalla(i, lt):
    e = E[i]; a, b = e["pantalla"]; dur = (ini[i + 1] if i + 1 < len(E) else FIN_VOZ) - ini[i]
    src_t = a + (b - a) * min(lt / dur, 1)
    prev = next((E[j]["foco"] for j in range(i - 1, -1, -1) if "foco" in E[j]), e["foco"])
    k = inout(lt / 0.5)
    cx, cy, z = (p + (q - p) * k for p, q in zip(prev, e["foco"]))
    z *= 1 + 0.05 * min(lt / dur, 1)                  # empuje lento
    ch = SH / z; cw = ch * CW / CH
    if cw > SW: cw = SW; ch = cw * CH / CW
    x = min(max(cx * SW - cw / 2, 0), SW - cw); y = min(max(cy * SH - ch / 2, 0), SH - ch)
    return fotograma(src_t).resize((CW, CH), Image.BICUBIC, box=(x, y, x + cw, y + ch))

fondo_intro = fotograma(20.0).resize((CW, CH), Image.BICUBIC, box=(0, 0, SH * CW / CH, SH)).filter(ImageFilter.GaussianBlur(14))
fondo_intro = Image.blend(fondo_intro, Image.new("RGB", (CW, CH), CARD), 0.72)
def tarjeta_intro(lt):
    im = fondo_intro.copy().convert("RGBA"); d = ImageDraw.Draw(im)
    for n, (txt, t0, col) in enumerate(zip(G["titulo"], (0.05, 0.4), (BLANCO, NARANJA))):
        if lt < t0: continue
        s = 1 + 0.9 * (1 - ease((lt - t0) / 0.18)); f = FNT(800, 128)
        capa = Image.new("RGBA", (CW, 200), (0, 0, 0, 0)); ImageDraw.Draw(capa).text((CW / 2, 100), txt, font=f, fill=col, anchor="mm", stroke_width=4, stroke_fill=(5, 10, 25))
        if s != 1: capa = capa.resize((int(CW * s), int(200 * s)), Image.BILINEAR)
        capa.putalpha(capa.getchannel("A").point(lambda v: int(v * min(1, (lt - t0) / 0.08))))
        im.alpha_composite(capa, (int((CW - capa.width) / 2), int(430 + n * 170 - (capa.height - 200) / 2)))
    if lt > 0.9:
        f = FNT(600, 44); al = int(255 * ease((lt - 0.9) / 0.3))
        d.text((CW / 2, 860), "Sin pedirnos nada", font=f, fill=GRIS + (al,), anchor="mm")
    return im
def tarjeta_outro(lt):
    im = Image.new("RGBA", (CW, CH), CARD + (255,)); s = back(lt / 0.45)
    f = FNT(800, 150); wo = f.getlength("OBRA"); wt = wo + f.getlength("WEB")
    capa = Image.new("RGBA", (int(wt) + 20, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(capa)
    d.text((10, 10), "OBRA", font=f, fill=BLANCO); d.text((10 + wo, 10), "WEB", font=f, fill=NARANJA)
    if s > 0.02:
        c2 = capa.resize((max(1, int(capa.width * s)), max(1, int(capa.height * s))), Image.BILINEAR)
        im.alpha_composite(c2, (int((CW - c2.width) / 2), int(420 - c2.height / 2)))
    d = ImageDraw.Draw(im); al = int(255 * ease((lt - 0.5) / 0.3))
    d.text((CW / 2, 640), "¿Dudas? Escríbenos", font=FNT(600, 50), fill=GRIS + (al,), anchor="mm")
    if lt > 0.8:
        k = back((lt - 0.8) / 0.4); bw, bh = 640 * k, 120 * k
        d.rounded_rectangle((CW / 2 - bw / 2, 790 - bh / 2, CW / 2 + bw / 2, 790 + bh / 2), 60, fill=VERDE)
        if k > 0.9: d.text((CW / 2, 790), "WhatsApp 641 409 181", font=FNT(800, 46), fill=BLANCO, anchor="mm")
    return im

# ---------------- render ----------------
def escena(t):
    for i in range(len(E) - 1, -1, -1):
        if t >= ini[i] - (0.25 if i == 0 else 0.12): return i
    return 0
N = int(TOTAL * FPS)
enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", os.path.join(B, "video.mp4")], stdin=subprocess.PIPE)
golpes = [0.05, 0.4]
for n in range(N):
    t = n / FPS; i = escena(t); e = E[i]; lt = t - (ini[i] - (0.25 if i == 0 else 0.12))
    fr = fondo.copy()
    fr.alpha_composite(brillo, (int(W / 2 - 450 + 260 * math.sin(t * 0.5)), int(H / 2 - 450 + 300 * math.cos(t * 0.37))))
    fr.alpha_composite(cab)
    card = {"intro": lambda: tarjeta_intro(lt), "outro": lambda: tarjeta_outro(lt)}.get(e["tipo"], lambda: tarjeta_pantalla(i, lt))().convert("RGBA")
    k = ease(lt / 0.22); esc = 0.93 + 0.07 * k             # entrada de cada plano
    card.putalpha(mascara); card.alpha_composite(borde)
    if esc < 0.999:
        card = card.resize((int(CW * esc), int(CH * esc)), Image.BILINEAR)
    ox, oy = CX0 + (CW - card.width) // 2, CY0 + (CH - card.height) // 2
    fr.alpha_composite(sombra, (CX0 - 80, CY0 - 80)); fr.alpha_composite(card, (ox, oy))
    for tz in trozos:                                         # subtítulo activo
        if tz["a"] <= t < tz["b"]:
            p = back((t - tz["a"]) / 0.16) if tz["clave"] else ease((t - tz["a"]) / 0.12)
            s = 0.55 + 0.45 * p; im = tz["img"]
            im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BILINEAR)
            fr.alpha_composite(im, (int((W - im.width) / 2), int(1700 - im.height / 2)))
            break
    d = ImageDraw.Draw(fr); d.rounded_rectangle((60, 1866, W - 60, 1876), 5, fill=(255, 255, 255, 40))
    d.rounded_rectangle((60, 1866, 60 + (W - 120) * min(t / FIN_VOZ, 1), 1876), 5, fill=NARANJA)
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
for i in range(1, len(E)): pon(whoosh(), ini[i] - 0.3)
for tz in trozos:
    if tz["clave"]: pon(pop(), tz["a"])
mezcla = np.clip(voz + sfx * 0.55, -1, 1)
with wave.open(os.path.join(B, "audio.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mezcla * 32767).astype(np.int16).tobytes())
sh("ffmpeg", "-y", "-i", os.path.join(B, "video.mp4"), "-i", os.path.join(B, "audio.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
   "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", SALIDA)
print("hecho", SALIDA, round(TOTAL, 1), "s")
