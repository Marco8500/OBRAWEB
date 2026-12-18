#!/usr/bin/env python3
"""Pasa los PDF de manuales/<modelo>/ a texto y saca la lista de códigos de error.

Uso:  python3 convertir.py            (todos los modelos)
      python3 convertir.py linde-e20  (solo uno)

Por cada modelo deja en salida/<modelo>/:
  texto-completo.md  todo el texto, con "Página N" para poder comprobarlo
  codigos.md         una ficha por código: qué es, causas y procedimiento
  codigos.json       lo mismo, para la búsqueda y la IA
y avisa de las páginas sin texto (escaneadas: hacen falta OCR).
"""
import json, re, subprocess, sys, unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
MANUALES, SALIDA = RAIZ / "manuales", RAIZ / "salida"

# Formas típicas de código al principio de línea:
#   E123  E-123  F12  AL 45  ERR 101  2.15  4-12  "Error 23"  "Código 2.15"  "Fault code 45"
CODIGO = re.compile(
    r"""^\s*(?:(?:c[oó]digo|code|error|err|fault(?:\s+code)?|fallo|alarma?|al|dtc)\s*[:.#nº°-]*\s*)?
        (?P<cod>[A-Z]{0,4}[-\s]?\d{1,5}(?:[.\-/]\d{1,4})?)
        \s*(?:[:\-–—.)\]|]\s*|\s{2,}|\t)(?P<resto>\S.*)?$""",
    re.I | re.X,
)
SECCIONES = {
    "causas": re.compile(r"^\s*(causas?( posibles?)?|posibles? causas?|cause|possible causes?)\b[:\s]*", re.I),
    "procedimiento": re.compile(r"^\s*(procedimiento|soluci[oó]n|remedio|reparaci[oó]n|acci[oó]n|comprobaci[oó]n|verificaci[oó]n|remedy|action|troubleshooting|check)\b[:\s]*", re.I),
}


def paginas(pdf: Path):
    try:
        import pymupdf
        with pymupdf.open(pdf) as doc:
            return [p.get_text("text", sort=True) for p in doc]
    except ImportError:
        txt = subprocess.run(["pdftotext", "-layout", str(pdf), "-"],
                             capture_output=True, text=True, check=True).stdout
        return txt.split("\f")


def limpia(s):
    return re.sub(r"[ \t]+", " ", s).strip()


def es_codigo(linea):
    m = CODIGO.match(linea)
    if not m:
        return None
    cod = m["cod"].replace(" ", "").upper()
    resto = limpia(m["resto"] or "")
    # Descartar números de página, años, medidas y pasos sueltos ("1. Quitar...")
    if re.fullmatch(r"\d{1,2}", cod) and not re.match(r"^\s*(c[oó]digo|code|error|err|fault|fallo|alarma?|al|dtc)", linea, re.I):
        return None
    if re.fullmatch(r"(19|20)\d\d", cod) or re.match(r"^(v|mm|bar|a|w|kg|%|°c)\b", resto, re.I):
        return None
    if not re.search(r"\d", cod):
        return None
    return cod, resto


def extrae_codigos(pags, modelo, archivo):
    fichas, actual = [], None
    for n, texto in enumerate(pags, 1):
        for linea in texto.splitlines():
            if not linea.strip():
                continue
            hallado = es_codigo(linea)
            if hallado:
                cod, titulo = hallado
                actual = {"modelo": modelo, "archivo": archivo, "pagina": n,
                          "codigo": cod, "titulo": titulo, "texto": []}
                fichas.append(actual)
            elif actual:
                actual["texto"].append(limpia(linea))
    for f in fichas:
        f["texto"] = "\n".join(f["texto"]).strip()
        partes, sec = {"descripcion": []}, "descripcion"
        for l in f["texto"].splitlines():
            for nombre, rx in SECCIONES.items():
                if rx.match(l):
                    sec, l = nombre, rx.sub("", l)
                    break
            partes.setdefault(sec, []).append(l)
        for k, v in partes.items():
            f[k] = "\n".join(x for x in v if x).strip()
    # Solo fichas con algo de contenido (evita índices y tablas de contenido)
    return [f for f in fichas if f["titulo"] or len(f["texto"]) > 20]


def convierte(dir_modelo: Path):
    modelo = dir_modelo.name
    pdfs = sorted(dir_modelo.glob("*.pdf")) + sorted(dir_modelo.glob("*.PDF"))
    if not pdfs:
        return
    out = SALIDA / modelo
    out.mkdir(parents=True, exist_ok=True)
    completo, todas, sin_texto = [f"# {modelo}\n"], [], []
    for pdf in pdfs:
        pags = paginas(pdf)
        completo.append(f"\n## {pdf.name}\n")
        for n, t in enumerate(pags, 1):
            if len(t.strip()) < 15:
                sin_texto.append(f"{pdf.name} p.{n}")
            completo.append(f"\n### Página {n}\n\n{t.strip()}\n")
        todas += extrae_codigos(pags, modelo, pdf.name)
    (out / "texto-completo.md").write_text("".join(completo), encoding="utf-8")
    (out / "codigos.json").write_text(json.dumps(todas, ensure_ascii=False, indent=1), encoding="utf-8")
    md = [f"# Códigos de error — {modelo}\n"]
    for f in todas:
        md.append(f"\n## {modelo} · código {f['codigo']} — {f['titulo']}\n"
                  f"Fuente: {f['archivo']}, página {f['pagina']}\n\n{f['texto']}\n")
    (out / "codigos.md").write_text("".join(md), encoding="utf-8")
    print(f"{modelo}: {len(pdfs)} PDF, {len(todas)} códigos -> salida/{modelo}/")
    if sin_texto:
        print(f"  ATENCIÓN: {len(sin_texto)} páginas sin texto (escaneadas, necesitan OCR): "
              + ", ".join(sin_texto[:10]) + (" ..." if len(sin_texto) > 10 else ""))


if __name__ == "__main__":
    elegidos = sys.argv[1:]
    dirs = [d for d in sorted(MANUALES.iterdir()) if d.is_dir() and (not elegidos or d.name in elegidos)]
    if not dirs:
        sys.exit("No hay carpetas de modelos en manuales/ (ver manuales/LEEME.txt)")
    for d in dirs:
        convierte(d)
