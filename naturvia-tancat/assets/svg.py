# Genera los SVG de diseño del proyecto TANCAT (NATURVIA, Ficha 07)
import os
D = os.path.dirname(os.path.abspath(__file__))
TEAL = "#0E5A57"; ORANGE = "#F28C28"; INK = "#1E2326"; CREAM = "#F4EFE6"; MIST = "#DCE9E6"

def w(name, s):
    open(os.path.join(D, name), "w").write(s)

# ---------- SÍMBOLO Y LOGOTIPO ----------
def symbol(cx, cy, r, ring=TEAL, bar=TEAL, water=ORANGE, sw=None):
    sw = sw or r * 0.2
    import math
    # nivel de agua (segmento inferior) bajo la barra
    y0 = cy + r * 0.08
    ri = r - sw / 2 - r * 0.06
    dy = y0 - cy
    dx = math.sqrt(max(ri * ri - dy * dy, 0))
    seg = f'<path d="M{cx-dx:.2f},{y0:.2f} A{ri:.2f},{ri:.2f} 0 0 0 {cx+dx:.2f},{y0:.2f} Z" fill="{water}"/>'
    ring_s = f'<circle cx="{cx}" cy="{cy}" r="{r - sw/2:.2f}" fill="none" stroke="{ring}" stroke-width="{sw:.2f}"/>'
    barh = sw * 0.95
    bar_s = f'<rect x="{cx - r*0.62:.2f}" y="{cy - r*0.30 - barh/2:.2f}" width="{r*1.24:.2f}" height="{barh:.2f}" rx="{barh/2:.2f}" fill="{bar}"/>'
    stem = f'<rect x="{cx - barh/2:.2f}" y="{cy - r*0.30:.2f}" width="{barh:.2f}" height="{r*0.42:.2f}" fill="{bar}"/>'
    return seg + ring_s + bar_s + stem

FONT = "font-family:'Inter Display','Inter',sans-serif"

logo = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 150" width="520" height="150">
{symbol(72, 75, 58)}
<text x="150" y="98" style="{FONT};font-weight:800;font-size:76px;letter-spacing:6px" fill="{INK}">TANCAT</text>
<text x="153" y="130" style="{FONT};font-weight:500;font-size:19px;letter-spacing:3px" fill="{TEAL}">DE NATURVIA</text>
</svg>'''
w("logo.svg", logo)

logo_neg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 150" width="520" height="150">
{symbol(72, 75, 58, ring=CREAM, bar=CREAM)}
<text x="150" y="98" style="{FONT};font-weight:800;font-size:76px;letter-spacing:6px" fill="{CREAM}">TANCAT</text>
<text x="153" y="130" style="{FONT};font-weight:500;font-size:19px;letter-spacing:3px" fill="{ORANGE}">DE NATURVIA</text>
</svg>'''
w("logo_neg.svg", logo_neg)

sym = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140">{symbol(70,70,62)}</svg>'''
w("simbolo.svg", sym)

