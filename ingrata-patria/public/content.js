/* =====================================================================
   INGRATA PÀTRIA · CONTINGUT DE LA WEB
   ---------------------------------------------------------------------
   AQUEST ÉS L'ÚNIC ARXIU QUE CAL TOCAR per a omplir la web.

   Regles ràpides:
   · Canvieu només el text que hi ha ENTRE COMETES "així".
   · On posa "Pendent", la web mostra un segell «PENDENT». Quan
     escriviu el vostre text, el segell desapareix sol.
   · No esborreu les comes (,) ni les claus { } [ ] del final de línia.
   · Si dins d'un text necessiteu cometes, useu « » o ' (no ").
   · Podeu usar <strong>negreta</strong> i <em>cursiva</em>.
   · Els textos llargs són llistes de paràgrafs: [ "Paràgraf 1", "Paràgraf 2" ].
     Per a afegir un paràgraf, poseu una coma i un altre "text".
   · IMATGES: copieu-les a la carpeta  assets/img/  i poseu la ruta,
     per exemple  src: "assets/img/autor.jpg".  Si "src" està buit (""),
     es mostra un requadre «Imatge pendent».
   · "alt" és la descripció de la imatge per a persones cegues: descriviu
     què es veu en la foto.
   ===================================================================== */

window.CONTENT = {

  /* ---------- Dades generals de la pàgina ---------- */
  meta: {
    titolPestanya: "Ingrata pàtria · Martí Domínguez · Lectura augmentada",
    descripcio: "Treball de lectura augmentada sobre la novel·la «Ingrata pàtria» de Martí Domínguez. 2n de Batxillerat."
  },

  /* ---------- Menú fix de dalt (l'ordre i els noms) ---------- */
  menu: {
    marca: "IP",
    enllacos: [
      { id: "portada",     text: "Portada" },
      { id: "autor",       text: "L'autor" },
      { id: "index",       text: "Índex" },
      { id: "obra",        text: "Obra" },
      { id: "personatges", text: "Personatges" },
      { id: "feixisme",    text: "Feixisme" },
      { id: "rojos",       text: "«Rojos»" },
      { id: "temps",       text: "Eix temporal" },
      { id: "mapa",        text: "Eix espacial" },
      { id: "video",       text: "Vídeo" }
    ]
  },

  /* ---------- 1. PORTADA ---------- */
  portada: {
    avantTitol: "Treball de lectura augmentada",
    titol: "Ingrata pàtria",
    subtitol: "Martí Domínguez · 2n de Batxillerat",
    boto: "Entrar a l'arxiu",
    segell: "Arxiu · Expedient",     // petit segell decoratiu de la portada
    avisScroll: "Llisca"
  },

  /* ---------- 2. L'AUTOR ---------- */
  autor: {
    numero: "01",
    titol: "L'autor",
    nom: "Martí Domínguez",
    foto: { src: "", alt: "Retrat de Martí Domínguez" },
    peuFoto: "Pendent",                       // text petit sota la foto
    entradeta: "Pendent",                     // frase curta i potent d'inici
    biografia: [
      "Pendent",
      "Pendent"
    ],
    cita: { text: "Pendent", font: "Pendent" },   // una frase de l'autor (opcional)
    dades: [                                       // els 3 «dades destacades»
      { xifra: "Pendent", etiqueta: "Pendent", text: "Pendent" },
      { xifra: "Pendent", etiqueta: "Pendent", text: "Pendent" },
      { xifra: "Pendent", etiqueta: "Pendent", text: "Pendent" }
    ]
  },

  /* ---------- 3. ÍNDEX (targetes que porten a cada apartat) ---------- */
  index: {
    numero: "02",
    titol: "Índex",
    entradeta: "Pendent",
    // "seccio" ha de ser un dels id del menú (autor, obra, personatges...)
    targetes: [
      { seccio: "autor",       titol: "L'autor",       text: "Pendent" },
      { seccio: "obra",        titol: "Obra",          text: "Pendent" },
      { seccio: "personatges", titol: "Personatges",   text: "Pendent" },
      { seccio: "feixisme",    titol: "Feixisme",      text: "Pendent" },
      { seccio: "rojos",       titol: "«Rojos»",       text: "Pendent" },
      { seccio: "temps",       titol: "Eix temporal",  text: "Pendent" },
      { seccio: "mapa",        titol: "Eix espacial",  text: "Pendent" },
      { seccio: "video",       titol: "Vídeo",         text: "Pendent" }
    ]
  },

  /* ---------- 4. OBRA ---------- */
  obra: {
    numero: "03",
    titol: "Obra",
    entradeta: "Pendent",
    llibre: {
      portada:       { src: "assets/img/portada-llibre.jpg", alt: "Coberta de «Ingrata pàtria» de Martí Domínguez (Proa): unes ulleres redones damunt d'una carta manuscrita, sobre fons blau clar" },
      contraportada: { src: "", alt: "Contracoberta de la novel·la" },   // opcional
      llom: "Martí Domínguez · Ingrata pàtria"                            // text del llom
    },
    ajudaLlibre: "Arrossega el llibre per a girar-lo",
    pestanyes: [
      { id: "sinopsi",     titol: "Sinopsi",     text: ["Pendent", "Pendent"] },
      { id: "presentacio", titol: "Presentació", text: ["Pendent", "Pendent"] }
    ],
    fitxa: [                              // fitxa tècnica (podeu afegir o llevar files)
      { camp: "Editorial",        valor: "Pendent" },
      { camp: "Any",              valor: "Pendent" },
      { camp: "Pàgines",          valor: "Pendent" },
      { camp: "Gènere",           valor: "Pendent" }
    ]
  },

  /* ---------- 5. PERSONATGES ---------- */
  personatges: {
    numero: "04",
    titol: "Personatges",
    entradeta: "Pendent",

    /* 5.1 i 5.2 · Targetes grans amb finestra emergent */
    protagonistes: {
      titol: "Protagonistes",
      botoObrir: "Obrir l'expedient",
      fitxes: [
        {
          id: "peset",
          nom: "El doctor Peset",
          rol: "Pendent",
          resum: "Pendent",
          foto: { src: "", alt: "Il·lustració del doctor Peset" },
          text: ["Pendent", "Pendent"],
          cita: "Pendent",
          dades: [
            { camp: "Pendent", valor: "Pendent" },
            { camp: "Pendent", valor: "Pendent" }
          ]
        },
        {
          id: "enterrador",
          nom: "L'enterrador",
          rol: "Pendent",
          resum: "Pendent",
          foto: { src: "", alt: "Il·lustració de l'enterrador" },
          text: ["Pendent", "Pendent"],
          cita: "Pendent",
          dades: [
            { camp: "Pendent", valor: "Pendent" },
            { camp: "Pendent", valor: "Pendent" }
          ]
        }
      ]
    },

    /* Textos de l'arbre i del comparador (comuns als dos grups) */
    textosArbre: {
      ajuda: "Toca un personatge per a veure la seua fitxa",
      comparaA: "Comparar com A",
      comparaB: "Comparar com B",
      plegar: "Plegar o desplegar descendents",
      buit: "Selecciona un personatge de l'arbre",
      comparacioTitol: "Zona de comparació",
      comparacioAjuda: "Tria dos personatges (de qualsevol bàndol) per a comparar-los",
      etiquetaA: "Personatge A",
      etiquetaB: "Personatge B",
      conclusio: "Conclusió"
    },

    /* 5.3 · REPUBLICANS PRESOS
       L'ARBRE: cada persona té { id, nom, rol, foto, text, dades, parella, fills }.
       · "id" ha de ser únic (sense espais ni accents): "presoner1", "germa"...
       · "parella" (opcional) apareix al costat amb el símbol ∞.
       · "fills" és una llista amb més persones (i així successivament).
       · "dades" són les files que s'usen a la ZONA DE COMPARACIÓ: useu els
         mateixos noms de camp en tots els personatges perquè es puguen comparar. */
    republicans: {
      titol: "Republicans presos",
      bandera: "republicana",          // no ho canvieu (color del grup)
      entradeta: "Pendent",
      arbre: {
        id: "rep1", nom: "Personatge 1", rol: "Pendent",
        foto: { src: "", alt: "" },
        text: "Pendent",
        dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" },
        parella: {
          id: "rep2", nom: "Personatge 2", rol: "Pendent",
          foto: { src: "", alt: "" }, text: "Pendent",
          dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" }
        },
        fills: [
          {
            id: "rep3", nom: "Personatge 3", rol: "Pendent",
            foto: { src: "", alt: "" }, text: "Pendent",
            dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" },
            fills: [
              {
                id: "rep5", nom: "Personatge 5", rol: "Pendent",
                foto: { src: "", alt: "" }, text: "Pendent",
                dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" }
              }
            ]
          },
          {
            id: "rep4", nom: "Personatge 4", rol: "Pendent",
            foto: { src: "", alt: "" }, text: "Pendent",
            dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" }
          }
        ]
      },
      conclusio: "Pendent"              // text de la zona de comparació
    },

    /* 5.4 · PERSONATGES FRANQUISTES (mateix format que l'arbre anterior) */
    franquistes: {
      titol: "Personatges franquistes",
      bandera: "franquista",           // no ho canvieu (color del grup)
      entradeta: "Pendent",
      arbre: {
        id: "fra1", nom: "Personatge 1", rol: "Pendent",
        foto: { src: "", alt: "" }, text: "Pendent",
        dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" },
        parella: {
          id: "fra2", nom: "Personatge 2", rol: "Pendent",
          foto: { src: "", alt: "" }, text: "Pendent",
          dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" }
        },
        fills: [
          {
            id: "fra3", nom: "Personatge 3", rol: "Pendent",
            foto: { src: "", alt: "" }, text: "Pendent",
            dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" }
          },
          {
            id: "fra4", nom: "Personatge 4", rol: "Pendent",
            foto: { src: "", alt: "" }, text: "Pendent",
            dades: { "Ideologia": "Pendent", "Ofici": "Pendent", "Destí": "Pendent" }
          }
        ]
      },
      conclusio: "Pendent"
    }
  },

  /* ---------- 6. FEIXISME ---------- */
  feixisme: {
    numero: "05",
    titol: "Feixisme",
    textFons: "FEIXISME",            // text gegant del fons
    entradeta: "Pendent",
    imatge: { src: "", alt: "Pendent" },  // opcional
    peuImatge: "Pendent",
    blocs: [
      { titol: "Pendent", text: ["Pendent"] },
      { titol: "Pendent", text: ["Pendent"] },
      { titol: "Pendent", text: ["Pendent"] }
    ],
    cita: { text: "Pendent", font: "Pendent" }
  },

  /* ---------- 7. «ROJOS» ---------- */
  rojos: {
    numero: "06",
    titol: "«Rojos»",
    textFons: "«ROJOS»",
    entradeta: "Pendent",
    imatge: { src: "", alt: "Pendent" },
    peuImatge: "Pendent",
    blocs: [
      { titol: "Pendent", text: ["Pendent"] },
      { titol: "Pendent", text: ["Pendent"] },
      { titol: "Pendent", text: ["Pendent"] }
    ],
    cita: { text: "Pendent", font: "Pendent" }
  },

  /* ---------- 8. EIX TEMPORAL ----------
     "tipus": "historia" (fets reals, en roig) o "novela" (fets de la novel·la, en daurat).
     Afegiu tants esdeveniments com vulgueu, en ordre. */
  temps: {
    numero: "07",
    titol: "Eix temporal",
    entradeta: "Pendent",
    llegenda: { historia: "Història", novela: "Novel·la" },
    ajuda: "Usa les fletxes o el teclat (← →)",
    anterior: "Esdeveniment anterior",
    seguent: "Esdeveniment següent",
    esdeveniments: [
      { data: "Pendent", titol: "Pendent", text: "Pendent", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "Pendent", titol: "Pendent", text: "Pendent", tipus: "novela",   imatge: { src: "", alt: "" } },
      { data: "Pendent", titol: "Pendent", text: "Pendent", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "Pendent", titol: "Pendent", text: "Pendent", tipus: "novela",   imatge: { src: "", alt: "" } },
      { data: "Pendent", titol: "Pendent", text: "Pendent", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "Pendent", titol: "Pendent", text: "Pendent", tipus: "novela",   imatge: { src: "", alt: "" } }
    ]
  },

  /* ---------- 9. EIX ESPACIAL (MAPA) ----------
     "planol": imatge del plànol de la Presó Model (millor horitzontal).
     Cada punt té "x" i "y" en PERCENTATGE (0 = esquerra/dalt, 100 = dreta/baix).
     Truc: obriu la web, i amb el plànol posat aneu ajustant x i y fins que
     el punt caiga on toca. */
  mapa: {
    numero: "08",
    titol: "Eix espacial",
    subtitol: "La Presó Model de València",
    entradeta: "Pendent",
    planol: { src: "", alt: "Plànol de la Presó Model de València" },
    ajuda: "Toca un punt del plànol",
    punts: [
      { x: 22, y: 30, titol: "Pendent", text: "Pendent", imatge: { src: "", alt: "" } },
      { x: 50, y: 50, titol: "Pendent", text: "Pendent", imatge: { src: "", alt: "" } },
      { x: 76, y: 28, titol: "Pendent", text: "Pendent", imatge: { src: "", alt: "" } },
      { x: 34, y: 74, titol: "Pendent", text: "Pendent", imatge: { src: "", alt: "" } },
      { x: 70, y: 72, titol: "Pendent", text: "Pendent", imatge: { src: "", alt: "" } }
    ]
  },

  /* ---------- 10. VÍDEO ----------
     Opció A (YouTube): poseu només l'ID del vídeo. De
        https://www.youtube.com/watch?v=AbCdEf12345  →  youtube: "AbCdEf12345"
     Opció B (vídeo propi): copieu-lo a assets/video/ i poseu
        fitxer: "assets/video/video.mp4"   (deixeu youtube buit)
     Si ho deixeu tot buit es mostra «Pendent». */
  video: {
    numero: "09",
    titol: "La memòria que no podem oblidar",
    entradeta: "Pendent",
    youtube: "",
    fitxer: "",
    portada: "",                       // imatge de portada per al vídeo propi (opcional)
    titolVideo: "Vídeo del treball sobre «Ingrata pàtria»",
    boto: "Reproduir el vídeo",
    credits: "Pendent"
  },

  /* ---------- PEU DE PÀGINA ---------- */
  peu: {
    autoria: "Pendent",               // noms de l'alumnat
    centre: "Pendent",                // institut
    curs: "2n de Batxillerat",
    any: "Pendent",
    nota: "Treball de lectura augmentada sobre «Ingrata pàtria», de Martí Domínguez.",
    tornarAmunt: "Tornar a dalt"
  },

  /* Textos petits de la interfície (normalment no cal tocar-los) */
  interficie: {
    saltar: "Saltar al contingut",
    pendent: "Pendent",
    imatgePendent: "Imatge pendent",
    tancar: "Tancar",
    menu: "Menú principal",
    videoPendent: "Vídeo pendent"
  }
};
