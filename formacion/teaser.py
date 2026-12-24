"""Teaser sin voz (~27 s) de los cursos incluidos, estilo lanzamiento de producto.
Usa trozos reales de las grabaciones de los tres cursos.
Uso: python3 -I teaser.py salida.mp4  (rutas de las grabaciones en FUENTES, abajo)"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = sys.argv[1]
S = os.environ.get("CURSOS", "/tmp/claude-0/s/062080432372/scratchpad")
FNT = lambda w, t: ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), "fuentes", f"PlusJakartaSans-{w}.ttf"), t)
W, H, FPS = 1920, 1080, 30
NAVY, NAR, BL, GRIS = (11, 25, 44), (249, 115, 22), (255, 255, 255), (169, 182, 200)

def marca(d, n):
    M = json.load(open(os.path.join(S, d, "marcas-video.json"))); o = [m["n"] for m in M]
    return M[o.index(n)]["t"]
def fuente(d):
    c = os.path.join(S, d, "crudo"); return os.path.join(c, sorted(os.listdir(c))[0])

# (carpeta, paso, desde, segundos, centro x, centro y, ancho inicial, ancho final)
CLIPS = {
    1: [("curso", "escribe", 0.4, 3.6, 520, 420, 1300, 1040), ("curso", "movil2", 1.0, 3.6, 795, 560, 1500, 1250)],
    2: [("c-area", "a-msg", 0.8, 3.6, 930, 430, 1300, 1080), ("c-area", "a-nfc", 0.4, 3.6, 960, 400, 1420, 1220)],
    3: [("c-asistente", "s-p1", 1.0, 3.0, 1560, 520, 1000, 900), ("c-asistente", "s-r1", 0.2, 4.2, 1560, 430, 900, 820)],
}
CURSOS = {1: ("Cambia tu web tú solo", "Curso del editor · 15 capítulos"),
          2: ("Tu área de cliente", "Reseñas, código QR y placa NFC"),
          3: ("Tu asistente virtual", "Qué contesta y cómo cambiarlo")}

def frames(d, paso, desde, dur, cx, cy, w0, w1):
    t = marca(d, paso) + desde
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", fuente(d), "-t", f"{dur:.2f}", "-vf", f"fps={FPS},scale=1920:1080",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    n = int(dur * FPS)
    for i in range(n):
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        im = Image.frombuffer("RGB", (W, H), b)
        k = i / max(1, n - 1); k = k * k * (3 - 2 * k)
        cw = w0 + (w1 - w0) * k; ch = cw * 9 / 16
        x = min(max(cx - cw / 2, 0), W - cw); y = min(max(cy - ch / 2, 0), H - ch)
        yield im.crop((int(x), int(y), int(x + cw), int(y + ch)))
    p.stdout.close(); p.wait()

def ease(k): k = min(max(k, 0), 1); return 1 - (1 - k) ** 3
def fondo():
    a = np.zeros((H, W, 3), np.float32); a[:] = NAVY
    yy, xx = np.mgrid[0:H, 0:W]
    g = np.exp(-(((xx - 260) / 900) ** 2 + ((yy - 80) / 600) ** 2)) * 0.22
    a += g[..., None] * (np.array(NAR) - np.array(NAVY))
    g2 = np.exp(-(((xx - 1700) / 800) ** 2 + ((yy - 1050) / 500) ** 2)) * 0.10
    a += g2[..., None] * (np.array(NAR) - np.array(NAVY))
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
FONDO = fondo()

def texto(d, xy, t, f, col, alfa=1.0):
    if alfa <= 0: return
    c = tuple(int(NAVY[i] + (col[i] - NAVY[i]) * alfa) for i in range(3)); d.text(xy, t, font=f, fill=c)

CW, CH, CX, CY = 1100, 619, 700, 231   # pantalla
SOMBRA = Image.new("L", (CW + 160, CH + 160), 0); ImageDraw.Draw(SOMBRA).rounded_rectangle((80, 100, CW + 80, CH + 100), 28, fill=150); SOMBRA = SOMBRA.filter(ImageFilter.GaussianBlur(36))
MASC = Image.new("L", (CW, CH), 0); ImageDraw.Draw(MASC).rounded_rectangle((0, 0, CW - 1, CH - 1), 22, fill=255)

def pantalla(lienzo, im, k_in, k_out):
    """Pega la captura en una tarjeta redondeada que entra desde abajo y sale hacia arriba."""
    e = ease(k_in); s = ease(k_out)
    dy = int((1 - e) * 140 - s * 120); a = min(e, 1 - s)
    if a <= 0: return
    sc = 0.94 + 0.06 * e
    w, h = int(CW * sc), int(CH * sc); x, y = CX + (CW - w) // 2, CY + (CH - h) // 2 + dy
    im = im.resize((w, h), Image.LANCZOS); m = MASC.resize((w, h))
    if a < 1: m = m.point(lambda v: int(v * a))
    sh = SOMBRA.resize((w + 160, h + 160)).point(lambda v: int(v * a))
    lienzo.paste((0, 0, 0), (x - 80, y - 80), sh)
    borde = Image.new("RGB", (w + 4, h + 4), (40, 56, 80)); bm = MASC.resize((w + 4, h + 4)).point(lambda v: int(v * a))
    lienzo.paste(borde, (x - 2, y - 2), bm)
    lienzo.paste(im, (x, y), m)

ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                       "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
def sacar(im): ff.stdin.write(im.tobytes())

F_CEJA, F_GRANDE, F_MED, F_N, F_T, F_SUB = FNT(800, 30), FNT(800, 150), FNT(600, 64), FNT(800, 220), FNT(800, 64), FNT(600, 34)

def centrado(d, y, t, f, col, alfa, dy=0):
    w = d.textlength(t, font=f); texto(d, ((W - w) / 2, y + dy), t, f, col, alfa)

# 1) apertura (3,2 s)
n = int(3.2 * FPS)
for i in range(n):
    s = i / FPS; im = FONDO.copy(); d = ImageDraw.Draw(im)
    out = ease((s - 2.8) / 0.4)
    a1 = ease(s / 0.5) * (1 - out); a2 = ease((s - 0.35) / 0.6) * (1 - out); a3 = ease((s - 0.8) / 0.6) * (1 - out)
    centrado(d, 330, "INCLUIDO EN TU WEB", F_CEJA, NAR, a1, int((1 - ease(s / 0.5)) * 20))
    centrado(d, 390, "3 cursos en vídeo", F_GRANDE, BL, a2, int((1 - ease((s - 0.35) / 0.6)) * 50) - int(out * 40))
    centrado(d, 590, "para que tu web la manejes tú", F_MED, GRIS, a3, int((1 - ease((s - 0.8) / 0.6)) * 30))
    sacar(im)

# 2) un bloque por curso (~7,2 s cada uno)
for c in (1, 2, 3):
    lista = []
    for clip in CLIPS[c]: lista += list(frames(*clip))
    n = len(lista); tit, sub = CURSOS[c]
    for i, fr in enumerate(lista):
        s = i / FPS; dur = n / FPS
        im = FONDO.copy(); d = ImageDraw.Draw(im)
        out = (s - (dur - 0.45)) / 0.45
        a = ease(s / 0.5) * (1 - ease(out))
        dx = int((1 - ease(s / 0.6)) * -60)
        texto(d, (120 + dx, 230), f"0{c}", F_N, NAR, a)
        texto(d, (128 + dx, 500), tit if len(tit) < 14 else tit.split(" ", 2)[0] + " " + tit.split(" ", 2)[1], F_T, BL, ease((s - 0.15) / 0.5) * (1 - ease(out)))
        if len(tit) >= 14: texto(d, (128 + dx, 572), tit.split(" ", 2)[2], F_T, BL, ease((s - 0.2) / 0.5) * (1 - ease(out)))
        texto(d, (128 + dx, 672), sub, F_SUB, GRIS, ease((s - 0.35) / 0.5) * (1 - ease(out)))
        # barra de progreso del curso
        d.rounded_rectangle((128 + dx, 760, 128 + dx + 420, 766), 3, fill=(36, 52, 76))
        d.rounded_rectangle((128 + dx, 760, 128 + dx + int(420 * min(1, s / dur)), 766), 3, fill=NAR)
        pantalla(im, fr, (s - 0.1) / 0.6, out)
        sacar(im)

# 3) cierre (4,2 s)
logo_f = FNT(800, 96)
n = int(4.2 * FPS)
for i in range(n):
    s = i / FPS; im = FONDO.copy(); d = ImageDraw.Draw(im)
    a1 = ease(s / 0.5); a2 = ease((s - 0.4) / 0.5); a3 = ease((s - 1.1) / 0.6)
    centrado(d, 300, "Paso a paso. Sin tecnicismos.", F_T, BL, a1, int((1 - a1) * 40))
    centrado(d, 395, "Incluidos en tu web, por el mismo precio.", F_SUB, GRIS, a2, int((1 - a2) * 30))
    w1 = d.textlength("OBRA", font=logo_f); w2 = d.textlength("WEB", font=logo_f); x = (W - w1 - w2) / 2; y = 560 + int((1 - a3) * 30)
    texto(d, (x, y), "OBRA", logo_f, BL, a3); texto(d, (x + w1, y), "WEB", logo_f, NAR, a3)
    sacar(im)

ff.stdin.close(); ff.wait()
print("hecho", OUT)
