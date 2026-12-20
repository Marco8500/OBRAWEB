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
    entradeta: "Tria un expedient per a començar a llegir.",
    // "seccio" ha de ser un dels id del menú (autor, obra, personatges...)
    targetes: [
      { seccio: "autor",       titol: "L'autor",       text: "Qui és Martí Domínguez, l'autor de la novel·la." },
      { seccio: "obra",        titol: "Obra",          text: "La novel·la: de què tracta i què vol dir el seu títol." },
      { seccio: "personatges", titol: "Personatges",   text: "El doctor Peset, l'enterrador i els personatges dels dos bàndols." },
      { seccio: "feixisme",    titol: "Feixisme",      text: "Com la justícia i la psiquiatria franquistes van perseguir els vençuts." },
      { seccio: "rojos",       titol: "«Rojos»",       text: "D'on ve la paraula «rojos» i com es va usar per a perseguir." },
      { seccio: "temps",       titol: "Eix temporal",  text: "Els fets reals i els de la novel·la, en ordre." },
      { seccio: "mapa",        titol: "Eix espacial",  text: "Els llocs on passa la història, de Godella a Paterna." },
      { seccio: "video",       titol: "Vídeo",         text: "La memòria que no podem oblidar." }
    ]
  },

  /* ---------- 4. OBRA ---------- */
  obra: {
    numero: "03",
    titol: "Obra",
    entradeta: "Martí Domínguez no es limita a contar els fets històrics, sinó també mostra com els viuen els personatges.",
    llibre: {
      portada:       { src: "assets/img/portada-llibre.jpg", alt: "Coberta de «Ingrata pàtria» de Martí Domínguez (Proa): unes ulleres redones damunt d'una carta manuscrita, sobre fons blau clar" },
      contraportada: { src: "", alt: "Contracoberta de la novel·la" },   // opcional
      llom: "Martí Domínguez · Ingrata pàtria"                            // text del llom
    },
    ajudaLlibre: "Arrossega el llibre per a girar-lo",
    pestanyes: [
      { id: "sinopsi", titol: "Sinopsi", text: [
        "A <em>Ingrata pàtria</em>, Martí Domínguez construeix el personatge del «professor» o «doctor» a partir de la figura històrica real de Joan Baptista Peset Aleixandre, metge, catedràtic de Medicina Legal i Toxicologia, exrector de la Universitat de València i diputat republicà, contrastant el seu compromís científic i humà amb un procés repressiu que el jutja encara que haja protegit i auxiliat persones de dretes i religioses durant la guerra.",
        "La novel·la se centra en les últimes hores que li queden de vida al professor. Ací podem veure com reflexiona sobre el que ha viscut fins eixe moment, les decisions que havia pres i els seus ideals. També tenen molta importància les cartes que li escriu a la dona. En aquestes podem conèixer com se sent realment, l'amor que li té, la por, la tristesa i la preocupació de pensar què passarà amb la seua família quan ja no estiga amb ells.",
        "La novel·la i el seu epíleg connecten l'afusellament al Terrer de Paterna el 24 de maig de 1941 amb el destí del seu cos a través de la intervenció del metge militar que va certificar la defunció (un antic alumne seu) i de l'enterrador Leoncio Badia, que permeten evitar la fossa comuna i fer possible l'enterrament clandestí al cementeri de València sota la làpida d'un germà mort de menut, fins a la recuperació pública del seu nom amb el pas del temps."
      ] },
      { id: "presentacio", titol: "El títol", text: [
        "El títol de la novel·la està relacionat amb una frase relacionada amb Vicent Ferrer: «Ingrata pàtria, no tindràs el meu cos.»",
        "En l'obra, aquesta expressió representa la relació entre el protagonista i la pàtria. El professor és un home que ha dedicat la seua vida a la ciència, a la societat (com podem veure quan narra tot el que ha fet per ajudar la gent), però acaba sent condemnat pel mateix país al qual ha intentat ajudar.",
        "Per tant, la paraula «ingrata» representa la decepció i la tristesa d'un home que sent que la societat no ha valorat tot el que ha fet per ella. A més, el títol també transmet esperança. Vol expressar la idea que amb el pas del temps, el seu nom i la seua història siguen recuperats."
      ] }
    ],
    fitxa: [                              // fitxa tècnica (podeu afegir o llevar files)
      { camp: "Editorial",        valor: "Proa" },
      { camp: "Any",              valor: "Pendent" },
      { camp: "Pàgines",          valor: "Pendent" },
      { camp: "Gènere",           valor: "Novel·la històrica" },
      { camp: "Protagonista",     valor: "El professor (Joan Baptista Peset i Aleixandre)" },
      { camp: "Escenari",         valor: "Presó Model de València i Terrer de Paterna, maig de 1941" }
    ]
  },

  /* ---------- 5. PERSONATGES ---------- */
  personatges: {
    numero: "04",
    titol: "Personatges",
    entradeta: "Un dels aspectes més importants de la novel·la és que no dona una sola perspectiva, sinó que mostra com viuen aquesta situació diferents personatges i diferents formes de fer front a la mort.",

    /* 5.1 i 5.2 · Targetes grans amb finestra emergent */
    protagonistes: {
      titol: "Protagonistes",
      botoObrir: "Obrir l'expedient",
      fitxes: [
        {
          id: "peset",
          nom: "El doctor Peset",
          rol: "Joan Baptista Peset i Aleixandre (1886–1941)",
          resum: "Metge, catedràtic de Medicina Legal i Toxicologia, exrector de la Universitat de València i diputat republicà, afusellat pel règim franquista a Paterna el 24 de maig de 1941.",
          foto: { src: "", alt: "Il·lustració del doctor Peset" },
          text: [
            "Joan Baptista Peset i Aleixandre va nàixer a Godella (València) el 2 de juliol de 1886, en una família vinculada a la medicina. Son pare, Vicent Peset Cervera, va ser un metge reconegut que va influir en la seua passió per la investigació. Des de jove va mostrar interés pels estudis i va destacar per la seua capacitat intel·lectual. Va cursar diverses carreres universitàries i va dedicar gran part de la seua vida a la medicina, la investigació i l'educació. La seua vida va acabar després de la Guerra Civil, quan va ser afusellat pel règim franquista el 24 de maig de 1941, a Paterna.",
            "Va cursar 5 carreres: Medicina, Ciències, Dret, Química i Mecànica. Va continuar la seua carrera universitària com a catedràtic de Medicina Legal i Toxicologia a la Universitat de Sevilla, l'any 1910. En 1916 va tornar a València per a ocupar la mateixa càtedra a la Universitat de València. Al llarg dels anys va assumir diferents responsabilitats acadèmiques: en 1931 va ser vicerector de la Universitat de València i rector de 1932 a 1934.",
            "Peset va ser un destacat investigador en medicina legal, toxicologia i bacteriologia. Va obtindre els doctorats en Medicina (1907), Ciències Químiques (1908) i Dret (1909). Per a ampliar la seua formació, va viatjar a Alemanya i França, on va estudiar noves tècniques d'investigació. Va investigar malalties com la tuberculosi, el còlera i la febre tifoide, i va publicar nombrosos treballs científics. Les seues aportacions van contribuir a modernitzar la medicina i la investigació científica a Espanya.",
            "Durant la Segona República, Peset es va implicar en la política i es va afiliar a Izquierda Republicana, partit de Manuel Azaña. En les eleccions de febrer de 1936 es va presentar pel Front Popular a València i va aconseguir un gran suport electoral. Durant la Guerra Civil va mantindre el seu compromís amb la República i va col·laborar en l'organització de l'assistència sanitària. Després de la victòria franquista, va ser detingut quan intentava abandonar el país, jutjat per un tribunal militar i condemnat a mort. Finalment, va ser afusellat a Paterna el 24 de maig de 1941.",
            "Respecte a la seua relació i activitat en la política, Joan Peset va ser un home d'idees republicanes i d'esquerra, tot i la contradicció que suposava la seua posició social privilegiada, desconcertant als d'un bàndol i l'altre. Va ser militant d'«Acción Republicana» i, més tard, d'«Izquierda Republicana», del qual va ser president a València, tots dos partits fundats per Manuel Azaña (ministre i president de la II República). Pel maig de 1935 va presidir un famós «míting» d'Azaña a l'estadi de Mestalla.",
            "La seua popularitat va fer que fora triat per encapçalar la candidatura del Front Popular per València en les eleccions del 16 de febrer de 1936. Amb 84.106 vots, guanyà clarament i aconseguí un escó a les Corts.",
            "Una volta hagué esclatat la Guerra Civil del 1936, Peset va ser nomenat inspector dels hospitals de guerra on va estudiar les repercussions psicològiques del conflicte bèl·lic en l'individu. A més, continuà amb la labor política i parlamentària. Després de l'últim ple de les Corts republicanes a Figueres (l'Alt Empordà), i davant l'avanç final de les tropes franquistes, va passar a França a principis del 1939. No obstant això, va tornar a València, on es trobava la seua família. Va intentar partir amb la seua dona i els seus 3 fills a l'exili pel port d'Alacant, però allí el van fer presoner al costat de milers de persones, i el van internar al camp de concentració dels Ametlers, a Albatera (el Baix Segura), on es va fer càrrec de la infermeria i, finalment, al de Portaceli, a Serra (el Camp de Túria). D'aquest últim lloc va passar a la presó model de València al gener del 1940 per ordre de la Brigada Social, on va esperar el consell de guerra, després d'haver sigut denunciat per tres metges falangistes de la ciutat, Francisco Marco Merenciano, Ángel Moreu González-Pola i Antonio Ortega.",
            "Va ser condemnat a mort pel delicte d'«auxili a la rebel·lió», però el tribunal mateix, donada la transcendència pública i benefactora de Peset, va recomanar en la sentència que se li commutara la pena capital per 30 anys de presó. No obstant això, el metge José Rosa Meca, delegat provincial de Sanitat de Falange, el va denunciar una altra vegada per haver condemnat la revolta militar de juliol del 1936 en una conferència pronunciada en la mateixa Universitat de València. El tribunal castrense, vista la nova prova, i no fent cas a les peticions de clemència (inclosa la de l'arquebisbe de València, Prudencio Melo), va dictar una altra sentència, després d'un procés ple d'irregularitats, que ratificava la pena de mort i anul·lava la possibilitat de qualsevol mesura de gràcia. Poc abans que l'afusellaren, en la carta de comiat dirigida a la família, Peset va escriure: «Confie, segur en Déu, que algun dia la meua Pàtria us retorne el meu nom com el d'un ciutadà que mai va fer res més que servir-la complint els seus deures legals».",
            "Tot i que els denunciants van reconéixer durant el procés que no havia comés cap delicte de sang ni cap crim concret, Joan Baptista Peset i Aleixandre va ser afusellat junt a 3 presoners més (Antoni Agustí Gil, Leopold José Milla i Jacint Ferrús Llàcer) a les tàpies del cementeri de Paterna el 24 de maig del 1941 a les sis de la vesprada, després d'haver operat la nit d'abans un pres. El certificat de defunció confirmava que el cadàver «presenta símptomes de mort real a conseqüència de ferides múltiples per arma de foc en virtut de procediment judicial». S'executava així una sentència que l'havia condemnat a mort un any abans per «Auxilio a la rebelión»."
          ],
          cita: "Confie, segur en Déu, que algun dia la meua Pàtria us retorne el meu nom com el d'un ciutadà que mai va fer res més que servir-la complint els seus deures legals.",
          dades: [
            { camp: "Naixement", valor: "Godella, 2 de juliol de 1886" },
            { camp: "Mort", valor: "Afusellat a Paterna, 24 de maig de 1941" },
            { camp: "Càtedra", valor: "Medicina Legal i Toxicologia (Sevilla 1910, València 1916)" },
            { camp: "Rector", valor: "Universitat de València, 1932–1934" },
            { camp: "Partit", valor: "Acción Republicana i Izquierda Republicana" },
            { camp: "Diputat", valor: "Front Popular, 1936 (84.106 vots)" }
          ],
          /* Apartats extra dins de la fitxa (títol + paràgrafs) */
          apartats: [
            {
              titol: "Relació entre la seua vida i la que apareix en la novel·la",
              text: [
                "A <em>Ingrata pàtria</em>, Martí Domínguez construeix el personatge del «professor» o «doctor» a partir de la figura històrica real de Joan Baptista Peset Aleixandre, metge, catedràtic de Medicina Legal i Toxicologia, exrector de la Universitat de València i diputat republicà, contrastant el seu compromís científic i humà amb un procés repressiu que el jutja encara que haja protegit i auxiliat persones de dretes i religioses durant la guerra.",
                "La història deixa clar que les acusacions franquistes no tenien res a veure amb la manera de ser del professor, i va explicant els dos judicis que li van fer, on una primera pena de trenta anys i un dia és substituïda per la condemna a mort a base d'un segon judici centrat en la seva conferència de 1937, <em>Les individualitats i la situació de les conductes actual</em>, i destacant la traïció i la pressió d'antics companys de facultat i deixebles (com Francisco Marco Merenciano, José Rosa Meca o López Ibor) que van denunciar-lo, van aportar material incriminatori o li van girar l'esquena per reclamar la pena màxima.",
                "Així mateix, la novel·la i el seu epíleg connecten l'afusellament al Terrer de Paterna el 24 de maig de 1941 amb el destí del seu cos a través de la intervenció del metge militar que va certificar la defunció (un antic alumne seu) i de l'enterrador Leoncio Badia, que permeten evitar la fossa comuna i fer possible l'enterrament clandestí al cementeri de València sota la làpida d'un germà mort de menut, fins a la recuperació pública del seu nom amb el pas del temps.",
                "Martí Domínguez no es limita a contar el fets històrics, sinó també mostra com els viuen els personatges. La novel·la se centra en les últimes hores que li queden de vida al professor. Ací podem veure com reflexiona sobre el que ha viscut fins eixe moment, les decisions que havia pres i els seus ideals.",
                "També tenen molta importància les cartes que li escriu a la dona. En aquestes podem conèixer com se sent realment, l'amor que li té, la por, la tristesa i la preocupació de pensar que passarà amb la seua família quan ja no estiga amb ells. D'esta manera, l'autor aconsegueix que no vegem només a la víctima, sinó una persona amb emocions, records, contradiccions…",
                "Un dels aspectes més importants de la novel·la és que no dona una sola perspectiva sinó que mostra com viuen aquesta situació diferents personatges i diferents formes de fer front a la mort. El professor, al llarg de l'obra, qüestiona les seues decisions i no canvia els seus ideals. En canvi, Casaca és més conformista, Jacint és desafiant i Leopoldo es mostra decaigut.",
                "També és important la relació del professor amb altres personatges, com Ramón de Toledo, els capellans, les monges i la seua dona. A través de les relacions podem veure el contrast de les diferents ideologies i les distintes maneres d'entendre la situació. D'aquesta manera, l'autor construeix un relat col·lectiu on cada personatge ens dona una perspectiva diferent i ajuda a entendre millor el conflicte de la història."
              ]
            },
            {
              titol: "El títol de la novel·la",
              text: [
                "El títol de la novel·la està relacionat amb una frase relacionada amb Vicent Ferrer: «Ingrata pàtria, no tindràs el meu cos.»",
                "En l'obra, aquesta expressió representa la relació entre el protagonista i la pàtria. El professor és un home que ha dedicat la seua vida a la ciència, a la societat (com podem veure quan narra tot el que ha fet per ajudar la gent), però acaba sent condemnat pel mateix país al qual ha intentat ajudar.",
                "Per tant, la paraula «ingrata» representa la decepció i la tristesa d'un home que sent que la societat no ha valorat tot el que ha fet per ella. A més, el títol també transmet esperança. Vol expressar la idea que amb el pas del temps, el seu nom i la seua història siguen recuperats."
              ]
            }
          ],
          /* Arbre genealògic de la família (grups de persones) */
          familia: [
            { grup: "Pares", membres: [
              { nom: "Vicente Peset Cervera", relacio: "Pare", info: "Metge i catedràtic" },
              { nom: "Vicenta Aleixandre Ballester", relacio: "Mare", info: "Sense dades" }
            ] },
            { grup: "Avis i besavi", membres: [
              { nom: "Juan Bautista Peset Vidal", relacio: "Avi patern", info: "Metge i professor" },
              { nom: "Francisca de Paula Cervera", relacio: "Àvia paterna", info: "Sense dades" },
              { nom: "Àvia materna, de cognom Ballester", relacio: "Àvia materna", info: "Sense dades" },
              { nom: "Mariano Peset de la Raga", relacio: "Besavi patern", info: "Metge i professor" }
            ] },
            { grup: "Oncles i cosins", membres: [
              { nom: "Vicente Peset Vidal", relacio: "Oncle avi patern", info: "Polític" },
              { nom: "Concepción Aleixandre Ballester", relacio: "Tia materna", info: "Metgessa" },
              { nom: "Vicente Aleixandre", relacio: "Cosí matern", info: "Poeta" }
            ] },
            { grup: "Germans", membres: [
              { nom: "Tomás Peset", relacio: "Germà", info: "Veterinari" },
              { nom: "Concepción Peset", relacio: "Germana", info: "Sense dades" },
              { nom: "Cirilo Peset", relacio: "Germà", info: "Va morir de xiquet" },
              { nom: "Mariano Peset", relacio: "Germà", info: "Arquitecte" }
            ] },
            { grup: "Esposa i fills", membres: [
              { nom: "Ana Llorca Cubells", relacio: "Esposa", info: "Sense dades" },
              { nom: "Vicente Peset Llorca", relacio: "Fill", info: "Metge psiquiatre i historiador" },
              { nom: "Francisco Javier Peset Llorca", relacio: "Fill", info: "Sense dades" },
              { nom: "Juan Peset Llorca", relacio: "Fill", info: "Sense dades" }
            ] },
            { grup: "Nebots", membres: [
              { nom: "José Luis Peset Roig", relacio: "Nebot", info: "Historiador" },
              { nom: "Mariano Peset Roig", relacio: "Nebot", info: "Historiador" }
            ] }
          ],
          autoria: "Grup 1",
          fonts: ["Universitat de València", "Enciclopèdia Catalana", "Ministeri de Cultura", "La Veu, País Valencià", "Eldiario"]
        },
        {
          id: "enterrador",
          nom: "L'enterrador",
          rol: "Leoncio Badía Navarro (l'Eliana, 1905)",
          resum: "Conegut com l'enterrador de Paterna, va ser un home republicà que va destacar per la seua humanitat i per l'ajuda que va donar a les famílies de les persones afusellades pel franquisme.",
          foto: { src: "assets/img/leoncio-badia.jpg", alt: "Fotografia antiga i desgastada de Leoncio Badía Navarro de jove, amb samarreta de tirants" },
          text: [
            "Leoncio Badía Navarro, conegut com l'enterrador de Paterna, va ser un home republicà que va viure durant la Guerra Civil espanyola i la postguerra. Va destacar per la seua humanitat i per l'ajuda que va donar a les famílies de les persones afusellades pel franquisme.",
            "Va nàixer a l'Eliana l'any 1905 i es va traslladar de jove a Paterna. Tenia vocació de mestre i va començar els estudis de Magisteri i, encara que no els va acabar, ensenyava a llegir i escriure als veïns que no sabien.",
            "Després de la Guerra Civil, va treballar com a enterrador al cementeri de Paterna, entre 1939 i 1945. En aquella època, moltes persones republicanes van ser afusellades al Terrer, lloc on el règim franquista afusellava les víctimes, soterrades en fosses comunes. Leoncio va ajudar d'amagat a les famílies de les víctimes, posant en perill la seua pròpia seguretat.",
            "La seua història és important perquè va intentar ajudar les famílies a recuperar les restes dels seus familiars, poder-los recordar i veure'ls per última vegada encara que no en les millors condicions."
          ],
          cita: "Rojo, si quieres trabajar, ve a enterrar a los tuyos.",
          dades: [
            { camp: "Naixement", valor: "L'Eliana, 1905" },
            { camp: "Ofici", valor: "Enterrador del cementeri de Paterna (1939–1945)" },
            { camp: "Bàndol", valor: "Voluntari republicà durant la Guerra Civil" },
            { camp: "Reconeixement", valor: "Distinció pòstuma de la Generalitat Valenciana (2019)" }
          ],
          apartats: [
            {
              titol: "Biografia contrastada: vida, treball al cementeri de Paterna i relació amb les víctimes",
              text: [
                "Leoncio Badía va nàixer a l'Eliana i va viure gran part de la seua vida a Paterna. Durant la Guerra Civil va ser voluntari en el bàndol republicà. Això va remar en contra seua ja que temps després l'alcalde li diu la impactant frase: «Rojo, si quieres trabajar, ve a enterrar a los tuyos». Així que entre 1939 i 1945 va treballar al cementeri municipal de Paterna, on enterrava les persones afusellades pel règim franquista. Segons la documentació consultada, milers de persones van ser assassinades al Terrer, lloc on el règim franquista afusellava les víctimes i la majoria van acabar en fosses comunes.",
                "Per recordar on estava cada condemnat enterrat es feien servir diferents mètodes com les botelles de cristall, on dins de cadascuna posava el nom de cada persona per localitzar-la millor, i guardava les pertinences personals com tela, trossos de cabell, botons, entre altres. Ho feia d'amagat, perquè aquestes accions podien posar en perill la seua pròpia vida, i així ajudar els familiars perquè pogueren reconéixer-los de manera més ràpida. Finalment, després de la guerra, va ser condemnat a mort en un judici, però no el van arribar a executar.",
                "La seua feina era molt dura perquè enterrava els del seu bàndol, els republicans. Leoncio va intentar tractar a les víctimes i a les seues famílies de la millor manera possible dintre de la mala situació que estaven vivint. Per això, ell rentava els cossos i els col·locava en caixes de fusta, com diu la seua filla al documental de La Sexta.",
                "La seua forma d'actuar recolzant el bàndol republicà va ajudar al fet que les víctimes no caigueren en l'oblit. I amb els anys, la seua figura històrica s'ha recuperat mitjançant testimonis com el de la seua filla Maruja i investigacions periodístiques. Actualment, s'ha fet una pel·lícula documental anomenada «El fin del olvido» que ajuda a recordar que no hem d'oblidar les víctimes de la Guerra Civil Espanyola i la dictadura, ni a les persones que van lluitar perquè les seues històries perduren. Cal destacar que en 2019, la Generalitat Valenciana li va concedir una distinció a títol pòstum en reconeixement de la seua trajectòria."
              ]
            },
            {
              titol: "Comparació entre el personatge literari i la persona real",
              text: [
                "En aquesta part, compararem Leoncio Badia Navarro real amb el personatge d'<em>Ingrata pàtria</em>.",
                "Per una banda, el personatge literari de Badia va ser un roig que treballava al cementeri enterrant i cavant pic i pala els del seu bàndol ja que l'alcalde de Paterna el va amenaçar de mort i l'única opció que li quedava va ser fer de soterrador per evitar que acabaren amb la seua vida. A més d'açò, arreplegava les pertinences de cada mort i les posava en una maleta per donar-li-ho a la família quan van a buscar els seus morts. També com ell era el que cavava les fosses, buscava sempre la millor forma per a que caberen el màxim d'assassinats possibles. Cal destacar que al llibre es diu que fa negoci amb el que trau de les propines que li donen les famílies a canvi d'avisar-los d'on estan els seus familiars.",
                "Una part fonamental del llibre és quan el professor és assassinat i el Tinent, l'encarregat d'assegurar-se que les víctimes estan mortes i revisar els seus budells, li comenta a Leoncio la possibilitat que la família puga arreplegar i guardar el seu cos a canvi d'una propina que ell sempre acceptava. Finalment, Badia i la família del professor queden per la nit i arrepleguen el cos arriscant-se a les conseqüències negatives que podrien tindre si els veuen.",
                "En conclusió, tant la persona real com el personatge literari d'<em>Ingrata pàtria</em> destaca per la seua valentia d'ajudar el màxim possible els altres. Ell sabia que la seua feina no anava a ser fàcil i, així i tot, des d'una perspectiva positiva va tindre empatia i, per això, va practicar el bé per ajudar les famílies. La seua història ens recorda la importància de tindre present tot allò que passà en la història per aprendre dels errors passats i, a partir d'ací, construir una millor societat."
              ]
            }
          ],
          autoria: "Leire Montalvá Adán, Laia Garulo Marchuet, Carla Pozuelo Cárcel, Marta Costa Sanfelix",
          fonts: [
            "https://dogv.gva.es/datos/2019/10/09/pdf/2019_9610.pdf",
            "https://cadenaser.com/programa/2018/12/16/a_vivir_que_son_dos_dias/1544944073_160128.html",
            "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24578",
            "https://www.upv.es/contenidos/OCITYVAL/info/1205562normalc.html",
            "https://fundacionhugozarate.com/leoncio-badia-navarro-reconstruimos-la-vida-y-la-muerte-del-enterrador-de-paterna-entre-1939-y-1945/",
            "https://www.lasexta.com/noticias/nacional/leoncio-badia-heroe-y-enterrador-de-paterna-asi-ayudo-a-muchas-familias-a-dar-un-ultimo-adios-a-las-victimas-del-franquismo_201910265db44b090cf2bb128e2c6d79.html",
            "https://www.triateatre.cat/ca/cartellera/c/3383-lenterrador.html",
            "https://www.uv.es/infoactiv/aulacomic/comic20122023olvidopacoroca.pdf"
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
      entradeta: "Tot i que el tracte entre el doctor Peset i els altres tres condemnats és diferent, la seua sentència és la mateixa.",
      arbre: {
        id: "rep-peset", nom: "Joan Baptista Peset", rol: "El professor",
        foto: { src: "", alt: "" },
        text: "Metge, catedràtic i exrector de la Universitat de València. Al llarg de l'obra qüestiona les seues decisions però no canvia els seus ideals. En la novel·la s'identifica com a comunista i defensa la República.",
        dades: { "Ideologia": "Republicà d'esquerres (Izquierda Republicana)", "Ofici": "Metge i catedràtic", "Destí": "Afusellat al Terrer de Paterna el 24 de maig de 1941", "Actitud": "No canvia els seus ideals" },
        parella: {
          id: "rep-dona", nom: "La dona del professor", rol: "Esposa de Peset",
          foto: { src: "", alt: "" },
          text: "Era conservadora i no compartia les mateixes idees polítiques que el seu home: es defineix ella mateixa com «la dona conservadora d'un comunista». Ens fa entendre que, fins i tot dins d'una família, podien existir ideologies diferents. El professor li escriu cartes.",
          dades: { "Ideologia": "Conservadora", "Ofici": "Sense dades", "Destí": "Recupera el cos del professor amb l'ajuda de Badia", "Actitud": "Fidel a la família malgrat les diferències" }
        },
        fills: [
          {
            id: "rep-jacint", nom: "Jacint Ferrús", rol: "Condemnat amb Peset",
            foto: { src: "", alt: "" },
            text: "Sentia plaer per la seua contribució a la causa republicana: «Ningú no podrà dir mai que Jacint Ferrús no s'ha deixat la pell». No té remordiment per les seues accions.",
            dades: { "Ideologia": "Republicà (va formar part del comité)", "Ofici": "Sense dades", "Destí": "Afusellat junt amb Peset", "Actitud": "Desafiant" }
          },
          {
            id: "rep-casaca", nom: "Casaca", rol: "Condemnat amb Peset",
            foto: { src: "", alt: "" },
            text: "Un dels altres tres condemnats que comparteixen la sentència del professor.",
            dades: { "Ideologia": "Republicà", "Ofici": "Sense dades", "Destí": "Condemnat a mort, com Peset", "Actitud": "Conformista" }
          },
          {
            id: "rep-leopoldo", nom: "Leopoldo", rol: "Condemnat amb Peset",
            foto: { src: "", alt: "" },
            text: "Un dels altres tres condemnats que comparteixen la sentència del professor.",
            dades: { "Ideologia": "Republicà", "Ofici": "Sense dades", "Destí": "Condemnat a mort, com Peset", "Actitud": "Decaigut" }
          },
          {
            id: "rep-saenz", nom: "Alejandro Sáenz San Pedro", rol: "Tinent coronel i company de Peset",
            foto: { src: "", alt: "" },
            text: "Es mantenia fidel a la República i als seus juraments. No obstant això, és acusat de rebel·lió contra els franquistes i és afusellat.",
            dades: { "Ideologia": "Izquierda Republicana", "Ofici": "Tinent coronel", "Destí": "Afusellat", "Actitud": "Fidel als seus juraments" }
          },
          {
            id: "rep-poum", nom: "La dona del matrimoni afusellat", rol: "Militant del POUM",
            foto: { src: "", alt: "" },
            text: "Dona militant del POUM que va ser afusellada junt al seu marit, el qual pertanyia a la CNT.",
            dades: { "Ideologia": "POUM (revolució social immediata)", "Ofici": "Sense dades", "Destí": "Afusellada junt al seu marit", "Actitud": "Militant" },
            parella: {
              id: "rep-cnt", nom: "El marit", rol: "Afiliat a la CNT",
              foto: { src: "", alt: "" },
              text: "Pertanyia a la CNT i va ser afusellat junt a la seua dona, militant del POUM.",
              dades: { "Ideologia": "CNT (anarcosindicalisme)", "Ofici": "Sense dades", "Destí": "Afusellat junt a la seua dona", "Actitud": "Militant" }
            }
          }
        ]
      },
      conclusio: "El professor, al llarg de l'obra, qüestiona les seues decisions i no canvia els seus ideals. En canvi, Casaca és més conformista, Jacint és desafiant i Leopoldo es mostra decaigut. D'aquesta manera, l'autor construeix un relat col·lectiu on cada personatge ens dona una perspectiva diferent."
    },

    /* 5.4 · PERSONATGES FRANQUISTES (mateix format que l'arbre anterior) */
    franquistes: {
      titol: "Personatges franquistes",
      bandera: "franquista",           // no ho canvieu (color del grup)
      entradeta: "Antics companys de facultat i deixebles van denunciar el professor, van aportar material incriminatori o li van girar l'esquena per a reclamar la pena màxima.",
      arbre: {
        id: "fra-ramon", nom: "Don Ramón de Toledo", rol: "Director de la Presó Model",
        foto: { src: "", alt: "" },
        text: "En el capítol XXII coneixem els seus pensaments en primera persona. Sent un profund menyspreu cap al doctor Peset i el considera una amenaça social únicament per una diferència d'ideologia: «Nosaltres el que en tot cas odiem són els falsos intel·lectuals com vosté».",
        dades: { "Ideologia": "Franquista", "Ofici": "Director de la presó", "Destí": "Sense dades", "Actitud": "Fanatisme i menyspreu" },
        fills: [
          {
            id: "fra-marco", nom: "Francisco Marco Merenciano", rol: "Metge falangista",
            foto: { src: "", alt: "" },
            text: "Antic company de facultat que va denunciar Peset. Segons l'epíleg, va col·laborar amb Antonio Vallejo-Nágera en la recerca del «gen roig».",
            dades: { "Ideologia": "Falangista", "Ofici": "Metge psiquiatre", "Destí": "Sense dades", "Actitud": "Denunciant" }
          },
          {
            id: "fra-rosa", nom: "José Rosa Meca", rol: "Delegat provincial de Sanitat de Falange",
            foto: { src: "", alt: "" },
            text: "Va tornar a denunciar Peset per haver condemnat la revolta militar de juliol de 1936 en una conferència a la Universitat de València. Aquesta nova denúncia va portar a la pena de mort.",
            dades: { "Ideologia": "Falangista", "Ofici": "Metge", "Destí": "Sense dades", "Actitud": "Denunciant" }
          },
          {
            id: "fra-lopez", nom: "López Ibor", rol: "Antic company de facultat",
            foto: { src: "", alt: "" },
            text: "Un dels antics companys i deixebles que van pressionar o girar l'esquena al professor per a reclamar la pena màxima.",
            dades: { "Ideologia": "Franquista", "Ofici": "Metge", "Destí": "Sense dades", "Actitud": "Li gira l'esquena" }
          },
          {
            id: "fra-vallejo", nom: "Antonio Vallejo-Nágera", rol: "Psiquiatre (citat a l'epíleg)",
            foto: { src: "", alt: "" },
            text: "Va definir el concepte de «gen roig» i va considerar els «rojos» persones amb trastorns mentals. Autor d'«Eugenesia de la Hispanidad y regeneración de la raza».",
            dades: { "Ideologia": "Franquista", "Ofici": "Psiquiatre", "Destí": "Sense dades", "Actitud": "Justifica la repressió" }
          },
          {
            id: "fra-tinent", nom: "El Tinent", rol: "Encarregat de comprovar les morts",
            foto: { src: "", alt: "" },
            text: "S'assegura que les víctimes estan mortes. Li comenta a Leoncio la possibilitat que la família del professor puga arreplegar el cos a canvi d'una propina.",
            dades: { "Ideologia": "Franquista", "Ofici": "Militar", "Destí": "Sense dades", "Actitud": "Accepta propines" }
          },
          {
            id: "fra-capita", nom: "El capità", rol: "Oficial dels afusellaments",
            foto: { src: "", alt: "" },
            text: "Descobreix el xiquet que observa les execucions i li diu: «No volem fills de rojos per ací!».",
            dades: { "Ideologia": "Franquista", "Ofici": "Militar", "Destí": "Sense dades", "Actitud": "Persegueix fins i tot els fills" }
          }
        ]
      },
      conclusio: "En conclusió, els franquistes consideren els «rojos» un càncer per a Espanya degut a les afirmacions de la psiquiatria franquista, i els republicans reprenen aquest insult com a mena d'empoderament. Òbviament, hi ha variacions en la manera de pensar de cada individu i tot no és absolut, però aquesta és la visió general."
    }
  },

  /* ---------- 6. FEIXISME ---------- */
  feixisme: {
    numero: "05",
    titol: "Feixisme",
    textFons: "FEIXISME",            // text gegant del fons
    entradeta: "Durant la Guerra Civil cada bàndol va atribuir un malnom al contrari: els nacionalistes passaren a ser els feixistes i els republicans, els rojos.",
    imatge: { src: "assets/img/rojos-eugenesia.jpg", alt: "Coberta antiga del llibre «Eugenesia de la Hispanidad y regeneración de la raza», del doctor Vallejo Nágera" },
    peuImatge: "Eugenesia de la Hispanidad y regeneración de la raza, d'Antonio Vallejo-Nágera.",
    blocs: [
      { titol: "Una justícia per a perseguir idees", text: [
        "Peset va ser condemnat a mort pel delicte d'«auxili a la rebel·lió», però el tribunal mateix, donada la transcendència pública i benefactora de Peset, va recomanar en la sentència que se li commutara la pena capital per 30 anys de presó.",
        "No obstant això, el metge José Rosa Meca, delegat provincial de Sanitat de Falange, el va denunciar una altra vegada per haver condemnat la revolta militar de juliol del 1936 en una conferència. El tribunal castrense, i no fent cas a les peticions de clemència (inclosa la de l'arquebisbe de València, Prudencio Melo), va dictar una altra sentència, després d'un procés ple d'irregularitats, que ratificava la pena de mort.",
        "El professor no va ser condemnat per haver participat en cap acte violent, sinó pel que havia dit en una conferència. Fins i tot es considerava que determinats pensaments podien ser criminals sense necessitat d'un acte violent."
      ] },
      { titol: "La psiquiatria franquista i el «gen roig»", text: [
        "Des del punt de vista franquista, els «rojos» van ser considerats persones amb trastorns mentals. Amb aquesta atribució, designada per la psiquiatria franquista, d'entre els quals destaca el psiquiatre Antonio Vallejo-Nágera, va ser justificat el règim.",
        "Vallejo-Nágera va definir el concepte de «gen roig», amb el qual promulgà esdeveniments característics del franquisme com el robatori de bebés amb la finalitat d'adoctrinar-los i fer-los afins a la dictadura. A l'epíleg de la novel·la s'explica que el doctor Francisco Marco Merenciano va col·laborar amb ell en la recerca del gen roig."
      ] },
      { titol: "La violència com a rutina", text: [
        "Un metge militar s'encarregava de signar els certificats de defunció de les persones que eren anomenades «rojos». El narrador explica que aquesta tasca s'havia convertit en «una rutina més» (p. 21).",
        "Els responsables del règim parlaven de defensar la nació i d'eliminar tot allò que consideraven perjudicial per a Espanya. Per referir-se als opositors, utilitzaven expressions que els mostraven com si foren elements que calia eliminar de la societat. D'aquesta manera, la persecució es justificava com una mesura necessària per protegir el país."
      ] }
    ],
    cita: { text: "Nosaltres el que en tot cas odiem són els falsos intel·lectuals com vosté, que contaminen la societat amb les seues idees equivocades i del tot esbiaixades.", font: "Don Ramón de Toledo, <em>Ingrata pàtria</em>, p. 90" }
  },

  /* ---------- 7. «ROJOS» ----------
     Cada bloc pot tindre, a més de títol i text, una imatge (amb peu) i fonts. */
  rojos: {
    numero: "06",
    titol: "«Rojos»",
    textFons: "«ROJOS»",
    entradeta: "Origen i significat del terme, diversitat del bàndol republicà, punt de vista franquista i republicà, i com es va fer servir l'etiqueta per a perseguir les persones.",
    imatge: { src: "assets/img/rojos-castigar.jpg", alt: "Coberta del llibre «Castigar a los rojos. Acedo Colunga, el gran arquitecto de la represión franquista», de Francisco Espinosa, Ángel Viñas i Guillermo Portilla" },
    peuImatge: "«Castigar a los rojos» (Crítica)",
    blocs: [
      {
        titol: "Origen i significat del terme rojos durant la Guerra Civil i la dictadura",
        text: [
          "La terminologia de rojos ja existia prèviament abans de la Guerra Civil espanyola i servia per a referir-se a les tropes del govern republicà durant la revolució russa de 1917 que va tindre un gran impacte a tota Europa. Un dels motius pels quals els nacionalistes posaren aquest mot als de l'altre bàndol era també perquè històricament el color roig estava estretament relacionat amb el moviment obrer, socialistes i comunistes. I, com que, al s. XIX va ser quan el moviment obrer i aquestes ideologies començaren a sorgir i a tindre molta més força, que es va mantindre també al s. XX, de manera que era molt habitual que se'ls anomenara així.",
          "Però, durant la Guerra Civil va adquirir un altre significat. Espanya va quedar en dos bàndols molt oposats entre ells, el bàndol nacionalista i el republicà, cadascun dels dos amb una ideologia molt contrària entre ells. I, com si no es diferenciaren ja prou, cada bàndol va atribuir un malnom al contrari, de manera que els nacionalistes passaren a ser els feixistes i els republicans els rojos.",
          "L'exèrcit republicà va començar a ser designat com a rojos per la premsa i la propaganda dels nacionalistes. No obstant això, no hi havia cap referència a aquest terme a la premsa d'esquerres i també se'ls anomenava marxistes ja que el partit comunista era el suport més ferm del Front Popular. Una vegada el bàndol nacional va guanyar la guerra, durant la dictadura aquest terme va passar a ser un nom despectiu ja no solament per als del bàndol republicà sinó també per a tots aquells que s'oposaren al règim franquista. En aquest moment, ser roig va polaritzar encara més la forma despectiva amb la qual es veia a les persones del bàndol dels vençuts. I ser roig implicava directament ser un vençut a la guerra, demostrant una gran diferència entre aquestos i els vencedors.",
          "A més, tot i que l'AVL no reconeix la terminologia de rojos com a persona que pertany al bàndol republicà, a la RAE s'identifica aquest terme com a «izquierdista, especialmente comunista» i com a exemple d'ús «Es muy roja y odia a los conservadores», mostra de l'extrema polarització que hi havia tant d'aquestos termes com de la ideologia.",
          "No obstant això, a poc a poc va anar adquirint un significat un poc diferent, i començà a ser motiu de persecució per a tots aquells que no s'identificaren amb el bàndol sublevat. Però, en certa manera, l'exèrcit nacionalista de la Guerra Civil també era republicà ja que, durant la II República, la llei Azaña va oferir als militars que no volgueren reconèixer-la la possibilitat d'anar-se'n i a tota la resta jurar la República. Per tant, no es refereix exactament als republicans, sinó més bé a la ideologia d'esquerres, millor dit, en contra de la ideologia dels feixistes, també anomenats en alguns sectors com a marxistes, acusats de rojos.",
          "Ser roig per als feixistes no era necessàriament ser republicà, també incloïen als socialistes, comunistes, marxistes, anarquistes i bàsicament qualsevol persona amb una ideologia oposada o que no estiguera a favor del nacionalisme. I per suposat, tampoc diferenciaven entre la situació personal de cadascú. Al llibre <em>Ingrata pàtria</em>, es veu com, tot i que el tracte entre el doctor Peset i els altres tres condemnats és diferent, la seua sentència és la mateixa.",
          "Es va radicalitzar tant, que fins i tot, hi havia qui atribuïa la seua ideologia a un virus o un gen que afectava les capacitats cognitives i psíquiques de les persones. El gen roig s'esmenta diverses vegades a la novel·la, com per exemple al capítol 15, pàg. 99: «—Se m'ha acusat d'haver encarnat en la meua persona el gen roig.» És el moment en el qual el doctor Peset es troba confessant-se amb don José i li diu el motiu de la seua sentència. Va ser acusat pels seus companys docents a la facultat de Medicina de València, que sabien la seua participació al govern de la II República i en moviments marxistes, el que demostra també el que s'ha esmentat anteriorment, que independentment del que hages aconseguit o qui sigues, rebies la mateixa condemna, ja que ell era catedràtic de la Universitat de València i una persona molt influent.",
          "A l'epíleg es dona evidència d'aquells doctors que van acusar el professor Peset del gen roig i que, a més, van investigar sobre el gen roig, convençuts que era una malaltia real. Pàg. 274: «El doctor Francisco Marco Merenciano va col·laborar amb el professor Antonio Vallejo-Nágera en la recerca del gen roig. Els seus llibres, alguns dels quals amb caràcter divulgatiu com ara <em>Psicosis mitis. Los enfermos mentales que consultaron al internista</em> (1945)...»",
          "Finalment, es veu clarament com una paraula amb significat polític va acabar sent motiu de persecució de moltíssimes persones que van ser tractades de manera totalment inferior i van patir una immensa quantitat de barbàries i agressions, arribant fins i tot a la mort o la violació de dones."
        ],
        imatge: { src: "", alt: "" },
        peuImatge: "",
        fonts: [
          "http://garciamado.blogspot.com/2005/10/qu-significa-ser-rojo-sobre-derechas.html",
          "https://www.unprofesor.com/ciencias-sociales/quienes-eran-los-rojos-en-el-franquismo-2648.html",
          "https://elretohistorico.com/rojos-nacionales-fascistas-republicanos/"
        ]
      },
      {
        titol: "Diversitat ideològica del bàndol republicà",
        text: [
          "El bàndol republicà va ser el sector que va defensar la Segona República Espanyola front el colp d'estat del 18 de juliol de 1936, liderat pel general Francisco Franco. Estava format per una àmplia aliança de partits i organitzacions d'esquerres, incloent socialistes, comunistes, anarquistes i republicans.",
          "En l'obra <em>Ingrata pàtria</em>, es poden identificar diverses organitzacions i corrents del bàndol republicà. D'una banda tenim el Partit Comunista Espanyol (PCE), que va formar part del bàndol republicà durant la Guerra Civil Espanyola (1936-1939). Aquest defenia centrar tots els esforços en guanyar la guerra i el reforç de l'Estat i l'exèrcit. Va tindre un paper destacat en la mobilització política i propagandística dins de la zona republicana. Un dels personatges més destacats d'aquesta ideologia va ser Joan Baptista Peset, el professor, que s'identifica com a comunista i defensava la República. Va ser pel fet de tenir aquestes ideologies el que va fer que el condemnaren a mort durant el franquisme. També tenim la dona de Peset, que era conservadora. Aquesta no compartia les mateixes idees polítiques que el seu home, definint-se ella mateixa com «la dona conservadora d'un comunista». Aquesta ens fa entendre que, fins i tot, dins d'una família, podien existir ideologies diferents.",
          "Altra organització va ser la Confederació Nacional del Treball, que va ser una de les forces obreres i anarcosindicalistes més importants dins del bàndol republicà. En juliol de 1936, aquesta organització va ser decisiva per frenar les revoltes militars en ciutats com Barcelona i organitzar els primers moviments antifeixistes. Va impulsar l'autogestió obrera en fàbriques, serveis i terres. El personatge més destacat d'aquesta organització va ser el metge narrador, que explica que havia estat afiliat a la CNT durant la guerra, no obstant, ens diu que aquella afiliació va ser conseqüència de les circumstàncies de l'època i que no es considerava realment revolucionari. Aquest ens mostra com la guerra podia condicionar la decisió de les persones.",
          "D'altra banda trobem també el Partit Obrer d'Unificació Marxista (POUM), que va formar part del bàndol republicà, tot i que va patir fortes tensions amb altres forces del mateix bàndol. Defensava que hi haguera una revolució social immediata, enfront als comunistes i republicans, que deien que primer haurien de guanyar la guerra i reforçar l'Estat. Com a exemple de personatge que s'identificava amb aquesta organització trobem la dona del matrimoni afusellat, que era una dona militant del POUM i que va ser afusellada junt al seu marit, el qual pertanyia a la CNT.",
          "Finalment, al llibre trobem un últim partit, «Izquierda Republicana». Aquest partit es va fundar en abril de 1934, a partir de la fusió de diferents partits republicans. Representava a les classes mitjanes urbanes, intel·lectuals i funcionaris entre altres. Destaquem Alejandro Sáenz San Pedro, que era el tinent coronel i company de Peset. Aquest es mantenia fidel a la República i als seus juraments. No obstant això, aquest és acusat de rebel·lió contra els franquistes i és afusellat.",
          "A més dels partits i organitzacions que apareixen a <em>Ingrata pàtria</em>, al bàndol republicà trobem altres grups importants, com el Partit Socialista Obrer Espanyol, la UGT, la Unió Republicana o el Partit Sindicalista, entre altres.",
          "La principal diferència entre l'actualitat i el període de la Guerra Civil és que avui en dia les diferències ideològiques es poden expressar a través de les eleccions, el debat polític i les institucions democràtiques; no obstant, durant la Guerra Civil, els enfrontaments entre ideologies provocaren grans divisions i molta violència.",
          "Per tant, el llibre <em>Ingrata pàtria</em> ens recorda la importància de respectar les opinions dels altres, defensar una democràcia amb justícia i evitar que, per diferències polítiques, es puguen ocasionar conflictes greus."
        ],
        imatge: { src: "assets/img/rojos-tropes.jpg", alt: "Fotografia acolorida: soldats armats conduïxen per un pendent d'herba un grup d'hòmens amb les mans alçades" },
        peuImatge: "Tropes dels bàndols nacionalistes i lleial/republicà durant la Guerra Civil Espanyola.",
        fonts: [
          "https://ca.wikipedia.org/wiki/B%C3%A0ndol_republic%C3%A0",
          "https://ca.wikipedia.org/wiki/Socialisme",
          "https://hispaniahistorica.com/contemporanea/guerra-civil/bandos-guerra-civil-republicanos-nacionales/",
          "Power point d'Història d'Espanya",
          "Llibre «Ingrata pàtria»"
        ]
      },
      {
        titol: "Anàlisi del terme des del punt de vista franquista i republicà",
        text: [
          "Segons el diccionari normatiu valencià (AVL), el terme «rojos» s'ha utilitzat històricament per a descriure una persona que es denomina políticament d'esquerres, especialment socialista o comunista. Bàsicament, els «rojos» eren els republicans. (AVL: «adj. i m. i f. HIST./POLÍT. Que es considera (una persona) políticament d'esquerra, especialment socialista o comunista.»)",
          "Des del punt de vista franquista, els «rojos» van ser considerats persones amb trastorns mentals, és a dir, gent perversa. Amb aquesta atribució, designada per la psiquiatria franquista, d'entre els quals destaca el psiquiatre Antonio Vallejo-Nágera, va ser justificat el règim. D'aquesta manera, va aconseguir ser un feixisme molt durador. Aquest psiquiatre, Vallejo-Nágera, va definir el concepte de «gen roig», amb el qual promulgà esdeveniments característics del franquisme com el robatori de bebés amb la finalitat d'adoctrinar-los i fer-los afins a la dictadura. Els ciutadans partidaris del franquisme van ser afectats per la propaganda i la desinformació propagada per catedràtics com aquest, aconseguint així un creixent odi cap al bàndol republicà i afavorint eixa designació pejorativa dels «rojos», considerant-los enemics de la integritat espanyola.",
          "Des del punt de vista republicà, el terme «rojos» va ser agafat amb estima com a accepció pel vincle que generava entre els republicans i l'URSS, amb la qual se'ls associava. El PCE havia sigut l'únic capaç d'organitzar un exèrcit, en ser les seues milícies (Milícies Antifeixistes Obreres i Llauradores formades a inicis dels anys 30) les millor ensinistrades i disciplinades. Cal destacar que a través dels seus membres, es rebien els suports i assessoraments soviètics.",
          "Per tant, els republicans reprenien aquell terme pejoratiu amb orgull i empoderament, sentint-se orgullosos pels actes revolucionaris que feien. És el cas dels milicians republicans que estaven ben disciplinats. Aquests estaven convençuts que la causa per la qual lluitaven era la millor solució.",
          "<strong>Fent relació amb el llibre de Martí Domínguez:</strong> s'aprecia, sobretot, aquell fanatisme franquista amb el personatge don Ramón de Toledo, director de la presó model de València. En el capítol XXII s'aprofundeix en aquest personatge gràcies a la perspectiva de primera persona, que permet veure els pensaments d'aquest. D'aquesta manera, se'ns mostra com, amb la conversació que manté amb el doctor Peset, aquest sent un profund menyspreu cap a aquell.",
          "Pàg. 90: «—Nosaltres el que en tot cas odiem són els falsos intel·lectuals com vosté, que contaminen la societat amb les seues idees equivocades i del tot esbiaixades, que calfen els ànims de les classes més humils i les predisposen en contra de les benestants. Que fan creure en coses inassequibles, directament inabordables. La seua capacitat d'influència és molt important. N'és conscient, d'això?»",
          "Es veu com don Ramón considera Peset una amenaça social, únicament per una diferència d'ideologia. Es veu com la influència de la propaganda franquista modela la seua manera de pensar i la seua manera de veure el bàndol republicà.",
          "S'aprecia, en canvi, en el capítol XII, l'orgull republicà amb el personatge de Jacint, el qual sentia plaer per la seua contribució a la causa republicana. Pàg. 35: «Ningú no podrà dir mai que Jacint Ferrús no s'ha deixat la pell. He format part del comité, he col·lectivitzat terres, he tombat sants de l'església del meu poble i he empresonat alguns dels meus veïns, tots dretans i beats. Així ha sigut. Ho he fet perquè sentia que estaven fent matances en els pobles caiguts en la zona nacional i que calia reaccionar d'alguna manera. Ull per ull, dent per dent. Ni més ni menys. I perquè s'ho mereixen.»",
          "Aquesta cita mostra el no remordiment de Jacint per les seues accions perquè està convençut que la seua lluita és la justa i la correcta. Sent, també, un menyspreu cap al bàndol republicà i d'una manera semblant. Pensa que aquest sols afecta negativament Espanya.",
          "En conclusió, els franquistes consideren els «rojos» un càncer per a Espanya degut a les afirmacions de la psiquiatria franquista i els republicans reprenen aquest insult com a mena d'empoderament, ja que consideren els franquistes com un càncer també. Òbviament, hi ha variacions en la manera de pensar de cada individu i tot no és absolut, però aquesta és la visió general."
        ],
        imatge: { src: "assets/img/rojos-eugenesia.jpg", alt: "Coberta antiga del llibre «Eugenesia de la Hispanidad y regeneración de la raza», del doctor Vallejo Nágera" },
        peuImatge: "Eugenesia de la Hispanidad y regeneración de la raza, obra d'Antonio Vallejo-Nágera.",
        fonts: [
          "https://www.avl.gva.es/lexicval/",
          "https://www.filosofia.org/bol/bib/nb063.htm",
          "https://www.elsaltodiario.com/memoria-historica/combatientes-contra-el-gen-rojo-o-el-fanatismo-de-los-psiquiatras-franquistas",
          "https://revistaselectronicas.ujaen.es/index.php/rae/article/view/8839",
          "https://revistaselectronicas.ujaen.es/index.php/rae/article/view/8839/8627",
          "https://elretohistorico.com/rojos-nacionales-fascistas-republicanos/"
        ]
      },
      {
        titol: "Reflexió sobre com es va fer servir l'etiqueta rojos per perseguir i privar la humanitat a les persones",
        text: [
          "Durant la Guerra Civil i la dictadura franquista, la paraula rojos no s'utilitzava només per parlar d'una ideologia política. Era una manera d'assenyalar les persones que eren relacionades amb la República o que tenien idees d'esquerres. Aquesta etiqueta servia per apartar les persones de la societat, perseguir les persones i tractar les persones com si foren enemigues.",
          "En la novel·la <em>Ingrata pàtria</em>, de Martí Domínguez, es pot veure com aquesta paraula es va convertir en una forma de control i càstig. No importava si la persona era un militar, un professor, un treballador o un simple ciutadà. Si la persona era considerada roja, la persona podia ser perseguida pel règim. Això es veia en la frase (p. 134), que mostra com les persones eren marcades per la seua ideologia i com l'etiqueta rojos es mantenia independentment de les accions de les persones.",
          "Aquesta persecució no afectava només les persones que havien lluitat contra el règim, sinó que també arribava a les famílies. La novel·la mostra l'escena del xiquet que observa les execucions. Encara que el xiquet no havia fet res, quan el capità el va descobrir, el capità li va dir: «No volem fills de rojos per ací!» (p. 46). El xiquet va intentar explicar que no era fill d'un roig i que no havia fet res de roig, però les seues explicacions no van servir. El fet de pertànyer a una família ja era un motiu per desconfiar del xiquet. D'aquesta manera, la repressió no es quedava només en les persones directament relacionades amb la guerra, sinó que també afectava els fills de les persones, que acabaven patint les conseqüències de les idees dels pares.",
          "Un altre exemple és el de Leoncio Badía, l'enterrador de Paterna. En la novel·la es descriu com un roig castigat a soterrar els seus (p. 70). La situació de Badía és especialment complicada perquè ha d'enterrar persones que havien sigut companys de Badía i amb qui Badía compartia la mateixa ideologia. Badía guarda objectes personals dels afusellats, com botons o trossos de roba, perquè les famílies puguen identificar els morts. D'aquesta manera, Badía intenta conservar alguna cosa que permeta saber qui eren les persones i on es troben les restes. Mentre els cossos eren tractats amb indiferència, les famílies continuaven buscant qualsevol senyal que els ajudara a reconèixer la persona estimada. En un episodi, Badía explica que va escriure els noms de quinze homes i els va guardar en flascons de vidre per identificar els cossos: «Quinze homes amb el seu nom en un flasconet de vidre» (p. 32). Aquesta manera d'actuar permet mantindre la identitat dels morts i donava a les famílies la possibilitat de localitzar i recuperar les restes.",
          "La història de Badía també mostra les conseqüències econòmiques que la repressió podia tenir. Després de la guerra, les opcions de treball de Badía eren molt limitades a causa de la seua ideologia política. Badía no podia dedicar-se a allò que volia i el treball d'enterrador era l'única oportunitat que va aconseguir. Així, Badía era obligat a fer una feina relacionada amb la mort dels seus companys antics. El cas de Badía ens mostra que les conseqüències de la repressió no acabaven amb les condemnes i les execucions, sinó que continuaven afectant la vida quotidiana de les persones, les possibilitats de trobar treball i les condicions de vida durant la postguerra.",
          "La novel·la també mostra com el règim utilitzava la justícia per perseguir les persones amb idees contràries a les del règim. El professor protagonista no va ser condemnat per haver participat en cap acte violent, sinó pel que havia dit en una conferència. Per això, les acusacions eren relacionades amb les ideologies polítiques del professor i no amb un delicte de violència. En aquest context, fins i tot es considerava que determinats pensaments podien ser criminals sense necessitat d'un acte violent. Això feia que qualsevol opinió o manifestació intel·lectual contrària al règim poguera ser considerada una amenaça. De manera que la repressió no buscava només silenciar els opositors, sinó també evitar que es difongueren idees diferents a les que defensava el franquisme.",
          "Un dels responsables del règim va considerar el professor un enemic d'Espanya perquè el professor creia en el comunisme. El responsable també va relacionar les idees del professor amb l'anticristianisme, el separatisme i altres qüestions que el règim considerava perilloses. Així, la trajectòria del professor com a professor, els estudis del professor i les opinions del professor es van usar com a arguments contra el professor. No es jutjava només pel que havia fet el professor, sinó també pel que pensava i defensava. Durant el procés judicial, fins i tot apareix l'expressió «conceptes criminals» per justificar la gravetat de les acusacions (p. 33). Aquest cas mostra fins a quin punt les idees del professor podien convertir-se en un motiu de persecució.",
          "Un altre aspecte que apareix en la novel·la és com la violència havia arribat a ser part de la rutina de les institucions. Un metge militar s'encarregava de signar els certificats de defunció de les persones que eren anomenades «rojos». El narrador explica que aquesta tasca s'havia convertit en «una rutina més» (p. 21). La repetició dels afusellaments i de tots els tràmits relacionats amb les morts mostra com aquestes situacions havien passat a formar part del funcionament habitual del règim. Les persones ja no eren tractades com a individus amb una vida i una història pròpies, sinó que quedaven reduïdes a la condició d'enemics. La identitat del professor quedava en segon pla davant de l'etiqueta que s'havia posat al professor.",
          "El llenguatge que utilitzaven els responsables del règim també tenia un paper important en aquesta persecució. Parlaven de defensar la nació i d'eliminar tot allò que consideraven perjudicial per a Espanya. Per referir-se a les persones que eren opositores, utilitzaven expressions que mostraven aquestes persones com si foren elements que calia eliminar de la societat. D'aquesta manera, la persecució es justificava com una mesura necessària per protegir el país. Per tant, el llenguatge no només servia per identificar els enemics del règim, sinó també per donar una justificació a les mesures que es prenien contra els enemics del règim.",
          "En conclusió, <em>Ingrata pàtria</em>, de Martí Domínguez, mostra les conseqüències que va tenir la repressió franquista en diferents àmbits de la vida. La paraula «rojos» no era només un terme polític, sinó una etiqueta que servia per identificar les persones com a enemigues del règim. Aquesta condició no afectava només a qui la rebia, sinó que també tenia conseqüències per a la família del professor, el treball, la identitat i la memòria. La novel·la mostra que la persecució va anar més enllà de les persones que havien participat en la guerra i va arribar als familiars del professor i a aquells que compartien les idees d'ell. Així, l'obra mostra com la repressió va condicionar la vida de moltes persones i va deixar conseqüències socials i personals que es van mantenir durant la postguerra i la dictadura franquista."
        ],
        imatge: { src: "assets/img/rojos-fosses-paterna.jpg", alt: "Sala fosca d'exposició amb vitrines il·luminades plenes d'objectes personals i, al fons, peces de roba dels afusellats" },
        peuImatge: "Memòria de les fosses de Paterna.",
        fonts: ["Llibre «Ingrata pàtria»"]
      }
    ],
    cita: { text: "—Se m'ha acusat d'haver encarnat en la meua persona el gen roig.", font: "<em>Ingrata pàtria</em>, capítol 15, p. 99" },
    autoria: "Laura, Maria, Nohaila i Víctor L."
  },

  /* ---------- 8. EIX TEMPORAL ----------
     "tipus": "historia" (fets reals, en roig) o "novela" (fets de la novel·la, en daurat).
     Afegiu tants esdeveniments com vulgueu, en ordre. */
  temps: {
    numero: "07",
    titol: "Eix temporal",
    entradeta: "La vida de Joan Baptista Peset i de Leoncio Badía, al costat dels fets que narra la novel·la.",
    llegenda: { historia: "Història", novela: "Novel·la" },
    ajuda: "Usa les fletxes o el teclat (← →)",
    anterior: "Esdeveniment anterior",
    seguent: "Esdeveniment següent",
    esdeveniments: [
      { data: "2 de juliol de 1886", titol: "Naix Joan Baptista Peset", text: "Naix a Godella (València), en una família vinculada a la medicina. Son pare, Vicent Peset Cervera, era un metge reconegut.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "1905", titol: "Naix Leoncio Badía", text: "Naix a l'Eliana i de jove es trasllada a Paterna. Tenia vocació de mestre i ensenyava a llegir i escriure als veïns.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "1907–1909", titol: "Tres doctorats", text: "Peset obté els doctorats en Medicina (1907), Ciències Químiques (1908) i Dret (1909).", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "1910", titol: "Catedràtic a Sevilla", text: "Obté la càtedra de Medicina Legal i Toxicologia a la Universitat de Sevilla.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "1916", titol: "Torna a València", text: "Ocupa la mateixa càtedra a la Universitat de València.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "1932–1934", titol: "Rector de la Universitat", text: "Després de ser vicerector en 1931, és rector de la Universitat de València de 1932 a 1934.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "Maig de 1935", titol: "Míting de Mestalla", text: "Presideix un famós míting de Manuel Azaña a l'estadi de Mestalla.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "16 de febrer de 1936", titol: "Diputat del Front Popular", text: "Encapçala la candidatura del Front Popular per València. Amb 84.106 vots, guanya clarament i aconsegueix un escó a les Corts.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "18 de juliol de 1936", titol: "Colp d'estat i guerra", text: "Comença la Guerra Civil. Peset és nomenat inspector dels hospitals de guerra.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "1937", titol: "La conferència", text: "Peset pronuncia la conferència <em>Les individualitats i la situació de les conductes actual</em>. Anys després, serà la base del segon judici que el condemna a mort.", tipus: "novela", imatge: { src: "", alt: "" } },
      { data: "Principis de 1939", titol: "Del port d'Alacant als camps", text: "Intenta exiliar-se amb la seua dona i els seus 3 fills pel port d'Alacant, però el fan presoner i l'internen al camp dels Ametlers (Albatera) i després al de Portaceli (Serra).", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "1939–1945", titol: "Leoncio, enterrador de Paterna", text: "«Rojo, si quieres trabajar, ve a enterrar a los tuyos». Leoncio Badía treballa al cementeri de Paterna i guarda en botelles de vidre els noms dels afusellats.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "Gener de 1940", titol: "Presó Model de València", text: "Peset passa a la Presó Model per ordre de la Brigada Social, denunciat per tres metges falangistes, i espera el consell de guerra.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "1940", titol: "Dos judicis", text: "Una primera pena de trenta anys i un dia és substituïda per la condemna a mort després d'un segon judici centrat en la conferència de 1937.", tipus: "novela", imatge: { src: "", alt: "" } },
      { data: "Maig de 1941", titol: "Les últimes hores", text: "La novel·la se centra en les últimes hores de vida del professor: la conversa amb don Ramón de Toledo, la confessió amb don José i les cartes a la seua dona.", tipus: "novela", imatge: { src: "", alt: "" } },
      { data: "24 de maig de 1941", titol: "Afusellat a Paterna", text: "A les sis de la vesprada, Peset és afusellat a les tàpies del cementeri de Paterna junt a 3 presoners més, després d'haver operat la nit d'abans un pres.", tipus: "historia", imatge: { src: "", alt: "" } },
      { data: "Nit del 24 de maig de 1941", titol: "El cos del professor", text: "Badia i la família del professor queden per la nit i arrepleguen el cos, arriscant-se a les conseqüències si els veuen. Així eviten la fossa comuna.", tipus: "novela", imatge: { src: "", alt: "" } },
      { data: "Epíleg", titol: "Enterrament clandestí", text: "El professor és enterrat d'amagat al cementeri de València sota la làpida d'un germà mort de menut, fins a la recuperació pública del seu nom.", tipus: "novela", imatge: { src: "", alt: "" } },
      { data: "2019", titol: "Reconeixement a Leoncio Badía", text: "La Generalitat Valenciana concedeix a Leoncio Badía una distinció a títol pòstum en reconeixement de la seua trajectòria.", tipus: "historia", imatge: { src: "", alt: "" } }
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
    subtitol: "Els llocs de la història",
    entradeta: "De Godella a Paterna: els llocs per on passa la vida del professor, des que naix fins que és afusellat i enterrat d'amagat.",
    planol: { src: "assets/img/mapa-llocs.svg", alt: "Esquema dels voltants de València amb els llocs de la història, un requadre ampliat de la ciutat de València i un altre del sud, amb Alacant i Albatera" },
    ajuda: "Toca un punt del mapa",
    punts: [
      { x: 40.6, y: 69.0, titol: "Godella", text: "Ací va nàixer Joan Baptista Peset el 2 de juliol de 1886, en una família vinculada a la medicina.", imatge: { src: "", alt: "" } },
      { x: 81.9, y: 19.1, titol: "Universitat de València", text: "Peset hi va ser catedràtic de Medicina Legal i Toxicologia des de 1916, vicerector en 1931 i rector de 1932 a 1934. Ací va pronunciar la conferència per la qual el van tornar a denunciar.", imatge: { src: "", alt: "" } },
      { x: 93.6, y: 16.4, titol: "Estadi de Mestalla", text: "Pel maig de 1935, Peset va presidir un famós míting de Manuel Azaña a l'estadi.", imatge: { src: "", alt: "" } },
      { x: 93.6, y: 62.4, titol: "Port d'Alacant", text: "En 1939, Peset va intentar partir a l'exili amb la seua dona i els seus 3 fills pel port d'Alacant, però allí el van fer presoner al costat de milers de persones.", imatge: { src: "", alt: "" } },
      { x: 69.4, y: 91.7, titol: "Camp dels Ametlers (Albatera)", text: "Camp de concentració del Baix Segura on el van internar. Es va fer càrrec de la infermeria.", imatge: { src: "", alt: "" } },
      { x: 27.1, y: 10.7, titol: "Camp de Portaceli (Serra)", text: "Últim camp de concentració on va estar Peset abans de passar a la presó.", imatge: { src: "", alt: "" } },
      { x: 70.3, y: 12.3, titol: "Presó Model de València", text: "Peset hi arriba al gener de 1940, per ordre de la Brigada Social, i espera el consell de guerra. És l'escenari principal de la novel·la, on passa les seues últimes hores i parla amb el director, don Ramón de Toledo.", imatge: { src: "", alt: "" } },
      { x: 29.4, y: 79.0, titol: "Terrer i cementeri de Paterna", text: "Al Terrer el règim franquista afusellava les víctimes. Peset hi va ser afusellat el 24 de maig de 1941. Al cementeri treballava d'enterrador Leoncio Badía, que guardava els noms dels morts en botelles de vidre.", imatge: { src: "", alt: "" } },
      { x: 72.5, y: 39.0, titol: "Cementeri General de València", text: "Segons la novel·la i el seu epíleg, el professor va ser enterrat d'amagat sota la làpida d'un germà mort de menut, evitant la fossa comuna.", imatge: { src: "", alt: "" } },
      { x: 15.0, y: 55.0, titol: "L'Eliana", text: "Ací va nàixer Leoncio Badía l'any 1905, abans de traslladar-se de jove a Paterna.", imatge: { src: "", alt: "" } }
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
    autoria: "Grup 1 · Leire Montalvá Adán, Laia Garulo Marchuet, Carla Pozuelo Cárcel i Marta Costa Sanfelix · Laura, Maria, Nohaila i Víctor L.",   // noms de l'alumnat
    centre: "Pendent",                // institut
    curs: "2n de Batxillerat",
    any: "2026",
    nota: "Treball de lectura augmentada sobre «Ingrata pàtria», de Martí Domínguez.",
    tornarAmunt: "Tornar a dalt"
  },

  /* Textos petits de la interfície (normalment no cal tocar-los) */
  interficie: {
    arbreFamilia: "Arbre genealògic",
    treballDe: "Treball de",
    fonts: "Fonts",
    llegirMes: "Llegir més",
    llegirMenys: "Llegir menys",
    saltar: "Saltar al contingut",
    pendent: "Pendent",
    imatgePendent: "Imatge pendent",
    tancar: "Tancar",
    menu: "Menú principal",
    videoPendent: "Vídeo pendent"
  }
};