# Construcción del símbolo (explicación)
cons = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 150" width="560" height="150" style="{FONT}">
<g><circle cx="60" cy="62" r="44" fill="none" stroke="{TEAL}" stroke-width="12"/>
<text x="60" y="140" text-anchor="middle" font-size="13" fill="{INK}">1. Boca vista desde arriba</text></g>
<text x="128" y="68" font-size="30" fill="#999">+</text>
<g><rect x="168" y="40" width="80" height="14" rx="7" fill="{TEAL}"/><rect x="201" y="47" width="14" height="30" fill="{TEAL}"/>
<text x="208" y="140" text-anchor="middle" font-size="13" fill="{INK}">2. Pasador «tanca» (T)</text></g>
<text x="276" y="68" font-size="30" fill="#999">+</text>
<g><path d="M318,68 A40,40 0 0 0 398,68 Z" fill="{ORANGE}"/>
<text x="358" y="140" text-anchor="middle" font-size="13" fill="{INK}">3. Agua que se queda dentro</text></g>
<text x="428" y="68" font-size="30" fill="#999">=</text>
<g>{symbol(500,62,48)}<text x="500" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="{INK}">Símbolo TANCAT</text></g>
</svg>'''
w("construccion.svg", cons)

# ---------- BOTELLAS (unidades = mm) ----------
def dim_v(x, y1, y2, label, side=1):
    return (f'<line x1="{x}" y1="{y1}" x2="{x}" y2="{y2}" stroke="#666" stroke-width="0.4" marker-start="url(#a)" marker-end="url(#a)"/>'
            f'<text x="{x+3*side}" y="{(y1+y2)/2}" font-size="5" fill="#444" transform="rotate(-90 {x+3*side} {(y1+y2)/2})" text-anchor="middle" dy="{2 if side>0 else -1}">{label}</text>')
def dim_h(y, x1, x2, label):
    return (f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="#666" stroke-width="0.4" marker-start="url(#a)" marker-end="url(#a)"/>'
            f'<text x="{(x1+x2)/2}" y="{y+6}" font-size="5" fill="#444" text-anchor="middle">{label}</text>')
DEFS = '<defs><marker id="a" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L6,3 L0,6 z" fill="#666"/></marker></defs>'

def bottle_new(x0=0, y0=0, color_body="rgba(14,90,87,0.13)", stroke=TEAL, cap=INK, accent=ORANGE, label=True, dims=True, edition=None):
    # Altura total 235 mm; Ø cuerpo 78; Ø tapón 72; rosca 63
    X = lambda v: x0 + v; Y = lambda v: y0 + v
    s = []
    # cuerpo
    s.append(f'<path d="M{X(21)},{Y(48)} Q{X(21)},{Y(40)} {X(29)},{Y(38)} L{X(91)},{Y(38)} Q{X(99)},{Y(40)} {X(99)},{Y(48)} L{X(99)},{Y(227)} Q{X(99)},{Y(235)} {X(91)},{Y(235)} L{X(29)},{Y(235)} Q{X(21)},{Y(235)} {X(21)},{Y(227)} Z" fill="{color_body}" stroke="{stroke}" stroke-width="1.2"/>')
    # base plana (línea de apoyo)
    s.append(f'<line x1="{X(26)}" y1="{Y(232.5)}" x2="{X(94)}" y2="{Y(232.5)}" stroke="{stroke}" stroke-width="0.6" stroke-dasharray="2 1.5"/>')
    # cuello / rosca
    s.append(f'<rect x="{X(28.5)}" y="{Y(28)}" width="63" height="10" fill="{color_body}" stroke="{stroke}" stroke-width="0.8"/>')
    # tapón
    s.append(f'<rect x="{X(24)}" y="{Y(8)}" width="72" height="24" rx="4" fill="{cap}"/>')
    for i in range(9):
        s.append(f'<line x1="{X(30+i*7.5)}" y1="{Y(12)}" x2="{X(30+i*7.5)}" y2="{Y(29)}" stroke="#3a4046" stroke-width="0.8"/>')
    s.append(f'<rect x="{X(24)}" y="{Y(29.5)}" width="72" height="2.5" fill="{accent}"/>')  # anillo de bloqueo / junta visible
    # boquilla abatible + asa
    s.append(f'<rect x="{X(48)}" y="{Y(2)}" width="24" height="7" rx="2.5" fill="{cap}"/>')
    s.append(f'<path d="M{X(30)},{Y(9)} Q{X(30)},{Y(-6)} {X(45)},{Y(-6)} L{X(45)},{Y(-1.5)} Q{X(35)},{Y(-1.5)} {X(35)},{Y(9)} Z" fill="{cap}"/>')
    # graduaciones
    for ml, yy in [(250, 177), (500, 119), (750, 61)]:
        s.append(f'<line x1="{X(86)}" y1="{Y(yy)}" x2="{X(95)}" y2="{Y(yy)}" stroke="{stroke}" stroke-width="0.7"/>'
                 f'<text x="{X(84)}" y="{Y(yy+1.7)}" font-size="4.6" text-anchor="end" fill="{stroke}">{ml}</text>')
    if label:
        s.append(f'<g transform="translate({X(30)},{Y(132)}) scale(0.115)">{symbol(70,75,58)}<text x="150" y="98" style="{FONT};font-weight:800;font-size:76px;letter-spacing:6px" fill="{INK}">TANCAT</text></g>')
    if edition:
        s.append(edition(X, Y))
    if dims:
        s.append(dim_v(X(110), Y(-6), Y(235), "235 mm", 1))
        s.append(dim_h(Y(246), X(21), X(99), "Ø 78 mm"))
        s.append(dim_h(Y(-14), X(24), X(96), "Ø tapón 72 mm"))
    return "".join(s)

def bottle_old(x0=0, y0=0, dims=True):
    X = lambda v: x0 + v; Y = lambda v: y0 + v
    s = []
    s.append(f'<path d="M{X(46)},{Y(30)} L{X(46)},{Y(44)} Q{X(46)},{Y(58)} {X(26)},{Y(72)} Q{X(22)},{Y(75)} {X(22)},{Y(84)} L{X(22)},{Y(210)} Q{X(30)},{Y(222)} {X(28)},{Y(228)} Q{X(60)},{Y(236)} {X(92)},{Y(228)} Q{X(90)},{Y(222)} {X(98)},{Y(210)} L{X(98)},{Y(84)} Q{X(98)},{Y(75)} {X(94)},{Y(72)} Q{X(74)},{Y(58)} {X(74)},{Y(44)} L{X(74)},{Y(30)} Z" fill="rgba(120,160,200,0.18)" stroke="#5b7a99" stroke-width="1.2"/>')
    s.append(f'<rect x="{X(43)}" y="{Y(12)}" width="34" height="20" rx="3" fill="#5b7a99"/>')
    # faja de cartón
    s.append(f'<rect x="{X(19)}" y="{Y(110)}" width="82" height="70" fill="#c8b293" stroke="#8a7457" stroke-width="0.8"/>')
    s.append(f'<path d="M{X(60)},{Y(122)} C{X(52)},{Y(134)} {X(52)},{Y(142)} {X(60)},{Y(142)} C{X(68)},{Y(142)} {X(68)},{Y(134)} {X(60)},{Y(122)} Z" fill="#5b7a99"/>')
    s.append(f'<text x="{X(60)}" y="{Y(158)}" text-anchor="middle" font-size="9" font-weight="700" fill="#4a3c2a">Hydro</text>')
    s.append(f'<text x="{X(60)}" y="{Y(170)}" text-anchor="middle" font-size="5.5" fill="#4a3c2a">100 % ecológico</text>')
    if dims:
        s.append(dim_h(Y(246), X(22), X(98), "boca estrecha · Ø boca ≈ 28 mm*"))
    return "".join(s)

compare = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -30 330 290" width="660" height="580" style="{FONT}">{DEFS}
<g>{bottle_old(0,0)}<text x="60" y="-18" text-anchor="middle" font-size="9" font-weight="700" fill="#5b7a99">ANTES · Hydro 750 ml</text></g>
<g>{bottle_new(175,0)}<text x="235" y="-22" text-anchor="middle" font-size="9" font-weight="700" fill="{TEAL}">DESPUÉS · TANCAT 750 ml</text></g>
<text x="0" y="268" font-size="4.6" fill="#777">* Medida no documentada en la ficha (estimación sobre el dibujo). Dibujos esquemáticos, cotas en mm; dimensiones de TANCAT pendientes de validar con prototipo.</text>
</svg>'''
w("antes_despues.svg", compare)

