# Genera botellas limpias (sin cotas ni rótulos) para el vídeo, reutilizando las funciones de assets/svg.py
import os
src = open(os.path.join(os.path.dirname(__file__), '..', 'assets', 'svg.py'), encoding='utf-8').read()
src = src[:src.index('compare = ')]
src = src.replace('def w(name, s):', 'def w(name, s):\n    return\n')
ns = {'__file__': os.path.join(os.path.dirname(__file__), '..', 'assets', 'svg.py')}
exec(src, ns)
out = os.path.join(os.path.dirname(__file__), 'build')
new = ns['bottle_new'](0, 0, color_body='rgba(14,90,87,0.10)', dims=False)
old = ns['bottle_old'](0, 0, dims=False)
for name, body in [('tancat.svg', new), ('hydro.svg', old)]:
    open(os.path.join(out, name), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="15 -10 90 250" width="900" height="2500" style="{ns["FONT"]}">{body}</svg>')
print('ok')
