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
    arbreFamilia: "Arbre genealògic",
    treballDe: "Treball de",
    fonts: "Fonts",
    saltar: "Saltar al contingut",
    pendent: "Pendent",
    imatgePendent: "Imatge pendent",
    tancar: "Tancar",
    menu: "Menú principal",
    videoPendent: "Vídeo pendent"
  }
};