# Despiece del cierre (vista en sección esquemática)
expl = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 210" width="740" height="420" style="{FONT}">
<g transform="translate(20,10)">
 <rect x="10" y="20" width="90" height="34" rx="6" fill="{INK}"/>
 <rect x="40" y="8" width="30" height="12" rx="4" fill="{INK}"/>
 <path d="M14,20 Q14,0 34,0 L34,6 Q20,6 20,20 Z" fill="{INK}"/>
 <text x="55" y="42" text-anchor="middle" font-size="8" fill="#fff">① Tapón PP</text>
 <rect x="10" y="66" width="90" height="6" rx="3" fill="{ORANGE}"/>
 <text x="55" y="84" text-anchor="middle" font-size="7" fill="{INK}">② Junta de silicona extraíble</text>
 <rect x="40" y="96" width="30" height="5" rx="2.5" fill="{ORANGE}"/>
 <text x="55" y="111" text-anchor="middle" font-size="7" fill="{INK}">③ Junta de boquilla extraíble</text>
 <path d="M14,128 L96,128 L96,190 L14,190 Z" fill="rgba(14,90,87,0.13)" stroke="{TEAL}" stroke-width="1.2"/>
 <rect x="18" y="122" width="74" height="8" fill="none" stroke="{TEAL}" stroke-dasharray="3 2"/>
 <text x="55" y="165" text-anchor="middle" font-size="7" fill="{TEAL}">④ Cuerpo de copoliéster</text>
 <text x="55" y="175" text-anchor="middle" font-size="6" fill="{TEAL}">boca ancha: Ø interior 56 mm</text>
