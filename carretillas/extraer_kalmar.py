#!/usr/bin/env python3
"""Fichas de códigos de error de Kalmar (probado con la DCF 80-100).

Lee del manual de taller (Workshop Manual) la sección "D Error codes" (tablas de
motor, caja de cambios y sistema de control) y la sección 8.4 (menús de
diagnóstico), y del manual del operador el nivel de cada código (STOP, WARNING...).

Uso:
  python3 extraer_kalmar.py MODELO TALLER.pdf [OPERADOR.pdf]
  python3 extraer_kalmar.py kalmar-dcf80-100 "manuales/kalmar-dcf80-100/Manual de Taller DCF 80-100 GB.pdf" \
          "manuales/kalmar-dcf80-100/Manual de Operador DCF 80-100 GB.pdf"

Deja en salida/MODELO/: codigos.json, codigos.md y menus-diagnostico.md.
Los PDF solo se leen si permiten copiar texto (se comprueba y se para si no).
"""
import json, re, sys
from pathlib import Path

import pymupdf

SISTEMAS = {"1 Engine – Engine": "Motor",
            "2 Transmission – Transmission": "Caja de cambios",
            "8 Control system – Control system": "Sistema de control"}
CAMPOS = {"description": "Qué pasa", "limitation": "Qué deja de funcionar",
          "action": "Qué revisar", "connections and components": "Conexiones y componentes",
          "diagnostic menu": "Menú de diagnóstico", "group": "Grupo del manual"}
NIVELES = {"STOP": "STOP (parar la máquina)", "WARNING": "AVISO (reparar al acabar el turno)",
           "INFORMATION": "INFORMACIÓN", "SERVICE": "SERVICIO"}


def abre(ruta):
    doc = pymupdf.open(ruta)
    if doc.needs_pass:
        sys.exit(f"{ruta}: pide contraseña para abrirse. No se toca.")
    if doc.is_encrypted and not doc.permissions & pymupdf.PDF_PERM_COPY:
        sys.exit(f"{ruta}: no permite copiar texto. No se toca.")
    return doc


def limpia(s):
    return re.sub(r"\s+", " ", re.sub(r"-\n(?=[a-z])", "", s or "")).strip()


def codigos(doc):
    fichas = []
    for i, pag in enumerate(doc):
        txt = pag.get_text()
        if not re.search(r"\bD:\d+\b", txt):
            continue
        sis = next((v for k, v in SISTEMAS.items() if k in txt), None)
        if not sis:
            continue
        for t in pag.find_tables().tables:
            filas = t.extract()
            cab = [limpia(h).lower() for h in filas[0]]
            if "description" not in cab or cab[0] == "fmi":
                continue
            for f in filas[1:]:
                f = [limpia(x) for x in f]
                cod = f[0]
                if cod.lower() in ("code", "display"):
                    continue
                if not cod:  # la fila sigue de la anterior
                    if fichas and any(f[1:]):
                        for j, h in enumerate(cab):
                            if j and h in CAMPOS and j < len(f) and f[j]:
                                fichas[-1][h] = (fichas[-1].get(h, "") + " " + f[j]).strip()
                    continue
                # los códigos XX/YY al principio del sistema de control son aún de la caja
                s = "Caja de cambios" if sis == "Sistema de control" and "/" in cod else sis
                ficha = {"sistema": s, "codigo": cod.replace(" ", ""), "pagina_pdf": i + 1}
                if s == "Motor" and len(f) > 1 and cab[1] == "" and f[1]:
                    ficha["codigo_proveedor"] = f[1].replace(" ", "")
                for j, h in enumerate(cab):
                    if j and h in CAMPOS and j < len(f):
                        ficha[h] = f[j]
                fichas.append(ficha)
    return fichas


