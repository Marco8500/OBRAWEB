# Asistente de averías de carretillas

Convierte los PDF de diagnosis de cada modelo en fichas de texto (código de error → causas → procedimiento, con página) para que una IA abierta las lea y conteste qué hacer cuando se le describe una avería.

> **Los manuales y lo que sale de ellos no se suben a este repo, que es público** (tienen copyright del fabricante). `manuales/` y `salida/` están en `.gitignore`.

## 1. Poner los PDF

Una carpeta por modelo dentro de `manuales/` (nombre en minúsculas, sin espacios):

```
manuales/linde-e20/codigos-error.pdf
manuales/toyota-8fbe/diagnosis.pdf
```

## 2. Convertir

```sh
pip install pymupdf          # una vez (si no, usa pdftotext)
python3 convertir.py         # o: python3 convertir.py linde-e20
```

Sale en `salida/<modelo>/`: `codigos.md` (fichas), `codigos.json` y `texto-completo.md`. Si avisa de páginas sin texto, el PDF está escaneado y hay que pasarle OCR primero.

**Revisar siempre** `codigos.md` con unas cuantas averías conocidas: cada marca escribe los códigos a su manera y puede que haya que ajustar el patrón `CODIGO` de `convertir.py`.

## 3. Comprobar sin IA

```sh
python3 buscar.py --modelo linde-e20 "E-217"
python3 buscar.py "no sube la horquilla"
```

Solo busca palabras iguales; los sinónimos ("pita" / "zumbador") los entiende la IA del paso 4.

## 4. La IA (gratis, en el PC del taller, sin internet)

1. Instalar **Ollama** (ollama.com) y descargar un modelo, p. ej. `ollama pull qwen2.5:7b` (va bien en un PC con 16 GB de RAM).
2. Instalar **AnythingLLM** (versión escritorio) y elegir Ollama como proveedor.
3. Crear un espacio de trabajo por marca o uno para todo, subir los `codigos.md` (y si hace falta `texto-completo.md`) de `salida/`.
4. Pegar `instrucciones-ia.md` como prompt del sistema.
5. Preguntar: *"Linde E20, no sube la horquilla y pita"*.