</g>
<g transform="translate(150,14)" font-size="7.2" fill="{INK}">
 <text y="8" font-weight="700" font-size="9" fill="{TEAL}">Cómo funciona el cierre</text>
 <text y="24">1. Rosca de 2 entradas: cierra con ¾ de vuelta, sin forzar.</text>
 <text y="36">2. La junta ② sella entre el tapón y el borde de la boca.</text>
 <text y="48">3. La boquilla abatible tiene su propia junta ③ y encaja</text>
 <text y="58">   con un «clic» en un pestillo: no se abre en la mochila.</text>
 <text y="70">4. Un anillo naranja en el tapón queda a la vista cuando el</text>
 <text y="80">   tapón NO está bien cerrado (indicador visual).</text>
 <text y="100" font-weight="700" font-size="9" fill="{TEAL}">Cómo se limpia</text>
 <text y="116">• Sin herramientas: 4 piezas (cuerpo, tapón, 2 juntas).</text>
 <text y="128">• Boca de 56 mm: cabe una mano o un cepillo estándar.</text>
 <text y="140">• Interior sin esquinas ni hombros: el fondo es redondeado.</text>
 <text y="152">• Todas las piezas: lavavajillas, bandeja superior.</text>
 <text y="164" fill="#B5481C">  [Pendiente: ensayo UNE-EN 12875-1 y temperatura máx.]</text>
 <text y="184" font-size="6.2" fill="#777">Diseño propio. Antes de fabricar: estudio de libertad de</text>
 <text y="193" font-size="6.2" fill="#777">operación frente a patentes de cierres (ver bloque 3).</text>
