"""Genera una versión solo texto (negro, sin imágenes ni colores) del informe."""
import re, sys, os
from bs4 import BeautifulSoup, NavigableString
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH

SRC, OUT = sys.argv[1], sys.argv[2]
CAPT = '--capturas' in sys.argv[3:]
BASE = os.path.dirname(os.path.abspath(SRC))
CAPT_RE = re.compile(r'(tmview|oepm|gp_|euipo|ep3741268|es1173533|eud0037)')
soup = BeautifulSoup(open(SRC, encoding='utf-8'), 'html.parser')
for t in soup(['style', 'script', 'svg']): t.decompose()
for im in soup('img'):
    src = im.get('src', '')
    if CAPT and CAPT_RE.search(src):
        im.name = 'capimg'; im.attrs = {'src': src}
    else:
        im.decompose()
for br in soup.find_all('br'): br.replace_with('\n')
for b in soup.select('.icons strong'): b.append(': ')
for sp in soup.find_all('span', class_='num'): sp.replace_with(sp.get_text(strip=True) + '. ')
for cls, label in [('front', 'Etiqueta colgante · cara frontal'), ('back', 'Etiqueta colgante · reverso')]:
    el = soup.select_one('.collar.' + cls)
    if el:
        h = soup.new_tag('h3'); h.string = label; el.insert_before(h)

BLACK = RGBColor(0, 0, 0)
doc = Document()
for sec in doc.sections:
    sec.top_margin = sec.bottom_margin = Cm(2.5); sec.left_margin = sec.right_margin = Cm(2.5)
st = doc.styles['Normal']; st.font.name = 'Arial'; st.font.size = Pt(11); st.font.color.rgb = BLACK
st.paragraph_format.space_after = Pt(6)
for name, size in [('Title', 22), ('Heading 1', 16), ('Heading 2', 13), ('Heading 3', 11.5)]:
    s = doc.styles[name]; s.font.name = 'Arial'; s.font.size = Pt(size); s.font.color.rgb = BLACK; s.font.bold = True; s.font.italic = False
    rpr = s.element.get_or_add_rPr()
    for tag in rpr.findall('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}rFonts'): rpr.remove(tag)
    s.font.name = 'Arial'
for name in ['List Bullet']:
    doc.styles[name].font.name = 'Arial'; doc.styles[name].font.size = Pt(11)

def clean(s):
    if not CAPT: s = s.replace('Anexos: capturas de las búsquedas y registros', 'Anexos: búsquedas y registros consultados (las capturas están en el informe completo)')
    s = s.replace('queda señalado en rojo como', 'queda señalado como').replace('Lo que está en rojo está pendiente', 'Lo marcado como pendiente está pendiente')
    lines = [re.sub(r'\s+', ' ', l).strip() for l in s.split('\n')]
    return '\n'.join(l for l in lines if l)

def text(el):
    s = el.get_text('') if not isinstance(el, NavigableString) else str(el)
    return clean(s)

def para(s, bold_prefix=None, style=None):
    if not s and not bold_prefix: return
    p = doc.add_paragraph(style=style)
    if bold_prefix:
        r = p.add_run(bold_prefix); r.bold = True
        if s: p.add_run(' ' + s)
    else:
        p.add_run(s)
    return p

BLOCKS = {'capimg', 'div', 'p', 'ul', 'ol', 'table', 'h1', 'h2', 'h3', 'h4', 'figure', 'section'}
in_annex = False

def picture(src):
    path = os.path.join(BASE, src)
    small = re.search(r'(ep3741268_fig2|es1173533_dibujos|es1173533_portada|eud0037)', src)
    doc.add_picture(path, width=Cm(6 if small else 15))
    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER

