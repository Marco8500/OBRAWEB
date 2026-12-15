"""Busca y descarga fotos con licencia libre (Wikimedia Commons), despacio para no saturar la API."""
import json, sys, re, urllib.request, urllib.parse, os, time
UA = {'User-Agent': 'NaturviaSchoolProject/1.0 (educational; python-urllib)'}
def get(u):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(60 * (k + 1))
    raise RuntimeError('429 persistente')
def search(q, n=5):
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6, 'gsrsearch': q + ' filetype:bitmap', 'gsrlimit': n, 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiurlwidth': 1920})
    d = json.loads(get(u)); out = []
    for p in sorted(d.get('query', {}).get('pages', {}).values(), key=lambda p: p.get('index', 0)):
        ii = p['imageinfo'][0]; m = ii['extmetadata']
        lic = m.get('LicenseShortName', {}).get('value', '')
        if not re.search(r'CC|Public domain|PD', lic, re.I): continue
        if ii['width'] < ii['height'] * 1.2 or ii['width'] < 1600: continue
        art = re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()
        out.append({'title': p['title'], 'thumb': ii['thumburl'], 'page': ii['descriptionurl'], 'license': lic, 'artist': art})
    return out
META = 'fotos/candidatas.json'
meta = json.load(open(META)) if os.path.exists(META) else {}
for arg in sys.argv[1:]:
    key, q = arg.split('=', 1)
    time.sleep(6)
    for i, r in enumerate(search(q)[:4]):
        fn = f'fotos/{key}_{i}.jpg'
        time.sleep(5)
        open(fn, 'wb').write(get(r['thumb']))
        meta[fn] = dict(r, query=q); print(fn, '|', r['title'], '|', r['license'], flush=True)
        json.dump(meta, open(META, 'w'), ensure_ascii=False, indent=1)