</g>
</svg>'''
w("cierre.svg", expl)

# Cobranding (propuesta hipotética)
def ed(X, Y):
    return (f'<rect x="{X(21.6)}" y="{Y(150)}" width="76.8" height="22" fill="{ORANGE}"/>'
            f'<text x="{X(60)}" y="{Y(160)}" text-anchor="middle" font-size="6" font-weight="800" fill="#fff">EDICIÓ L\'ALQUERIA</text>'
            f'<text x="{X(60)}" y="{Y(168)}" text-anchor="middle" font-size="4.3" fill="#fff">cultura de l\'esforç · beu aigua</text>'
            f'<rect x="{X(33)}" y="{Y(182)}" width="54" height="22" rx="2" fill="#fff" stroke="{INK}" stroke-dasharray="2 1.5" stroke-width="0.6"/>'
            f'<text x="{X(60)}" y="{Y(191)}" text-anchor="middle" font-size="4.2" fill="{INK}">[Logotipo oficial</text>'
            f'<text x="{X(60)}" y="{Y(197)}" text-anchor="middle" font-size="4.2" fill="{INK}">Valencia Basket]</text>'
            f'<text x="{X(60)}" y="{Y(202)}" text-anchor="middle" font-size="3.2" fill="#B5481C">solo con licencia</text>')
cob = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -30 340 275" width="680" height="550" style="{FONT}">{DEFS}
<g>{bottle_new(0,0,color_body="rgba(242,140,40,0.16)",stroke=TEAL,cap=INK,accent=ORANGE,label=True,dims=False,edition=ed)}</g>
<g transform="translate(135,-10)" fill="{INK}">
 <rect x="0" y="0" width="195" height="36" rx="4" fill="#FFF4E8" stroke="{ORANGE}"/>
 <text x="97" y="15" text-anchor="middle" font-size="9" font-weight="800">TANCAT × VALENCIA BASKET</text>
 <text x="97" y="28" text-anchor="middle" font-size="6.5" fill="#B5481C">PROPUESTA HIPOTÉTICA · no existe ningún acuerdo real</text>
 <g font-size="6.6">
 <text y="56" font-weight="700" fill="{TEAL}">Qué es</text>
 <text y="67">Edición limitada de la botella TANCAT con los colores del club,</text>
 <text y="76">vendida en la tienda oficial y entregada a los equipos de cantera</text>
 <text y="85">de L'Alqueria del Basket (programa «Una botella por jugador/a»).</text>
 <text y="102" font-weight="700" fill="{TEAL}">Puntos de contacto</text>
 <text y="113">• Botella y etiqueta colgante con las dos marcas (los dos logotipos visibles).</text>
 <text y="122">• Fuentes de recarga señalizadas en L'Alqueria (si el club lo aprueba).</text>
 <text y="131">• Contenido en redes: hábitos de hidratación con el área médica.</text>
 <text y="148" font-weight="700" fill="{TEAL}">Colores de la edición</text>
 <rect x="0" y="154" width="22" height="12" fill="{ORANGE}"/><text x="26" y="163">Taronja (común a ambas marcas)</text>
 <rect x="0" y="170" width="22" height="12" fill="{INK}"/><text x="26" y="179">Antracita TANCAT</text>
 <rect x="0" y="186" width="22" height="12" fill="{TEAL}"/><text x="26" y="195">Verd Albufera TANCAT</text>
 <text y="216" font-size="5.6" fill="#777">El logotipo del club NO se reproduce: es una marca registrada de un tercero.</text>
 <text y="224" font-size="5.6" fill="#777">Se reserva el espacio que ocuparía con la licencia de uso firmada.</text>
 </g>
</g>
</svg>'''
w("cobranding.svg", cob)

# Embalaje secundario: caja 12 uds
box = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 240" width="820" height="480" style="{FONT}">{DEFS}
<g transform="translate(20,20)">
 <text x="0" y="0" font-size="9" font-weight="700" fill="{TEAL}">Vista superior: 3 × 4, de pie</text>
 <rect x="0" y="10" width="168" height="128" fill="#d9c3a0" stroke="#8a7457"/>
 {''.join(f'<circle cx="{21+ i*42}" cy="{31+ j*42}" r="19.5" fill="#f2ead9" stroke="#8a7457" stroke-width="0.6"/><circle cx="{21+ i*42}" cy="{31+ j*42}" r="18" fill="{INK}" opacity="0.85"/>' for i in range(4) for j in range(3))}
 {dim_h(148, 0, 168, "336 mm (int. 4 × 80 + holgura)")}
 {dim_v(178, 10, 138, "256 mm", 1)}