def table(tb):
    rows = tb.find_all('tr')
    if not rows: return
    head = [text(c) for c in rows[0].find_all(['th', 'td'])]
    has_head = rows[0].find('th') is not None
    body = rows[1:] if has_head else rows
    for r in body:
        cells = [text(c) for c in r.find_all(['th', 'td'])]
        if not cells: continue
        para('', bold_prefix=cells[0])
        imgs = [im['src'] for im in r.find_all('capimg')]
        if imgs:
            for src in imgs: picture(src)
            continue
        for i, c in enumerate(cells[1:], 1):
            if not c: continue
            h = head[i] if has_head and i < len(head) else ''
            p = doc.add_paragraph(style='List Bullet')
            if h:
                r = p.add_run(h + ': '); r.bold = True
            p.add_run(c)

def walk(el):
    global in_annex
    buf = []
    def flush():
        t = clean(''.join(buf)); buf.clear()
        for line in t.split('\n'):
            if line: para(line)
    for c in el.children:
        if isinstance(c, NavigableString):
            buf.append(str(c)); continue
        n, cls = c.name, c.get('class', [])
        is_block = n in BLOCKS and not (n in ('div', 'section') and not any(d.name in BLOCKS for d in c.find_all(True)) and False)
        if n not in BLOCKS:
            buf.append(c.get_text('')); continue
        flush()
        if n in ('h1', 'h2', 'h3', 'h4'):
            lvl = {'h1': 1, 'h2': 2, 'h3': 3, 'h4': 3}[n]
            t = text(c)
            if t.startswith('Anexos'): in_annex = True
            doc.add_heading(t, level=lvl)
        elif 'blockhead' in cls:
            num = c.find(class_='n'); tt = c.find(class_='t'); ss = c.find(class_='s')
            doc.add_heading(f"{text(num)}. {text(tt)}" if num else text(c), level=1)
            if ss: para(text(ss))
        elif 'toc' in cls or 'wave' in cls:
            continue
        elif n == 'capimg':
            picture(c['src'])
        elif n == 'figure':
            ims = c.find_all('capimg')
            for im in ims: picture(im['src'])
            if in_annex or ims:
                cap = c.find('figcaption'); para(text(cap) if cap else text(c))
        elif n == 'table':
            table(c)
        elif n in ('ul', 'ol'):
            for li in c.find_all('li', recursive=False):
                para(text(li), style='List Bullet')
        elif n == 'p':
            para(text(c))
        else:
            if any(d.name in BLOCKS for d in c.find_all(True)):
                walk(c)
            else:
                t = text(c)
                for line in t.split('\n'):
                    if line: para(line)
    flush()

# Portada
cover = soup.find('section', class_='cover')
doc.add_paragraph()
p = doc.add_paragraph(); p.add_run('NATURVIA · Actividades comerciales · Proyecto de política de producto')
p = doc.add_paragraph(); r = p.add_run('TANCAT de NATURVIA'); r.bold = True; r.font.size = Pt(24)
p = doc.add_paragraph(); r = p.add_run('Relanzamiento de la botella Hydro 750 ml (Ficha 07)'); r.bold = True; r.font.size = Pt(14)
for d in cover.find_all('div', recursive=False)[2:]:
    for line in text(d).split('\n'):
        if line.startswith('Relanzamiento'): continue
        para(line)
doc.add_page_break()

# Índice (sin números de página)
doc.add_heading('Índice', level=1)
for line in ['Resumen ejecutivo', '1. Análisis de la problemática', '2. Branding y cobranding', '3. Propiedad industrial',
             '4. Innovación, envases y packaging', '5. Etiquetado', '6. Certificaciones y greenwashing',
             '7. Propuesta definitiva y conclusiones', 'Fuentes', 'Anexos']:
    para(line)
doc.add_page_break()

secs = soup.find_all('section', class_='block')
for i, s in enumerate(secs):
    if i == 0:
        # quitar el h1 Índice y la toc del primer bloque
        for h in s.find_all('h1'):
            if text(h) == 'Índice': h.decompose()
    walk(s)
    if i < len(secs) - 1: doc.add_page_break()

doc.save(OUT)
print('ok', OUT)
