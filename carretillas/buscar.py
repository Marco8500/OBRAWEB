#!/usr/bin/env python3
"""Busca en los códigos ya convertidos, sin IA (sirve para comprobar la conversión).

Uso:  python3 buscar.py "no levanta la horquilla y pita"
      python3 buscar.py --modelo linde-e20 "E-217"
"""
import json, re, sys, unicodedata
from pathlib import Path

SALIDA = Path(__file__).resolve().parent / "salida"
VACIAS = set("el la los las un una de del en y o que se no con por para al a es su lo le me mi hay muy pero tiene".split())


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def palabras(s):
    return {p[:6] for p in re.findall(r"[a-z0-9]+", norm(s)) if p not in VACIAS and len(p) > 2}


def main():
    args, modelo = sys.argv[1:], None
    if args[:1] == ["--modelo"]:
        modelo, args = args[1], args[2:]
    consulta = " ".join(args)
    if not consulta:
        sys.exit(__doc__)
    fichas = []
    for j in SALIDA.glob("*/codigos.json"):
        if not modelo or j.parent.name == modelo:
            fichas += json.loads(j.read_text(encoding="utf-8"))
    q = palabras(consulta)
    cod_q = {re.sub(r"[-\s]", "", c).upper() for c in re.findall(r"[A-Za-z]{0,4}[-\s]?\d{1,5}(?:[.\-/]\d+)?", consulta)}
    res = []
    for f in fichas:
        p = len(q & palabras(f["titulo"] + " " + f["texto"])) + 3 * len(q & palabras(f["titulo"]))
        if re.sub(r"[-\s]", "", f["codigo"]).upper() in cod_q:
            p += 100
        if p:
            res.append((p, f))
    for p, f in sorted(res, key=lambda x: -x[0])[:3]:
        print(f"\n=== {f['modelo']} · código {f['codigo']} — {f['titulo']}  ({f['archivo']}, pág. {f['pagina']})")
        print(f["texto"][:1500])
    if not res:
        print("No encuentro nada parecido. Prueba con otras palabras o con el código exacto.")


main()