</g>
<g transform="translate(230,20)">
 <text x="0" y="0" font-size="9" font-weight="700" fill="{TEAL}">Vista frontal</text>
 <rect x="0" y="10" width="150" height="118" fill="#d9c3a0" stroke="#8a7457"/>
 <line x1="0" y1="22" x2="150" y2="22" stroke="#8a7457" stroke-dasharray="3 2"/>
 <text x="75" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="{INK}">TANCAT 750 ml</text>
 <text x="75" y="71" text-anchor="middle" font-size="7" fill="{INK}">12 unidades · ref. TC-750 [simulada]</text>
 <text x="75" y="82" text-anchor="middle" font-size="5.6" fill="{INK}">Lote L-0000 [simulado] · ≈1,9 kg [estimado]</text>
 <path d="M18,94 l6,-10 l6,10 m-6,-10 v18 M38,94 l6,-10 l6,10 m-6,-10 v18" stroke="{INK}" fill="none" stroke-width="1.4"/>
 <text x="56" y="104" font-size="5.6" fill="{INK}">Este lado arriba</text>
 <text x="96" y="98" font-size="5.6" fill="{INK}">Caja → papel-cartón</text>
 <text x="96" y="106" font-size="5.6" fill="{INK}">(gestor autorizado)</text>
 {dim_v(160, 10, 128, "250 mm", 1)}
</g>
<g transform="translate(20,195)" font-size="7" fill="{INK}">
 <text><tspan font-weight="700">Material:</tspan> cartón ondulado canal B de fibra reciclada · 1 tinta base agua · cinta de papel engomado.</text>
 <text y="12"><tspan font-weight="700">Terciario:</tspan> palé europeo reutilizable 1200 × 800 mm · film estirable reciclable</text><text y="22">o flejes reutilizables, según acuerdo con el transportista [pendiente].</text>
</g>
</svg>'''
w("caja.svg", box)

# Marcado en la base de la botella
base = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="300" height="300" style="{FONT}">
<circle cx="100" cy="100" r="92" fill="#eef3f2" stroke="{TEAL}" stroke-width="2"/>
<circle cx="100" cy="100" r="80" fill="none" stroke="{TEAL}" stroke-width="0.6" stroke-dasharray="2 2"/>
<g transform="translate(100,42)" text-anchor="middle" fill="{INK}">
 <text font-size="11" font-weight="800" letter-spacing="2">TANCAT</text>
 <text y="12" font-size="6.5">NATURVIA S.L. [simulado] · Valencia</text>
</g>
<g transform="translate(62,80)" stroke="{INK}" fill="none" stroke-width="1.6">
 <path d="M0,0 L16,0 L13,14 Q8,18 3,14 Z"/><line x1="8" y1="16" x2="8" y2="26"/><line x1="2" y1="26" x2="14" y2="26"/>
 <path d="M24,0 v10 M28,0 v10 M32,0 v10 M24,10 Q28,14 32,10 M28,12 v14"/>
</g>
<text x="78" y="120" text-anchor="middle" font-size="5.5" fill="#B5481C">[solo con declaración</text>
<text x="78" y="127" text-anchor="middle" font-size="5.5" fill="#B5481C">de conformidad]</text>
<g transform="translate(128,82)" fill="none" stroke="{INK}" stroke-width="1.4">
 <path d="M0,22 L11,2 L22,22 Z"/>
</g>
<text x="139" y="101" text-anchor="middle" font-size="8" font-weight="700" fill="{INK}">7</text>
<text x="139" y="114" text-anchor="middle" font-size="6.5" fill="{INK}">O · otros</text>
<g text-anchor="middle" fill="{INK}" font-size="7">
 <text x="100" y="146">Lote L-YYWW-0000 [simulado]</text>
 <text x="100" y="157">Fabricado en: [pendiente]</text>
 <text x="100" y="168">0–60 °C · lavavajillas ↑</text>
</g>
</svg>'''
w("base.svg", base)
print("ok")
