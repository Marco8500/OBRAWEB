# Ingrata pàtria · Web de lectura augmentada

## Estructura
```
ingrata-patria/
├─ public/              ← la web (index.html, content.js, css, js, assets)
├─ netlify/functions/   ← guardar canvis en línia (mode edició)
├─ netlify.toml         ← configuració de Netlify
└─ package.json
```

## 1. Editar des de la mateixa web (recomanat)
1. Obriu **https://LA-VOSTRA-WEB.netlify.app/?editar**
2. Poseu la contrasenya d'edició.
3. Toqueu **✎ Editar** (o «Editar aquesta secció» al costat de cada apartat) i escriviu als requadres.
   Podeu pujar imatges, afegir esdeveniments, persones a l'arbre, punts al mapa, etc.
4. **👁 Veure canvis** per a previsualitzar-los. Els canvis es guarden sols com a esborrany al vostre navegador.
5. **☁ Publicar** perquè els veja tothom.
6. Menú **⋯**: versions anteriors (per a desfer), descarregar `content.js`, descartar esborrany, eixir.

Canviar la contrasenya: a Netlify → *Project configuration → Environment variables* →
afegiu `EDIT_PASSWORD` amb la nova contrasenya (àmbit *Functions*) i torneu a desplegar.

> El mode edició només funciona si Netlify està connectat a GitHub (no amb *Netlify Drop*),
> perquè necessita les *Functions*.

## 2. Editar a mà (alternativa)
Editeu **`public/content.js`**:
- Substituïu cada `"Pendent"` pel vostre text (entre cometes). El segell «PENDENT» desapareix sol.
- Dins d'un text, useu « » o '. Podeu usar `<strong>` i `<em>`.
- Textos llargs = llista de paràgrafs: `["Paràgraf 1", "Paràgraf 2"]`.
- **Imatges**: a `public/assets/img/`, amb `src: "assets/img/nom.jpg"` i un `alt` descriptiu.
- **Arbres**: cada persona té `id` únic, `nom`, `rol`, `text`, `dades`, i opcionalment `parella` i `fills`.
- **Mapa**: `planol.src`; cada punt té `x` i `y` en % (0–100).
- **Cronologia**: `tipus: "historia"` o `"novela"`.
- **Vídeo**: `youtube: "ID"` o `fitxer: "assets/video/video.mp4"`.

Si ja heu publicat canvis des de la web, aquests tenen prioritat sobre `content.js`.

## 3. Publicar a Netlify (amb GitHub)
*Project configuration → Build & deploy → Link repository* → GitHub → el vostre repositori.
- **Base directory:** `ingrata-patria`
- **Build command:** (buit)
- **Publish directory:** `ingrata-patria/public` (ja ho diu `netlify.toml`)

Cada canvi que pugeu a GitHub es publica sol.

## 4. Veure-la en local
Des de `public/`: `npx serve .` (o `python3 -m http.server`). El mode edició en local
funciona sense guardar en línia (podeu descarregar el `content.js`).