def menus(doc):
    texto = "".join(f"\n<<PAG {i + 1}>>\n" + p.get_text(sort=True) for i, p in enumerate(doc))
    cabs = list(re.finditer(r"^\s*(8\.4\.\d+\.\d+)\s+([A-Z][A-Z/\- ]+?), menu (\d+)\s*$", texto, re.M))
    res = {}
    for a, b in zip(cabs, cabs[1:] + [None]):
        clave = f"{a.group(2).strip()}, menu {a.group(3)}"
        cuerpo = texto[a.end(): b.start() if b else a.end() + 3000]
        cuerpo = re.sub(r"<<PAG \d+>>|Workshop Manual DCF[^\n]*|VDCF\S+", "", cuerpo)
        cuerpo = re.sub(r"\n\s*\n+", "\n", cuerpo).strip()
        pag = re.findall(r"<<PAG (\d+)>>", texto[: a.start()])[-1]
        if len(cuerpo) > len(res.get(clave, {}).get("texto", "")):
            res[clave] = {"apartado": a.group(1), "pagina_pdf": int(pag), "texto": cuerpo}
    return res


def niveles(doc):
    texto = "\n".join(p.get_text(sort=True) for p in doc)
    out = {}
    for m in re.finditer(r"^\s{0,6}(\d{1,6}(?:/\d{1,3})?)\s{2,}.+?\s{2,}(WARNING|STOP|INFORMATION|SERVICE)\s*$", texto, re.M):
        out.setdefault(m.group(1), m.group(2))
    return out


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    modelo, taller = sys.argv[1], sys.argv[2]
    doc = abre(taller)
    fichas, mn = codigos(doc), menus(doc)
    nv = niveles(abre(sys.argv[3])) if len(sys.argv) > 3 else {}
    for f in fichas:
        if f["codigo"] in nv:
            f["nivel"] = NIVELES[nv[f["codigo"]]]
        m = re.match(r"([A-Z/]+),\s*menu\s*(\d+)", f.get("diagnostic menu", ""))
        if m and f"{m.group(1)}, menu {m.group(2)}" in mn:
            f["menu_pagina_pdf"] = mn[f"{m.group(1)}, menu {m.group(2)}"]["pagina_pdf"]
    out = Path(__file__).resolve().parent / "salida" / modelo
    out.mkdir(parents=True, exist_ok=True)
    (out / "codigos.json").write_text(json.dumps(fichas, ensure_ascii=False, indent=1), encoding="utf-8")
    nombre = Path(taller).name
    md = [f"# Códigos de error — {modelo}\n\nFuente: {nombre}, sección D Error codes (texto original en inglés).\n"]
    for f in fichas:
        md.append(f"\n## {modelo} · {f['sistema']} · código {f['codigo']}\n")
        if f.get("codigo_proveedor"):
            md.append(f"- Código del fabricante del motor: {f['codigo_proveedor']}\n")
        if f.get("nivel"):
            md.append(f"- Nivel: {f['nivel']}\n")
        for k, etiqueta in CAMPOS.items():
            if f.get(k):
                md.append(f"- {etiqueta}: {f[k]}\n")
        md.append(f"- Página del PDF: {f['pagina_pdf']}"
                  + (f" (menú de diagnóstico en la página {f['menu_pagina_pdf']})" if f.get("menu_pagina_pdf") else "") + "\n")
    (out / "codigos.md").write_text("".join(md), encoding="utf-8")
    mm = [f"# Menús de diagnóstico — {modelo}\n\nFuente: {nombre}, sección 8.4.\n"]
    for k, v in sorted(mn.items(), key=lambda x: [int(n) for n in x[1]["apartado"].split(".")]):
        mm.append(f"\n## {k} ({v['apartado']}, página {v['pagina_pdf']})\n\n```\n{v['texto']}\n```\n")
    (out / "menus-diagnostico.md").write_text("".join(mm), encoding="utf-8")
    from collections import Counter
    print(f"{modelo}: {len(fichas)} códigos {dict(Counter(f['sistema'] for f in fichas))}, "
          f"{len(mn)} menús, {sum('nivel' in f for f in fichas)} con nivel -> salida/{modelo}/")


if __name__ == "__main__":
    main()
