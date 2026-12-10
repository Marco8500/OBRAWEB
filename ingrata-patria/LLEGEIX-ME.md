# Ingrata pàtria · Web de lectura augmentada

## 1. Com omplir el contingut
Només cal editar **`content.js`** (amb el Bloc de notes, VS Code, etc.).

- Substituïu cada `"Pendent"` pel vostre text (sempre entre cometes). El segell «PENDENT» desapareix sol.
- Si dins d'un text voleu cometes, useu « » o '. Podeu usar `<strong>` i `<em>`.
- Textos llargs = llista de paràgrafs: `["Paràgraf 1", "Paràgraf 2"]`.
- **Imatges**: copieu-les a `assets/img/` i poseu `src: "assets/img/nom.jpg"` i un `alt` descriptiu.
  Recomanat: JPG/WebP de menys de 300 KB (ample màxim ~1600 px).
- **Arbres genealògics**: cada persona té `id` únic, `nom`, `rol`, `text`, `dades`, i opcionalment `parella` i `fills`.
  Useu els mateixos noms de camp a `dades` per a tots, així el comparador els posa en paral·lel.
- **Mapa**: poseu el plànol a `planol.src`; cada punt té `x` i `y` en % (0–100).
- **Cronologia**: afegiu esdeveniments amb `tipus: "historia"` o `"novela"`.
- **Vídeo**: o bé `youtube: "ID"` o bé `fitxer: "assets/video/video.mp4"`.

## 2. Veure-la en local
Obrir `index.html` amb doble clic NO funciona (els navegadors bloquegen els mòduls JS).
Des d'aquesta carpeta: `npx serve .` (o `python3 -m http.server`) i obriu l'adreça que indica.

## 3. Publicar a Netlify
**Opció ràpida:** entreu a https://app.netlify.com/drop i arrossegueu la CARPETA `ingrata-patria` sencera.
Per a actualitzar-la: al vostre projecte de Netlify → *Deploys* → arrossegueu la carpeta de nou.

**Opció GitHub:** pugeu la carpeta a un repositori, a Netlify feu *Add new project → Import from Git*,
deixeu *Build command* buit i *Publish directory* `.` (o `ingrata-patria` com a *Base directory* si està dins d'un repo més gran).
